import asyncio
import json
import logging
import threading
import time
from collections import OrderedDict
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import edge_tts

VOICE = "th-TH-PremwadeeNeural"
MAX_TEXT_LENGTH = 2000
MAX_REQUEST_BYTES = 16000

# บริการเสียงของ Microsoft ปกติได้เสียงแรกใน ~0.5 วินาที แต่บางครั้งช้า 5–20 วินาทีเป็นพัก ๆ
# จึงยิงคำขอสำรองซ้อนเมื่อรอเกินกำหนด แล้วใช้อันที่ได้เสียงก่อน (hedged request)
HEDGE_AFTER_SECONDS = (1.5, 4.0)  # เวลาที่จะยิงคำขอที่ 2 และ 3 ถ้ายังไม่ได้เสียง
TOTAL_TIMEOUT_SECONDS = 30
MAX_ATTEMPTS = 8  # รวมคำขอสำรอง — ลองใหม่เมื่อบริการตอบกลับว่าไม่มีเสียง

# จำเสียงที่สร้างแล้ว ประโยคที่ซ้ำ (เบอร์โทร คำทักทาย) จะตอบได้ทันที
CACHE_MAX_ENTRIES = 1000
CACHE_MAX_BYTES_PER_ENTRY = 1_000_000
_cache: "OrderedDict[str, bytes]" = OrderedDict()
_cache_lock = threading.Lock()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("thai-tts")


def cache_get(text: str):
    with _cache_lock:
        audio = _cache.get(text)
        if audio is not None:
            _cache.move_to_end(text)
        return audio


def cache_put(text: str, audio: bytes) -> None:
    if not audio or len(audio) > CACHE_MAX_BYTES_PER_ENTRY:
        return
    with _cache_lock:
        _cache[text] = audio
        _cache.move_to_end(text)
        while len(_cache) > CACHE_MAX_ENTRIES:
            _cache.popitem(last=False)


async def _produce(text: str, queue: "asyncio.Queue") -> None:
    """สร้างเสียงหนึ่งชุด ส่งเป็นชิ้น ๆ เข้า queue; จบด้วย None หรือ Exception"""
    try:
        async for chunk in edge_tts.Communicate(text, VOICE).stream():
            if chunk["type"] == "audio":
                await queue.put(chunk["data"])
        await queue.put(None)
    except asyncio.CancelledError:
        raise
    except Exception as error:  # ส่งต่อให้ตัวเลือกผู้ชนะตัดสินใจ
        await queue.put(error)


async def synthesize(text: str, write_audio) -> None:
    started = time.monotonic()
    attempts: list = []  # [(task, queue)]

    retries_left = [MAX_ATTEMPTS]

    def launch():
        retries_left[0] -= 1
        queue: asyncio.Queue = asyncio.Queue()
        attempts.append((asyncio.create_task(_produce(text, queue)), queue))

    launch()
    pending_hedges = list(HEDGE_AFTER_SECONDS)
    winner = None
    first_chunk = None

    try:
        # รอชิ้นเสียงแรกจากคำขอใดก็ได้ ยิงคำขอสำรองตามเวลาที่กำหนด
        while winner is None:
            getters = {asyncio.ensure_future(q.get()): (t, q) for t, q in attempts}
            next_hedge = pending_hedges[0] - (time.monotonic() - started) if pending_hedges else None
            remaining = TOTAL_TIMEOUT_SECONDS - (time.monotonic() - started)
            if remaining <= 0:
                raise TimeoutError("Thai speech synthesis timed out")
            wait_for = min(remaining, next_hedge) if next_hedge is not None else remaining
            done, _ = await asyncio.wait(getters, timeout=max(wait_for, 0), return_when=asyncio.FIRST_COMPLETED)
            for getter in getters:
                if getter not in done:
                    getter.cancel()

            if not done:
                if pending_hedges:
                    pending_hedges.pop(0)
                    logger.info("no audio after %.1fs, sending backup request #%d", time.monotonic() - started, len(attempts) + 1)
                    launch()
                continue

            for getter in done:
                item = getter.result()
                attempt = getters[getter]
                if isinstance(item, (bytes, bytearray)) and winner is None:
                    winner, first_chunk = attempt, item
                elif item is None or isinstance(item, Exception):
                    # คำขอนี้จบโดยไม่มีเสียง/ผิดพลาด — ตัดทิ้ง แล้วลองคำขอใหม่ถ้าไม่เหลือตัวไหน
                    attempts.remove(attempt)
                    if isinstance(item, Exception):
                        logger.warning("speech attempt failed: %s", item)
            if winner is None and not attempts:
                # บริการของ Microsoft บางช่วงตอบ "No audio" ทันทีเป็นพัก ๆ (ลองใหม่มักได้)
                # จึงลองต่อจนครบจำนวนครั้ง/เวลาที่กำหนด แทนการยอมแพ้หลังคำขอสำรองหมด
                launched = MAX_ATTEMPTS - retries_left[0]
                if retries_left[0] <= 0 or time.monotonic() - started > TOTAL_TIMEOUT_SECONDS - 3:
                    raise RuntimeError(f"Thai speech service returned no audio after {launched} attempts")
                if pending_hedges:
                    pending_hedges.pop(0)
                await asyncio.sleep(0.3)
                launch()

        # ยกเลิกคำขออื่นที่ช้ากว่า แล้วส่งเสียงจากผู้ชนะต่อจนจบ
        for task, _ in attempts:
            if task is not winner[0]:
                task.cancel()
        collected = bytearray(first_chunk)
        write_audio(first_chunk)
        while True:
            item = await winner[1].get()
            if item is None:
                break
            if isinstance(item, Exception):
                raise item
            collected.extend(item)
            write_audio(item)
        cache_put(text, bytes(collected))
    finally:
        for task, _ in attempts:
            task.cancel()


class TtsHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def do_GET(self):
        if self.path == "/health":
            self.send_response(200)
            self.send_header("Content-Length", "2")
            self.end_headers()
            self.wfile.write(b"ok")
            return
        self.send_error(404)

    def do_POST(self):
        if self.path != "/synthesize":
            self.send_error(404)
            return

        try:
            content_length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_error(400, "Invalid content length")
            return

        if content_length <= 0 or content_length > MAX_REQUEST_BYTES:
            self.send_error(413, "Request is too large")
            return

        try:
            request = json.loads(self.rfile.read(content_length))
        except (json.JSONDecodeError, UnicodeDecodeError):
            self.send_error(400, "Invalid JSON")
            return

        text = request.get("text") if isinstance(request, dict) else None
        if not isinstance(text, str) or not text.strip() or len(text) > MAX_TEXT_LENGTH:
            self.send_error(400, "Text must contain 1 to 2000 characters")
            return

        text = text.strip()
        cached = cache_get(text)
        if cached is not None:
            self.send_response(200)
            self.send_header("Content-Type", "audio/mpeg")
            self.send_header("Content-Length", str(len(cached)))
            self.send_header("Cache-Control", "no-store")
            self.send_header("X-TTS-Cache", "hit")
            self.end_headers()
            self.wfile.write(cached)
            return

        headers_sent = False

        def write_audio(data: bytes):
            nonlocal headers_sent
            if not headers_sent:
                self.send_response(200)
                self.send_header("Content-Type", "audio/mpeg")
                self.send_header("Transfer-Encoding", "chunked")
                self.send_header("Cache-Control", "no-store")
                self.end_headers()
                headers_sent = True
            self.wfile.write(f"{len(data):X}\r\n".encode("ascii"))
            self.wfile.write(data)
            self.wfile.write(b"\r\n")
            self.wfile.flush()

        try:
            asyncio.run(
                asyncio.wait_for(synthesize(text, write_audio), timeout=TOTAL_TIMEOUT_SECONDS + 30)
            )
            if not headers_sent:
                self.send_error(502, "Thai speech synthesis returned no audio")
                return
            self.wfile.write(b"0\r\n\r\n")
            self.wfile.flush()
        except Exception:
            logger.exception("Thai speech synthesis failed")
            if not headers_sent:
                self.send_error(502, "Thai speech synthesis is unavailable")
            else:
                self.close_connection = True

    def log_message(self, format, *args):
        logger.info("%s - %s", self.address_string(), format % args)


class TtsServer(ThreadingHTTPServer):
    daemon_threads = True


if __name__ == "__main__":
    TtsServer(("0.0.0.0", 8080), TtsHandler).serve_forever()

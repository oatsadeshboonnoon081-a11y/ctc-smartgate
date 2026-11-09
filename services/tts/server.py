import asyncio
import json
import logging
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import edge_tts

VOICE = "th-TH-PremwadeeNeural"
MAX_TEXT_LENGTH = 2000
MAX_REQUEST_BYTES = 16000

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("thai-tts")


async def synthesize(text: str, write_audio) -> None:
    for attempt in range(3):
        communicate = edge_tts.Communicate(text, VOICE)
        received_audio = False
        try:
            async for chunk in communicate.stream():
                if chunk["type"] == "audio":
                    received_audio = True
                    write_audio(chunk["data"])
            if received_audio:
                return
        except Exception:
            if received_audio or attempt == 2:
                raise
        if attempt < 2:
            await asyncio.sleep(attempt + 1)
    raise RuntimeError("Thai speech service returned no audio after retries")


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
                asyncio.wait_for(synthesize(text.strip(), write_audio), timeout=60)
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

"use client";

import { type ReactNode, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Maximize, Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";

// วิดีโอแนะนำหน้าแรก
// - ตอนแรก: เล่นวนแบบปิดเสียงเป็นพื้นหลัง โดยซ่อนแถบชื่อ/โลโก้/"วิดีโอเพิ่มเติม" ของ YouTube
//   (ขยาย iframe ให้สูงกว่ากรอบ ส่วนที่ล้นคือแถบดำเหนือ-ใต้วิดีโอซึ่งเป็นที่อยู่ของปุ่มต่าง ๆ แล้วตัดทิ้ง)
// - เล่นเองทันทีแบบปิดเสียง มีปุ่ม "แตะเพื่อเปิดเสียง" และแถบควบคุมเมื่อชี้เมาส์ (สั่งผ่าน YouTube IFrame API ด้วย postMessage)
//   ใช้แถบควบคุมของเว็บเอง จึงไม่มีหน้าตาเครื่องเล่น YouTube โผล่มารก
// - โหมดประหยัด (html.lite): ไม่โหลดวิดีโอจนกว่าจะกดเล่น แสดงภาพปกแทน
const VIDEO_ID = "9CnTgrsDA7E";
const TITLE = "วิดีโอแนะนำวิทยาลัยเทคนิคชัยภูมิ";

const noopSubscribe = () => () => {};
const getLite = () => document.documentElement.classList.contains("lite");

type PlayerInfo = { currentTime?: number; duration?: number; playerState?: number; muted?: boolean };

function formatTime(seconds: number) {
  const s = Math.max(0, Math.floor(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

export default function HomeVideo() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [started, setStarted] = useState(false); // โหมดประหยัด: ผู้ใช้กดเล่นแล้ว
  const [loaded, setLoaded] = useState(false);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(321);
  // ฝั่ง server ถือว่าเป็นโหมดประหยัดไว้ก่อน — iframe พื้นหลังจะโหลดหลังหน้าเว็บพร้อมแล้ว
  const lite = useSyncExternalStore(noopSubscribe, getLite, () => true);
  // ปกติเล่นเองทันที (ปิดเสียง) พร้อมแถบควบคุม — ปุ่มเล่นใหญ่กลางจอเหลือไว้เฉพาะโหมดประหยัด
  const active = !lite || started;
  const showIframe = active;

  const send = useCallback((func: string, args: unknown[] = []) => {
    iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "command", func, args }), "*");
  }, []);

  // รับสถานะ (เวลา/เสียง/หยุด) จากเครื่องเล่น
  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (event.source !== iframeRef.current?.contentWindow || typeof event.data !== "string") return;
      let data: { event?: string; info?: PlayerInfo };
      try {
        data = JSON.parse(event.data);
      } catch {
        return;
      }
      if (data.event === "onReady") setLoaded(true);
      const info = data.info;
      if (data.event !== "infoDelivery" || !info) return;
      if (typeof info.currentTime === "number") setTime(info.currentTime);
      if (typeof info.duration === "number" && info.duration > 0) setDuration(info.duration);
      if (typeof info.muted === "boolean") setMuted(info.muted);
      if (typeof info.playerState === "number") {
        setPaused(info.playerState === 2);
        if (info.playerState === 1) setLoaded(true);
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  function handleIframeLoad() {
    iframeRef.current?.contentWindow?.postMessage(JSON.stringify({ event: "listening", id: VIDEO_ID, channel: "widget" }), "*");
  }

  function start() {
    setStarted(true);
    send("seekTo", [0, true]);
    send("unMute");
    send("setVolume", [100]);
    send("playVideo");
  }

  function toggleMute() {
    if (muted) {
      send("unMute");
      send("setVolume", [100]);
    } else {
      send("mute");
    }
    setMuted(!muted);
  }

  function togglePause() {
    send(paused ? "playVideo" : "pauseVideo");
    setPaused(!paused);
  }

  function seek(value: number) {
    setTime(value);
    send("seekTo", [value, true]);
  }

  function fullscreen() {
    const el = wrapperRef.current;
    if (!el) return;
    if (document.fullscreenElement) void document.exitFullscreen();
    else void el.requestFullscreen?.();
  }

  const origin = typeof window === "undefined" ? "" : `&origin=${encodeURIComponent(window.location.origin)}`;
  // โหมดประหยัด: iframe ถูกสร้างตอนกดเล่น จึงเริ่มแบบมีเสียงได้เลย
  const startMuted = !(lite && active);
  const src = `https://www.youtube-nocookie.com/embed/${VIDEO_ID}?autoplay=1&mute=${startMuted ? 1 : 0}&loop=1&playlist=${VIDEO_ID}&controls=0&disablekb=1&fs=0&iv_load_policy=3&playsinline=1&rel=0&modestbranding=1&enablejsapi=1${origin}`;
  const progress = duration > 0 ? Math.min(100, (time / duration) * 100) : 0;

  return (
    <div
      ref={wrapperRef}
      className="group relative overflow-hidden rounded-3xl border border-white/15 bg-slate-950 shadow-2xl shadow-black/40 ring-1 ring-sky-300/10 [&:fullscreen]:flex [&:fullscreen]:items-center [&:fullscreen]:rounded-none [&:fullscreen]:border-0"
    >
      <div className="relative aspect-video w-full overflow-hidden">
        {/* ภาพปก — แสดงระหว่างรอวิดีโอโหลด และในโหมดประหยัด */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`https://i.ytimg.com/vi/${VIDEO_ID}/maxresdefault.jpg`}
          alt=""
          className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${loaded ? "opacity-0" : "opacity-100"}`}
          loading="lazy"
        />
        {showIframe && (
          <iframe
            ref={iframeRef}
            onLoad={handleIframeLoad}
            aria-hidden={!active}
            tabIndex={-1}
            // iframe สูง 1.5 เท่าของวิดีโอ แล้วจัดกึ่งกลาง — แถบดำเหนือ-ใต้ (ที่ YouTube วางชื่อ/โลโก้) ล้นออกนอกกรอบ
            className="pointer-events-none absolute left-0 top-[-25%] h-[150%] w-full"
            src={src}
            title={TITLE}
            allow="autoplay; encrypted-media; picture-in-picture"
          />
        )}

        {!active ? (
          <>
            {/* ไล่เฉดให้ตัวหนังสืออ่านง่ายและกลืนกับพื้นหลังเว็บ */}
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-slate-950/30" />

            <button
              type="button"
              onClick={start}
              className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white focus-visible:outline-none"
              aria-label={`เล่น${TITLE}พร้อมเสียง`}
            >
              <span className="relative flex h-16 w-16 items-center justify-center rounded-full bg-white/95 text-blue-900 shadow-xl shadow-black/30 transition-transform duration-300 group-hover:scale-110 group-focus-within:ring-4 group-focus-within:ring-amber-300 sm:h-20 sm:w-20">
                <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-white/30 [animation-duration:2.4s]" />
                <Play className="relative ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8" aria-hidden="true" />
              </span>
            </button>

            <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4 sm:p-5">
              <div>
                <p className="text-base font-bold text-white sm:text-lg">เรียนดี มีวินัย ใฝ่คุณธรรม</p>
                <p className="mt-0.5 text-xs text-sky-100/75">วิทยาลัยเทคนิคชัยภูมิ · 5:21 นาที</p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-white/20 bg-black/40 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur">
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" /> กดเพื่อฟังเสียง
              </span>
            </div>
          </>
        ) : (
          <>
            {/* คลิกที่ภาพ = หยุด/เล่นต่อ */}
            <button
              type="button"
              onClick={togglePause}
              className="absolute inset-0 flex items-center justify-center focus-visible:outline-none"
              aria-label={paused ? "เล่นต่อ" : "หยุดชั่วคราว"}
            >
              {paused && (
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-white/90 text-blue-900 shadow-xl shadow-black/30 sm:h-20 sm:w-20">
                  <Play className="ml-1 h-7 w-7 fill-current sm:h-8 sm:w-8" aria-hidden="true" />
                </span>
              )}
            </button>

            {/* แถบควบคุมของเว็บ */}
            <div
              className={`absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/50 to-transparent px-3 pb-3 pt-10 transition-opacity duration-300 sm:px-4 ${
                paused ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-within:opacity-100"
              }`}
            >
              <input
                type="range"
                min={0}
                max={duration}
                step={0.1}
                value={time}
                onChange={(e) => seek(Number(e.target.value))}
                aria-label="ตำแหน่งวิดีโอ"
                className="h-1.5 w-full cursor-pointer appearance-none rounded-full accent-amber-400"
                style={{ background: `linear-gradient(to right, rgb(251 191 36) ${progress}%, rgb(255 255 255 / 0.25) ${progress}%)` }}
              />
              <div className="mt-2 flex items-center gap-1 text-white">
                <ControlButton label={paused ? "เล่นต่อ" : "หยุดชั่วคราว"} onClick={togglePause}>
                  {paused ? <Play className="h-4 w-4 fill-current" /> : <Pause className="h-4 w-4 fill-current" />}
                </ControlButton>
                <ControlButton label="เริ่มใหม่" onClick={() => seek(0)}>
                  <RotateCcw className="h-4 w-4" />
                </ControlButton>
                <ControlButton label={muted ? "เปิดเสียง" : "ปิดเสียง"} onClick={toggleMute}>
                  {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </ControlButton>
                <span className="ml-1 text-xs tabular-nums text-sky-100/85">
                  {formatTime(time)} / {formatTime(duration)}
                </span>
                <span className="ml-auto hidden truncate text-xs font-semibold text-white/80 sm:block">เรียนดี มีวินัย ใฝ่คุณธรรม</span>
                <ControlButton label="เต็มจอ" onClick={fullscreen}>
                  <Maximize className="h-4 w-4" />
                </ControlButton>
              </div>
            </div>

            {muted && (
              <button
                type="button"
                onClick={toggleMute}
                className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/50 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur hover:bg-black/70"
              >
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" /> แตะเพื่อเปิดเสียง
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function ControlButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="flex h-9 w-9 items-center justify-center rounded-full transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 [&>svg]:shrink-0"
    >
      <span aria-hidden="true" className="contents">{children}</span>
    </button>
  );
}

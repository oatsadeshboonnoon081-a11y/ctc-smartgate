"use client";

import Link from "next/link";
import { FormEvent, useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { prepareThaiSpeech, speakThai, stopThaiSpeech } from "@/lib/thai-tts";
import AppIcon from "@/components/AppIcon";

type ChatSource = { title: string; href: string };
type ChatResult = {
  title: string;
  description: string;
  href: string;
  icon: string;
};
type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  voiceOnly?: boolean;
  sources?: ChatSource[];
  results?: ChatResult[];
};
type ChatStreamEvent =
  | { type: "token"; content: string }
  | { type: "sources"; sources: ChatSource[] }
  | { type: "results"; results: ChatResult[] };
type SpeechResultEvent = {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
};
type SpeechErrorEvent = { error: string };
type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechResultEvent) => void) | null;
  onerror: ((event: SpeechErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};
type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;
type BrowserWindow = Window & {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
};

const WELCOME_MESSAGE =
  "สวัสดีค่ะ หนูชื่อน้องเทคนิค พูดถามเรื่องสาขาวิชา การสมัครเรียน ข่าว หรือข้อมูลวิทยาลัยได้เลยค่ะ";
const subscribeToBrowserFeatures = () => () => {};
const getRecognitionSupport = () =>
  typeof window !== "undefined" &&
  Boolean(
    (window as BrowserWindow).SpeechRecognition ||
      (window as BrowserWindow).webkitSpeechRecognition,
  );
const getServerFeatureSupport = () => false;

export default function VoiceChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: WELCOME_MESSAGE },
  ]);
  const [input, setInput] = useState("");
  const [phase, setPhase] = useState<"idle" | "listening" | "processing" | "speaking">("idle");
  const [voiceActive, setVoiceActive] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const recognitionSupported = useSyncExternalStore(
    subscribeToBrowserFeatures,
    getRecognitionSupport,
    getServerFeatureSupport,
  );
  const phaseRef = useRef(phase);
  const voiceActiveRef = useRef(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const recognitionStartingRef = useRef(false);
  const restartTimerRef = useRef<number | null>(null);
  const messagesRef = useRef(messages);
  const scrollRef = useRef<HTMLDivElement>(null);
  const speechRunRef = useRef(0);

  function updatePhase(nextPhase: typeof phase) {
    phaseRef.current = nextPhase;
    setPhase(nextPhase);
  }

  useEffect(() => {
    messagesRef.current = messages;
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    return () => {
      voiceActiveRef.current = false;
      speechRunRef.current += 1;
      if (restartTimerRef.current !== null) window.clearTimeout(restartTimerRef.current);
      recognitionRef.current?.stop();
      stopThaiSpeech();
    };
  }, []);

  function stopVoiceChat() {
    voiceActiveRef.current = false;
    speechRunRef.current += 1;
    setVoiceActive(false);
    setInterimTranscript("");
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    recognitionRef.current?.stop();
    stopThaiSpeech();
    updatePhase("idle");
  }

  function startListening() {
    const recognition = recognitionRef.current;
    if (!recognition || !voiceActiveRef.current || recognitionStartingRef.current) return;

    setErrorMessage("");
    try {
      recognitionStartingRef.current = true;
      recognition.start();
    } catch (error) {
      recognitionStartingRef.current = false;
      setErrorMessage(
        error instanceof Error
          ? `เริ่มฟังเสียงไม่ได้: ${error.message}`
          : "เริ่มฟังเสียงไม่ได้ กรุณาลองอีกครั้ง",
      );
      updatePhase("idle");
    }
  }

  async function speakAnswer(answer: string) {
    speechRunRef.current += 1;
    if (!answer.trim()) {
      updatePhase(voiceActiveRef.current ? "listening" : "idle");
      if (voiceActiveRef.current) startListening();
      return;
    }

    updatePhase("speaking");
    setErrorMessage("");
    let playbackError = "";
    try {
      await speakThai(answer);
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        if (voiceActiveRef.current) {
          updatePhase("listening");
          startListening();
        } else {
          updatePhase("idle");
        }
        return;
      }
      console.error("Thai speech playback failed:", error);
      playbackError = "สร้างเสียงภาษาไทยไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง";
    }

    if (voiceActiveRef.current) {
      updatePhase("listening");
      startListening();
    } else {
      updatePhase("idle");
    }
    if (playbackError) setErrorMessage(playbackError);
  }

  async function sendQuestion(question: string) {
    const text = question.trim();
    if (!text || phaseRef.current === "processing" || phaseRef.current === "speaking") return;

    const conversation = [...messagesRef.current, { role: "user" as const, content: text }];
    const voiceOnly = voiceActiveRef.current;
    const withAssistantPlaceholder = [
      ...conversation,
      { role: "assistant" as const, content: "", voiceOnly },
    ];
    messagesRef.current = withAssistantPlaceholder;
    setMessages(withAssistantPlaceholder);
    setInput("");
    setInterimTranscript("");
    setErrorMessage("");
    updatePhase("processing");
    let answer = "";
    const speechRun = speechRunRef.current + 1;
    speechRunRef.current = speechRun;
    let speechBuffer = "";
    let speechFailure: unknown = null;
    let speechStarted = false;
    let speechChunksQueued = 0;
    let speechQueue = Promise.resolve();

    // ท่อนแรกพูดแบบ streaming ให้ได้ยินเร็วที่สุด ส่วนท่อนถัดไปเริ่มโหลดเสียงทันทีที่ได้ข้อความ
    // (ระหว่างที่ท่อนก่อนหน้ายังพูดอยู่) เมื่อถึงคิวจึงเล่นต่อได้เลย ไม่มีช่วงเงียบรอเซิร์ฟเวอร์
    const enqueueSpeech = (text: string) => {
      const isFirstChunk = speechChunksQueued === 0;
      speechChunksQueued += 1;
      const prepared = isFirstChunk ? null : prepareThaiSpeech(text);
      speechQueue = speechQueue.then(async () => {
        if (speechRunRef.current !== speechRun || speechFailure) return;
        if (!speechStarted) {
          speechStarted = true;
          updatePhase("speaking");
        }
        try {
          await (prepared ? prepared.play() : speakThai(text));
        } catch (error) {
          speechFailure = error;
        }
      });
    };

    const queueSpeakableText = (flush = false) => {
      while (speechBuffer.trim()) {
        let boundary = -1;
        const firstChunk = speechChunksQueued === 0;
        const maxChunkLength = firstChunk ? 32 : 120;
        const minSentenceLength = firstChunk ? 12 : 45;
        const punctuation = /[.!?。！？\n]/g;
        let match: RegExpExecArray | null;
        while ((match = punctuation.exec(speechBuffer)) !== null) {
          const end = match.index + match[0].length;
          if (end >= minSentenceLength && end <= maxChunkLength) {
            boundary = end;
            break;
          }
        }

        if (boundary < 0 && speechBuffer.length >= maxChunkLength) {
          boundary = speechBuffer.lastIndexOf(" ", maxChunkLength);
          if (boundary < Math.floor(maxChunkLength * 0.6)) boundary = maxChunkLength;
        }
        if (boundary < 0 && flush) boundary = speechBuffer.length;
        if (boundary < 0) break;

        const chunk = speechBuffer.slice(0, boundary).trim();
        speechBuffer = speechBuffer.slice(boundary).trimStart();
        if (chunk) enqueueSpeech(chunk);
      }
    };

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: conversation }),
      });

      if (!response.ok) {
        const detail = await response.text();
        throw new Error(detail || "ขออภัย เกิดข้อผิดพลาด กรุณาลองใหม่");
      }
      if (!response.body) throw new Error("ไม่ได้รับข้อมูลตอบกลับจากแชตบอท");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      const processEvent = (line: string) => {
        if (!line.trim()) return;
        let event: ChatStreamEvent;
        try {
          event = JSON.parse(line) as ChatStreamEvent;
        } catch {
          throw new Error("ได้รับข้อมูลจากแชตบอทในรูปแบบที่ไม่ถูกต้อง");
        }

        if (event.type === "token" && typeof event.content === "string") {
          answer += event.content;
          speechBuffer += event.content;
          queueSpeakableText();
          setMessages((current) => {
            const updated = [...current];
            const last = updated[updated.length - 1];
            updated[updated.length - 1] = { ...last, content: answer };
            messagesRef.current = updated;
            return updated;
          });
        } else if (event.type === "sources" && Array.isArray(event.sources)) {
          setMessages((current) => {
            const updated = [...current];
            updated[updated.length - 1] = { ...updated[updated.length - 1], sources: event.sources };
            messagesRef.current = updated;
            return updated;
          });
        } else if (event.type === "results" && Array.isArray(event.results)) {
          setMessages((current) => {
            const updated = [...current];
            updated[updated.length - 1] = { ...updated[updated.length - 1], results: event.results };
            messagesRef.current = updated;
            return updated;
          });
        } else {
          throw new Error("ได้รับข้อมูลจากแชตบอทในรูปแบบที่ไม่ถูกต้อง");
        }
      };

      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          buffer += decoder.decode();
          if (buffer.trim()) processEvent(buffer);
          break;
        }
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) processEvent(line);
      }
      queueSpeakableText(true);
      await speechQueue;
      if (speechRunRef.current !== speechRun) return;
      if (
        speechFailure instanceof Error &&
        speechFailure.name !== "AbortError"
      ) {
        console.error("Thai speech playback failed:", speechFailure);
        setErrorMessage("สร้างเสียงภาษาไทยไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง");
      }
      if (voiceActiveRef.current) {
        updatePhase("listening");
        startListening();
      } else {
        updatePhase("idle");
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "ขออภัย ไม่สามารถเชื่อมต่อแชตบอทได้";
      setMessages((current) => {
        const updated = [...current];
        updated[updated.length - 1] = { role: "assistant", content: message, voiceOnly };
        messagesRef.current = updated;
        return updated;
      });
      if (voiceActiveRef.current) {
        updatePhase("speaking");
        await speakAnswer(message);
      } else {
        updatePhase("idle");
      }
    }
  }

  function startVoiceChat() {
    const browserWindow = window as BrowserWindow;
    const Recognition = browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setErrorMessage("เบราว์เซอร์นี้ไม่รองรับการฟังเสียง กรุณาใช้ Chrome หรือ Edge หรือพิมพ์คำถามด้านล่าง");
      return;
    }

    if (!recognitionRef.current) {
      const recognition = new Recognition();
      recognition.lang = "th-TH";
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        let finalText = "";
        let interimText = "";
        for (let index = event.resultIndex; index < event.results.length; index += 1) {
          const result = event.results[index];
          const transcript = result[0]?.transcript ?? "";
          if (result.isFinal) finalText += transcript;
          else interimText += transcript;
        }
        setInterimTranscript(interimText);
        if (finalText.trim()) {
          recognition.stop();
          setInterimTranscript(finalText.trim());
          void sendQuestion(finalText.trim());
        }
      };
      recognition.onerror = (event) => {
        recognitionStartingRef.current = false;
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          voiceActiveRef.current = false;
          setVoiceActive(false);
          updatePhase("idle");
          setErrorMessage("ไม่ได้รับอนุญาตให้ใช้ไมโครโฟน กรุณาอนุญาตการใช้ไมโครโฟนในเบราว์เซอร์");
        } else if (event.error !== "no-speech" && event.error !== "aborted") {
          setErrorMessage(`ฟังเสียงไม่สำเร็จ (${event.error}) ลองพูดอีกครั้งได้เลย`);
        }
      };
      recognition.onend = () => {
        recognitionStartingRef.current = false;
        if (voiceActiveRef.current && phaseRef.current === "listening") {
          restartTimerRef.current = window.setTimeout(startListening, 350);
        }
      };
      recognitionRef.current = recognition;
    }

    voiceActiveRef.current = true;
    setVoiceActive(true);
    updatePhase("listening");
    startListening();
  }

  function handleTextSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    recognitionRef.current?.stop();
    void sendQuestion(input);
  }

  const phaseLabel = {
    idle: "พร้อมเริ่มคุย",
    listening: "กำลังฟัง... พูดได้เลย",
    processing: "กำลังค้นข้อมูลและคิดคำตอบ",
    speaking: "กำลังตอบด้วยเสียง",
  }[phase];

  return (
    <main className="voice-chat-page relative isolate w-full flex-1 overflow-x-clip px-4 py-8 sm:px-6 sm:py-10">
      <div aria-hidden="true" className="voice-chat-page-glow voice-chat-page-glow--one" />
      <div aria-hidden="true" className="voice-chat-page-glow voice-chat-page-glow--two" />
      <div className="relative mx-auto max-w-6xl">
        <header className="mb-6 text-center sm:mb-8">
          <p className="inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-4 py-1.5 text-xs font-bold tracking-wide text-accent">
            <span aria-hidden="true"><AppIcon emoji="🎙️" /></span>
            ผู้ช่วยประชาสัมพันธ์ออนไลน์
          </p>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-brand-dark sm:text-4xl">
            คุยกับน้องเทคนิค
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-foreground/65 sm:text-base">
            ถามเรื่องสาขาวิชา การสมัครเรียน และข้อมูลวิทยาลัยได้ด้วยเสียงหรือข้อความ
          </p>
        </header>

        <div className="grid items-start gap-5 lg:grid-cols-[0.82fr_1.18fr]">
          <section aria-labelledby="voice-control-heading" className="voice-chat-console relative isolate flex flex-col overflow-hidden rounded-3xl p-5 text-white shadow-xl shadow-brand/20 sm:p-7">
            <div aria-hidden="true" className="voice-chat-console-orbit voice-chat-console-orbit--one" />
            <div aria-hidden="true" className="voice-chat-console-orbit voice-chat-console-orbit--two" />
            <div className="relative z-10 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold backdrop-blur">
                <span aria-hidden="true"><AppIcon emoji="🎧" /></span> Voice Chat
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-black/15 px-3 py-1.5 text-xs font-semibold text-white/90">
                <span className={`voice-status-dot voice-status-dot--${phase}`} />
                <span aria-live="polite">{phaseLabel}</span>
              </span>
            </div>

            <div className="relative z-10 mt-7 text-center">
              <h2 id="voice-control-heading" className="text-xl font-bold sm:text-2xl">เริ่มบทสนทนา</h2>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-white/75">
                {voiceActive ? "ไมโครโฟนพร้อมแล้ว พูดคำถามของคุณได้เลย" : "กดปุ่มไมโครโฟน แล้วถามสิ่งที่อยากรู้"}
              </p>

              <div className={`voice-wave voice-wave--${phase}`} aria-hidden="true">
                {[12, 22, 34, 18, 30, 14, 25, 12, 20].map((height, index) => (
                  <span key={index} style={{ "--wave-height": `${height}px` } as CSSProperties} />
                ))}
              </div>

              <button
                type="button"
                onClick={voiceActive ? stopVoiceChat : startVoiceChat}
                disabled={!voiceActive && (phase === "processing" || phase === "speaking")}
                aria-label={voiceActive ? "หยุดสนทนาด้วยเสียง" : "เริ่มสนทนาด้วยเสียง"}
                className={`voice-orb voice-orb--${phase} mx-auto mt-4 flex h-28 w-28 items-center justify-center rounded-full border border-white/40 text-white shadow-2xl transition-all hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white disabled:cursor-wait disabled:opacity-70 sm:h-32 sm:w-32`}
              >
                {phase === "processing" ? (
                  <span className="text-4xl" aria-hidden="true"><AppIcon emoji="⌛" /></span>
                ) : phase === "speaking" ? (
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-10 w-10" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M11 5 6 9H3v6h3l5 4V5ZM15.5 8.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13" />
                  </svg>
                ) : voiceActive ? (
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-10 w-10" fill="currentColor">
                    <rect x="6" y="6" width="12" height="12" rx="2" />
                  </svg>
                ) : (
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-11 w-11" fill="none" stroke="currentColor" strokeWidth="1.7">
                    <rect x="9" y="2.5" width="6" height="12" rx="3" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5m-4 0h8" />
                  </svg>
                )}
              </button>
              <p className="mt-4 text-sm font-semibold text-white/90">
                {voiceActive ? "กดเพื่อหยุดฟัง" : phase === "processing" ? "กำลังประมวลผล..." : phase === "speaking" ? "กำลังพูดคำตอบ..." : "แตะเพื่อเริ่มคุย"}
              </p>
            </div>

            <div className="relative z-10 mt-6 rounded-2xl border border-white/15 bg-black/15 p-4 backdrop-blur-sm">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-white/60">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                {voiceActive ? "สิ่งที่ได้ยิน" : "ข้อความเสียง"}
              </p>
              <p className="mt-2 min-h-6 text-sm leading-6 text-white/95" aria-live="polite">
                {interimTranscript || (voiceActive ? "เริ่มพูดได้เลย..." : "ข้อความที่พูดจะปรากฏตรงนี้")}
              </p>
            </div>

            {!recognitionSupported && (
              <p className="relative z-10 mt-3 rounded-xl border border-amber-200/20 bg-amber-200/10 px-3 py-2 text-xs leading-5 text-amber-100">
                อุปกรณ์นี้อาจไม่รองรับการฟังเสียงผ่านเว็บ แนะนำ Chrome หรือ Edge หรือพิมพ์ถามได้
              </p>
            )}
            {errorMessage && (
              <p role="alert" className="relative z-10 mt-3 rounded-xl border border-red-200/30 bg-red-500/15 px-3 py-2.5 text-sm leading-6 text-white">
                {errorMessage}
              </p>
            )}

            <div className="relative z-10 mt-5 flex flex-wrap justify-center gap-2 text-[11px] text-white/75">
              <span className="rounded-full bg-white/10 px-3 py-1.5">ภาษาไทย</span>
              <span className="rounded-full bg-white/10 px-3 py-1.5">ถามได้ด้วยเสียงและข้อความ</span>
            </div>
            <p className="relative z-10 mt-4 border-t border-white/15 pt-3 text-center text-[11px] leading-5 text-white/60">
              เสียงภาษาไทยสร้างด้วย Microsoft Neural Voice · ต้องใช้อินเทอร์เน็ต
            </p>
          </section>

          <section className="flex min-h-[580px] flex-col overflow-hidden rounded-3xl border border-border-subtle bg-white shadow-xl shadow-brand-dark/5 lg:sticky lg:top-5">
            <div className="flex items-center justify-between gap-3 border-b border-border-subtle bg-white/5 px-4 py-4 sm:px-5">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand to-brand-light text-xl text-white shadow-md shadow-brand/20">
                  <AppIcon emoji="🤖" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-bold text-brand-dark">บทสนทนา</h2>
                  <p className="mt-0.5 text-xs text-foreground/60">น้องเทคนิค · ผู้ช่วยของวิทยาลัย</p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-surface px-3 py-1.5 text-[11px] font-semibold text-brand-dark/70">
                {messages.filter((message) => message.role === "user").length} คำถาม
              </span>
            </div>

            <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto bg-gradient-to-b from-surface/50 to-transparent p-4 sm:p-5" aria-live="polite">
              {messages.map((message, index) => (
                <article
                  key={`${index}-${message.role}`}
                  className={`voice-chat-message max-w-[95%] rounded-2xl p-4 ${
                    message.role === "user"
                      ? "ml-auto rounded-br-md bg-gradient-to-br from-brand to-brand-light text-white shadow-md shadow-brand/10"
                      : "mr-auto rounded-bl-md border border-border-subtle bg-white text-foreground shadow-sm"
                  }`}
                >
                  <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold opacity-70">
                    <AppIcon emoji={message.role === "user" ? "👤" : "🤖"} />
                    {message.role === "user" ? "คุณถาม" : "น้องเทคนิค"}
                  </p>
                  {message.role === "assistant" && message.voiceOnly ? (
                    <p className="flex items-center gap-2 text-sm leading-6 text-foreground/70">
                      <span aria-hidden="true"><AppIcon emoji="🔊" /></span>
                      {index === messages.length - 1 && phase === "processing"
                        ? "กำลังเตรียมคำตอบ..."
                        : index === messages.length - 1 && phase === "speaking"
                          ? "กำลังพูดคำตอบ..."
                          : "ตอบกลับด้วยเสียงแล้ว"}
                    </p>
                  ) : (
                    <p className="whitespace-pre-wrap text-sm leading-6">
                      {message.content || (phase === "processing" && index === messages.length - 1 ? "กำลังค้นข้อมูล..." : "")}
                    </p>
                  )}

                  {message.role === "assistant" && !message.voiceOnly && message.content && phase !== "processing" && (
                    <button
                      type="button"
                      onClick={() => speakAnswer(message.content)}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand/10"
                    >
                      <span aria-hidden="true"><AppIcon emoji="🔊" /></span> ฟังคำตอบอีกครั้ง
                    </button>
                  )}

                  {message.role === "assistant" && !message.voiceOnly && message.results && message.results.length > 0 && (
                    <div className="mt-4 space-y-2">
                      <p className="text-xs font-bold text-brand-dark">ข้อมูลที่เกี่ยวข้อง</p>
                      {message.results.map((result) => (
                        <Link
                          key={`${result.href}-${result.title}`}
                          href={result.href}
                          className="flex gap-3 rounded-xl border border-border-subtle bg-surface/60 p-3 transition-colors hover:border-brand/50 hover:bg-surface"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10 text-xl">
                            {result.icon}
                          </span>
                          <span>
                            <span className="block text-sm font-semibold text-brand-dark">{result.title}</span>
                            <span className="mt-1 block text-xs leading-5 text-foreground/70">{result.description}</span>
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}

                  {message.role === "assistant" && !message.voiceOnly && message.sources && message.sources.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t border-border-subtle pt-2">
                      {message.sources.map((source) => (
                        <Link
                          key={source.href}
                          href={source.href}
                          target={source.href.startsWith("http") ? "_blank" : undefined}
                          rel={source.href.startsWith("http") ? "noopener noreferrer" : undefined}
                          className="text-xs font-semibold text-brand underline underline-offset-2"
                        >
                          {source.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </article>
              ))}

              {messages.length === 1 && phase === "idle" && (
                <div className="pt-1">
                  <p className="mb-2 px-1 text-xs font-semibold text-foreground/55">ลองถามคำถามเหล่านี้</p>
                  <div className="flex flex-wrap gap-2">
                    {["มีสาขาอะไรบ้าง", "สมัครเรียนอย่างไร", "วิทยาลัยอยู่ที่ไหน"].map((question) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() => setInput(question)}
                        className="rounded-full border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-accent/50 hover:text-accent"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <form onSubmit={handleTextSubmit} className="border-t border-border-subtle bg-white/5 p-3 sm:p-4">
              <label htmlFor="voice-chat-input" className="sr-only">พิมพ์คำถาม</label>
              <div className="flex items-center gap-2 rounded-2xl border border-border-subtle bg-surface/50 p-1.5 pl-3 transition-colors focus-within:border-accent/50 focus-within:bg-surface">
                <input
                  id="voice-chat-input"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder="พิมพ์คำถามที่นี่..."
                  className="min-w-0 flex-1 bg-transparent py-2 text-sm text-foreground outline-none placeholder:text-foreground/45"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || phase === "processing" || phase === "speaking"}
                  aria-label="ส่งคำถาม"
                  className="flex h-10 shrink-0 items-center gap-2 rounded-xl bg-brand px-4 text-sm font-bold text-white shadow-sm transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-40"
                >
                  ส่ง
                  <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h13m-5-5 5 5-5 5" />
                  </svg>
                </button>
              </div>
              <p className="mt-2 text-center text-[10px] text-foreground/45">กด Enter เพื่อส่งข้อความ · คำตอบอาจสร้างโดย AI</p>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}

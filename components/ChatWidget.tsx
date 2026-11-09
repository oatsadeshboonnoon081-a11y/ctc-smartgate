"use client";

import { useEffect, useRef, useState } from "react";
import { speakThai, stopThaiSpeech } from "@/lib/thai-tts";

type ChatSource = { title: string; href: string };
type ChatMessage = {
  role: "user" | "assistant";
  content: string;
  sources?: ChatSource[];
};
type ChatStreamEvent =
  | { type: "token"; content: string }
  | { type: "sources"; sources: ChatSource[] }
  | { type: "results"; results: unknown[] };

const WELCOME_MESSAGE: ChatMessage = {
  role: "assistant",
  content:
    "สวัสดีค่ะ หนูชื่อ \"น้องเทคนิค\" ผู้ช่วย AI ของวิทยาลัยเทคนิคชัยภูมิ 🤖\nสอบถามเรื่องสาขาวิชา การรับสมัคร หรือข้อมูลทั่วไปของวิทยาลัยได้เลยค่ะ",
};

export default function ChatWidget({ defaultOpen = false }: { defaultOpen?: boolean }) {
  const [open, setOpen] = useState(defaultOpen);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [speakingMessage, setSpeakingMessage] = useState<number | null>(null);
  const [speechError, setSpeechError] = useState<{ index: number; message: string } | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const speechRequestRef = useRef(0);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, open]);

  useEffect(() => {
    return () => {
      stopThaiSpeech();
    };
  }, []);

  async function toggleSpeech(index: number, content: string) {
    if (speakingMessage === index) {
      speechRequestRef.current += 1;
      stopThaiSpeech();
      setSpeakingMessage(null);
      return;
    }

    const requestId = speechRequestRef.current + 1;
    speechRequestRef.current = requestId;
    stopThaiSpeech();
    setSpeechError(null);
    setSpeakingMessage(index);
    try {
      await speakThai(content);
    } catch (error) {
      if (!(error instanceof Error && error.name === "AbortError")) {
        console.error("Thai speech playback failed:", error);
        setSpeechError({
          index,
          message: "สร้างเสียงภาษาไทยไม่สำเร็จ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง",
        });
      }
    } finally {
      if (speechRequestRef.current === requestId) setSpeakingMessage(null);
    }
  }

  async function sendMessage() {
    const text = input.trim();
    if (!text || isStreaming) return;

    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: text }];
    setMessages([...nextMessages, { role: "assistant", content: "" }]);
    setInput("");
    setIsStreaming(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });

      if (!res.body) throw new Error("no response body");

      if (!res.ok) {
        const errText = await res.text();
        setMessages((prev) => {
          const copy = [...prev];
          copy[copy.length - 1] = { role: "assistant", content: errText || "เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง" };
          return copy;
        });
        return;
      }

      const reader = res.body.getReader();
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
          setMessages((prev) => {
            const copy = [...prev];
            const lastMessage = copy[copy.length - 1];
            copy[copy.length - 1] = {
              ...lastMessage,
              content: lastMessage.content + event.content,
            };
            return copy;
          });
        } else if (event.type === "sources" && Array.isArray(event.sources)) {
          setMessages((prev) => {
            const copy = [...prev];
            copy[copy.length - 1] = {
              ...copy[copy.length - 1],
              sources: event.sources,
            };
            return copy;
          });
        } else if (event.type === "results" && Array.isArray(event.results)) {
          return;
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
    } catch {
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = {
          role: "assistant",
          content: "ขออภัยค่ะ ไม่สามารถเชื่อมต่อได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง",
        };
        return copy;
      });
    } finally {
      setIsStreaming(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end sm:bottom-6 sm:right-6 print:hidden">
      {open && (
        <div className="mb-3 flex h-[70vh] max-h-[560px] w-[92vw] max-w-sm flex-col overflow-hidden rounded-2xl border border-accent/30 bg-[#0d2240] shadow-2xl shadow-black/40">
          <div className="flex items-center justify-between bg-gradient-to-r from-brand to-brand-light px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-lg">🤖</span>
              <div>
                <p className="text-sm font-semibold">น้องเทคนิค AI</p>
                <p className="text-xs text-white/80">ผู้ช่วยตอบคำถามรับสมัคร</p>
              </div>
            </div>
            <button
              type="button"
              aria-label="ปิดแชท"
              onClick={() => setOpen(false)}
              className="rounded-full p-1 hover:bg-white/10"
            >
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-brand-dark px-3 py-4">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm leading-relaxed shadow-sm ${
                    m.role === "user"
                      ? "bg-gradient-to-br from-brand to-brand-light text-white"
                      : "border border-border-subtle bg-surface text-foreground"
                  }`}
                >
                  {m.content || (isStreaming && i === messages.length - 1 ? "กำลังพิมพ์..." : "")}
                  {m.role === "assistant" && m.sources && m.sources.length > 0 && (
                    <div className="mt-2 border-t border-border-subtle pt-2">
                      <p className="text-xs font-semibold text-foreground/60">แหล่งข้อมูล</p>
                      <ul className="mt-1 space-y-1">
                        {m.sources.map((source) => (
                          <li key={source.href}>
                            <a
                              href={source.href}
                              target={source.href.startsWith("http") ? "_blank" : undefined}
                              rel={source.href.startsWith("http") ? "noopener noreferrer" : undefined}
                              className="text-xs font-medium text-sky-300 underline underline-offset-2"
                            >
                              {source.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {m.role === "assistant" &&
                    m.content &&
                    !(isStreaming && i === messages.length - 1) && (
                      <button
                        type="button"
                        onClick={() => toggleSpeech(i, m.content)}
                        className="mt-2 block text-xs font-semibold text-sky-300 hover:underline"
                        aria-label={speakingMessage === i ? "หยุดอ่านคำตอบ" : "อ่านคำตอบออกเสียง"}
                      >
                        {speakingMessage === i ? "หยุดอ่าน ■" : "🔊 อ่านออกเสียง"}
                      </button>
                    )}
                  {m.role === "assistant" && speechError?.index === i && (
                    <p role="alert" className="mt-2 text-xs text-red-300">{speechError.message}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-end gap-2 border-t border-border-subtle bg-[#0d2240] p-2">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
              placeholder="พิมพ์คำถาม เช่น สาขาไอทีเรียนอะไรบ้าง"
              className="max-h-24 flex-1 resize-none rounded-xl border border-border-subtle bg-surface px-3 py-2 text-sm text-foreground outline-none placeholder:text-foreground/50 focus:border-accent"
            />
            <button
              type="button"
              onClick={sendMessage}
              disabled={isStreaming || input.trim().length === 0}
              className="rounded-xl bg-gradient-to-br from-brand to-brand-light px-3 py-2 text-sm font-semibold text-white disabled:opacity-40"
            >
              ส่ง ➤
            </button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? "ปิดแชทบอท" : "เปิดแชทบอทถามข้อมูลวิทยาลัย"}
        className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-light text-2xl text-white shadow-xl shadow-brand/40 transition-transform hover:scale-105"
      >
        {open ? "✕" : "💬"}
      </button>
    </div>
  );
}

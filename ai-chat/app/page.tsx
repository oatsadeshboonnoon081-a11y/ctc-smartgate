"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react";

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
  sources?: ChatSource[];
  results?: ChatResult[];
};
type ChatStreamEvent =
  | { type: "token"; content: string }
  | { type: "sources"; sources: ChatSource[] }
  | { type: "results"; results: ChatResult[] };
type SpeechAlternative = { transcript: string };
type SpeechRecognitionResult = ArrayLike<SpeechAlternative> & { isFinal: boolean };
type SpeechResultEvent = {
  resultIndex: number;
  results: ArrayLike<SpeechRecognitionResult>;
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

const MAIN_SITE_URL = (
  process.env.NEXT_PUBLIC_MAIN_SITE_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

function getMainSiteHref(href: string) {
  const mainSite = new URL(`${MAIN_SITE_URL}/`);
  const destination = new URL(href, mainSite);
  return destination.protocol === "http:" || destination.protocol === "https:"
    ? destination.href
    : mainSite.href;
}

function getSpeechRecognition() {
  const browserWindow = window as BrowserWindow;
  return browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;
}

function getSpeechErrorMessage(error: string) {
  if (error === "not-allowed" || error === "service-not-allowed") {
    return "ไม่ได้รับอนุญาตให้ใช้ไมโครโฟน กรุณาอนุญาตสิทธิ์ไมโครโฟนในเบราว์เซอร์";
  }
  if (error === "no-speech") return "ยังไม่ได้ยินเสียงพูด ลองกดไมโครโฟนแล้วพูดอีกครั้ง";
  if (error === "audio-capture") return "ไม่พบไมโครโฟน กรุณาตรวจสอบอุปกรณ์แล้วลองอีกครั้ง";
  return "เริ่มฟังเสียงไม่ได้ กรุณาลองอีกครั้งหรือเลือกพิมพ์คำถาม";
}

export default function ChatPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [activeAnswer, setActiveAnswer] = useState<ChatMessage | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const sendingRef = useRef(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dialogCloseRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isTyping) textareaRef.current?.focus();
  }, [isTyping]);

  useEffect(() => {
    if (activeAnswer) dialogCloseRef.current?.focus();
  }, [activeAnswer]);

  useEffect(() => {
    if (!activeAnswer) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setActiveAnswer(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeAnswer]);

  useEffect(
    () => () => {
      const recognition = recognitionRef.current;
      recognitionRef.current = null;
      if (recognition) {
        recognition.onend = null;
        recognition.stop();
      }
      audioRef.current?.pause();
    },
    [],
  );

  function stopListening() {
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    if (recognition) recognition.stop();
    setIsListening(false);
  }

  function startListening() {
    if (sendingRef.current || isSpeaking) return;

    const Recognition = getSpeechRecognition();
    if (!Recognition) {
      setErrorMessage("เบราว์เซอร์นี้ไม่รองรับการฟังเสียง แนะนำให้ใช้ Chrome หรือ Edge");
      setIsTyping(true);
      return;
    }

    setErrorMessage("");
    setTranscript("");
    setActiveAnswer(null);
    const recognition = new Recognition();
    recognition.lang = "th-TH";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;
    setIsListening(true);

    recognition.onresult = (event) => {
      let interim = "";
      let finalText = "";
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        const result = event.results[index];
        if (result.isFinal) finalText += result[0]?.transcript ?? "";
        else interim += result[0]?.transcript ?? "";
      }

      setTranscript(finalText || interim);
      if (finalText.trim()) {
        recognitionRef.current = null;
        setIsListening(false);
        recognition.stop();
        void sendQuestion(finalText, "voice");
      }
    };

    recognition.onerror = (event) => {
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
        setIsListening(false);
        setErrorMessage(getSpeechErrorMessage(event.error));
      }
    };

    recognition.onend = () => {
      if (recognitionRef.current === recognition) {
        recognitionRef.current = null;
        setIsListening(false);
      }
    };

    try {
      recognition.start();
    } catch (error) {
      recognitionRef.current = null;
      setIsListening(false);
      setErrorMessage(
        error instanceof Error ? `เริ่มฟังเสียงไม่ได้: ${error.message}` : getSpeechErrorMessage(""),
      );
    }
  }

  async function speakAnswer(text: string) {
    audioRef.current?.pause();
    setIsSpeaking(true);
    setErrorMessage("");

    try {
      const response = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!response.ok) {
        const detail = await response.text();
        throw new Error(detail || "สร้างเสียงภาษาไทยไม่สำเร็จ");
      }

      const audioUrl = URL.createObjectURL(await response.blob());
      const audio = new Audio(audioUrl);
      audioRef.current = audio;
      try {
        await new Promise<void>((resolve, reject) => {
          audio.onended = () => resolve();
          audio.onerror = () => reject(new Error("เล่นเสียงภาษาไทยไม่สำเร็จ"));
          audio.play().catch(reject);
        });
      } finally {
        audio.pause();
        URL.revokeObjectURL(audioUrl);
        if (audioRef.current === audio) audioRef.current = null;
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      console.error("Thai speech playback failed:", error);
      setErrorMessage(
        error instanceof Error ? error.message : "สร้างเสียงภาษาไทยไม่สำเร็จ กรุณาลองอีกครั้ง",
      );
    } finally {
      setIsSpeaking(false);
    }
  }

  async function sendQuestion(question: string, inputMethod: "voice" | "text") {
    const text = question.trim();
    if (!text || sendingRef.current) return;

    sendingRef.current = true;
    setIsSending(true);
    setIsTyping(false);
    setDraft("");
    setErrorMessage("");
    setTranscript(text);
    setActiveAnswer(null);

    const conversation = [
      ...messages,
      { role: "user" as const, content: text },
      { role: "assistant" as const, content: "" },
    ];
    setMessages(conversation);

    let answer = "";
    let sources: ChatSource[] = [];
    let results: ChatResult[] = [];

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: conversation.map(({ role, content }) => ({ role, content })),
        }),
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
        } else if (event.type === "sources" && Array.isArray(event.sources)) {
          sources = event.sources;
        } else if (event.type === "results" && Array.isArray(event.results)) {
          results = event.results;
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
    } catch (error) {
      console.error("AI chat request failed:", error);
      const detail =
        error instanceof Error ? error.message : "ไม่สามารถเชื่อมต่อแชตบอทได้";
      answer = `${answer}${answer ? "\n\n" : ""}ขออภัย ${detail}`;
    } finally {
      sendingRef.current = false;
      setIsSending(false);
    }

    const finalAnswer = answer || "ขออภัย ไม่ได้รับคำตอบจากแชตบอท กรุณาลองอีกครั้ง";
    const assistantMessage: ChatMessage = {
      role: "assistant",
      content: finalAnswer,
      sources,
      results,
    };
    setMessages([...conversation.slice(0, -1), assistantMessage]);
    setActiveAnswer(assistantMessage);
    if (inputMethod === "voice") void speakAnswer(finalAnswer);
  }

  function handleTextSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendQuestion(draft, "text");
  }

  const isBusy = isSending || isSpeaking;
  const statusText = isListening
    ? "กำลังฟังคุณอยู่"
    : isSending
      ? "กำลังค้นข้อมูลและคิดคำตอบ"
      : isSpeaking
        ? "กำลังอ่านคำตอบ"
        : "พร้อมรับฟัง";

  return (
    <main className="voice-app">
      <header className="voice-header">
        <div className="voice-brand">
          <span aria-hidden="true" className="voice-brand__icon">🤖</span>
          <div>
            <p className="voice-brand__eyebrow">ผู้ช่วยประชาสัมพันธ์ออนไลน์</p>
            <h1>คุยกับน้องเทคนิค</h1>
          </div>
        </div>
        <a
          className="voice-header__link"
          href={MAIN_SITE_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          เว็บไซต์วิทยาลัย ↗
        </a>
      </header>

      <section className="voice-panel" aria-label="สนทนาด้วยเสียงกับน้องเทคนิค">
        <div className="voice-panel__top">
          <div>
            <h2>สอบถามข้อมูลวิทยาลัย</h2>
            <p>พูดถามเป็นภาษาไทย หรือเลือกพิมพ์คำถาม</p>
          </div>
          <span className={`voice-status${isListening ? " voice-status--listening" : ""}`}>
            <span className="voice-status__dot" />
            {statusText}
          </span>
        </div>

        <div className={`voice-stage${isListening ? " voice-stage--listening" : ""}`}>
          <div aria-hidden="true" className="voice-orbit voice-orbit--one" />
          <div aria-hidden="true" className="voice-orbit voice-orbit--two" />
          <span className="voice-stage__robot" aria-hidden="true">🤖</span>
          <h3>{isListening ? "กำลังฟังอยู่ค่ะ" : isSending ? "ขอเวลาค้นคำตอบสักครู่ค่ะ" : "น้องเทคนิคพร้อมช่วยค่ะ"}</h3>
          <p className="voice-stage__hint">
            {isListening
              ? transcript || "พูดคำถามของคุณได้เลย"
              : isSending
                ? "กำลังค้นข้อมูลจากเว็บไซต์วิทยาลัย"
                : "แตะปุ่มไมโครโฟน แล้วพูดคำถามได้เลย"}
          </p>

          <button
            type="button"
            className={`voice-mic${isListening ? " voice-mic--active" : ""}`}
            onClick={isListening ? stopListening : startListening}
            disabled={isBusy}
            aria-label={isListening ? "หยุดฟัง" : "เริ่มคุยด้วยเสียง"}
          >
            {isSending ? (
              <span className="voice-mic__loading" aria-hidden="true">⌛</span>
            ) : isListening ? (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">
                <rect x="6" y="6" width="12" height="12" rx="2" />
              </svg>
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                <rect x="9" y="2.5" width="6" height="12" rx="3" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3.5m-4 0h8" />
              </svg>
            )}
          </button>
          <span className="voice-mic__label">
            {isListening ? "แตะเพื่อหยุดฟัง" : isSending ? "กำลังประมวลผล..." : "เริ่มคุยด้วยเสียง"}
          </span>
          <div className={`voice-wave${isListening || isSpeaking ? " voice-wave--active" : ""}`} aria-hidden="true">
            {[16, 28, 42, 24, 36, 18, 30, 44, 22, 34, 16].map((height, index) => (
              <span key={index} style={{ "--wave-height": `${height}px` } as CSSProperties} />
            ))}
          </div>
        </div>

        <div className="voice-mode">
          <span>เลือกวิธีถาม</span>
          <button
            type="button"
            className={!isTyping ? "voice-mode__option voice-mode__option--selected" : "voice-mode__option"}
            onClick={() => {
              setIsTyping(false);
              setErrorMessage("");
            }}
            disabled={isBusy || isListening}
          >
            <span aria-hidden="true">🎙️</span> คุยด้วยเสียง
          </button>
          <button
            type="button"
            className={isTyping ? "voice-mode__option voice-mode__option--selected" : "voice-mode__option"}
            onClick={() => {
              stopListening();
              setIsTyping(true);
              setErrorMessage("");
            }}
            disabled={isBusy}
          >
            <span aria-hidden="true">⌨️</span> พิมพ์ข้อความ
          </button>
        </div>

        {isTyping && (
          <form className="voice-composer" onSubmit={handleTextSubmit}>
            <label className="sr-only" htmlFor="question">พิมพ์คำถาม</label>
            <textarea
              ref={textareaRef}
              id="question"
              maxLength={2000}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="พิมพ์คำถามที่นี่..."
              rows={2}
              value={draft}
            />
            <button type="submit" disabled={!draft.trim() || isBusy}>ส่งคำถาม</button>
          </form>
        )}

        {errorMessage && <p className="voice-error" role="alert">{errorMessage}</p>}
      </section>

      <p className="voice-footnote">
        การคุยด้วยเสียงต้องอนุญาตไมโครโฟน · คำตอบอิงข้อมูลจากเว็บไซต์หลัก
      </p>

      {activeAnswer && (
        <div
          className="answer-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setActiveAnswer(null);
          }}
        >
          <section
            aria-labelledby="answer-title"
            aria-modal="true"
            className="answer-dialog"
            role="dialog"
          >
            <div className="answer-dialog__header">
              <span className="answer-dialog__icon" aria-hidden="true">🤖</span>
              <div>
                <p>น้องเทคนิคตอบว่า</p>
                <h2 id="answer-title">คำตอบของคุณ</h2>
              </div>
              <button
                ref={dialogCloseRef}
                type="button"
                className="answer-dialog__close"
                onClick={() => setActiveAnswer(null)}
                aria-label="ปิดหน้าต่างคำตอบ"
              >
                ×
              </button>
            </div>

            <div className="answer-dialog__body">
              {transcript && (
                <p className="answer-dialog__question">
                  <strong>คำถามของคุณ</strong>
                  {transcript}
                </p>
              )}
              <p className="answer-dialog__text">{activeAnswer.content}</p>
              {errorMessage && (
                <p className="voice-error answer-dialog__error" role="alert">
                  {errorMessage}
                </p>
              )}

              {activeAnswer.results && activeAnswer.results.length > 0 && (
                <div className="answer-links">
                  <p className="answer-links__title">ข้อมูลที่เกี่ยวข้องในเว็บไซต์หลัก</p>
                  {activeAnswer.results.map((result) => (
                    <a
                      className="answer-link"
                      href={getMainSiteHref(result.href)}
                      key={`${result.href}-${result.title}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <span aria-hidden="true">{result.icon}</span>
                      <span>
                        <strong>{result.title}</strong>
                        <span>{result.description}</span>
                      </span>
                      <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              )}

              {activeAnswer.sources && activeAnswer.sources.length > 0 && (
                <div className="answer-sources">
                  {activeAnswer.sources.map((source) => (
                    <a
                      href={getMainSiteHref(source.href)}
                      key={source.href}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {source.title} ↗
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="answer-dialog__actions">
              <button
                type="button"
                className="answer-action answer-action--secondary"
                onClick={() => void speakAnswer(activeAnswer.content)}
                disabled={isSpeaking}
              >
                {isSpeaking ? "กำลังอ่าน..." : "🔊 ฟังคำตอบอีกครั้ง"}
              </button>
              <button
                type="button"
                className="answer-action answer-action--primary"
                onClick={() => {
                  setActiveAnswer(null);
                  startListening();
                }}
                disabled={isSpeaking}
              >
                🎙️ คุยด้วยเสียงต่อ
              </button>
              <button
                type="button"
                className="answer-action answer-action--text"
                onClick={() => {
                  setActiveAnswer(null);
                  setIsTyping(true);
                  setIsListening(false);
                }}
                disabled={isSpeaking}
              >
                ⌨️ พิมพ์ถามต่อ
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}

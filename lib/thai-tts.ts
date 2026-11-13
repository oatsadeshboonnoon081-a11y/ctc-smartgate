let activeController: AbortController | null = null;
let activeAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeMediaSource: MediaSource | null = null;
// เสียงของประโยคถัดไปที่กำลังโหลดรอไว้ (prepareThaiSpeech) — ยกเลิกทั้งหมดเมื่อสั่งหยุด
const preparedControllers = new Set<AbortController>();

// บริการเสียงไทยฝั่งเซิร์ฟเวอร์ (Microsoft) บางช่วงช้า/ไม่ส่งเสียงเป็นพัก ๆ
// ถ้ารอเกินนี้หรือผิดพลาด ให้พูดด้วยเสียงไทยของเบราว์เซอร์/เครื่องแทน หุ่นยนต์จะได้ไม่เงียบ
const SERVER_TTS_TIMEOUT_MS = 8000;

function isAbortError(error: unknown) {
  return error instanceof DOMException && error.name === "AbortError";
}

function pickBrowserThaiVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith("th"));
  // เสียงผู้หญิงเดียวกับเสียงหลัก (Edge ตั้งชื่อเป็นภาษาไทย "เปรมวดี") > Google (แท็บเล็ต Android) > เสียงไทยอื่น
  return (
    voices.find((voice) => /premwadee|เปรมวดี/i.test(voice.name)) ??
    voices.find((voice) => /google/i.test(voice.name)) ??
    voices[0]
  );
}

function waitForBrowserVoices(): Promise<void> {
  if (window.speechSynthesis.getVoices().length > 0) return Promise.resolve();
  return new Promise((resolve) => {
    const done = () => {
      window.speechSynthesis.removeEventListener("voiceschanged", done);
      resolve();
    };
    window.speechSynthesis.addEventListener("voiceschanged", done);
    setTimeout(done, 1500);
  });
}

/** เสียงสำรอง: ใช้ speechSynthesis ของเบราว์เซอร์ (หยุดได้ด้วย stopThaiSpeech เหมือนเสียงหลัก) */
async function speakWithBrowser(text: string, controller: AbortController): Promise<void> {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) {
    throw new Error("สร้างเสียงภาษาไทยไม่สำเร็จ");
  }
  await waitForBrowserVoices();
  if (controller.signal.aborted) throw new DOMException("Speech playback was cancelled", "AbortError");

  await new Promise<void>((resolve, reject) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "th-TH";
    const voice = pickBrowserThaiVoice();
    if (voice) utterance.voice = voice;
    const onAbort = () => {
      window.speechSynthesis.cancel();
      reject(new DOMException("Speech playback was cancelled", "AbortError"));
    };
    utterance.onend = () => {
      controller.signal.removeEventListener("abort", onAbort);
      resolve();
    };
    utterance.onerror = (event) => {
      controller.signal.removeEventListener("abort", onAbort);
      if (event.error === "interrupted" || event.error === "canceled") {
        reject(new DOMException("Speech playback was cancelled", "AbortError"));
      } else {
        reject(new Error("เล่นเสียงภาษาไทยไม่สำเร็จ"));
      }
    };
    controller.signal.addEventListener("abort", onAbort, { once: true });
    window.speechSynthesis.speak(utterance);
  });
}

async function fallbackToBrowser(text: string, error: unknown): Promise<void> {
  console.warn("Server Thai speech failed, using browser voice instead.", error);
  stopActivePlayback();
  const controller = new AbortController();
  activeController = controller;
  try {
    await speakWithBrowser(text, controller);
  } finally {
    if (activeController === controller) activeController = null;
  }
}

/** กำลังอ่านออกเสียงอยู่หรือไม่ (ใช้กัน Sleep mode ขึ้นทับตอน AI กำลังพูด) */
export function isThaiSpeechActive() {
  if (activeController || (activeAudio && !activeAudio.paused)) return true;
  return typeof window !== "undefined" && "speechSynthesis" in window && window.speechSynthesis.speaking;
}

/** หยุดทุกอย่าง: เสียงที่กำลังเล่น และเสียงที่โหลดรอไว้ในคิว */
export function stopThaiSpeech() {
  preparedControllers.forEach((controller) => controller.abort());
  preparedControllers.clear();
  stopActivePlayback();
}

// หยุดเฉพาะเสียงที่กำลังเล่น โดยไม่ยกเลิกเสียงที่โหลดรอไว้ในคิว
function stopActivePlayback() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  activeController?.abort();
  activeController = null;
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.removeAttribute("src");
    activeAudio.load();
    activeAudio = null;
  }
  if (activeMediaSource?.readyState === "open") {
    try {
      activeMediaSource.endOfStream();
    } catch (error) {
      console.warn("Could not close the Thai speech stream cleanly.", error);
    }
  }
  activeMediaSource = null;
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
}

export type PreparedThaiSpeech = { play: () => Promise<void> };

/**
 * เริ่มโหลดเสียงทันที แต่ยังไม่เล่น — ใช้กับประโยคถัด ๆ ไประหว่างที่ประโยคก่อนหน้ายังพูดอยู่
 * พอถึงคิวจึงเรียก play() ซึ่งเล่นได้ทันทีเพราะเสียงโหลดเสร็จแล้ว (ไม่มีช่วงเงียบรอเซิร์ฟเวอร์)
 */
export function prepareThaiSpeech(text: string): PreparedThaiSpeech {
  const controller = new AbortController();
  preparedControllers.add(controller);
  const audioBlob = fetch("/api/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text }),
    signal: controller.signal,
  }).then(async (response) => {
    if (!response.ok) throw new Error((await response.text()) || "สร้างเสียงภาษาไทยไม่สำเร็จ");
    return response.blob();
  });
  // กัน unhandled rejection ถ้าถูกยกเลิกก่อนถึงคิว
  audioBlob.catch(() => undefined);

  return {
    play: async () => {
      let blob: Blob;
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        // นับเวลารอตั้งแต่ถึงคิวพูด (ระหว่างที่ประโยคก่อนหน้ายังพูดอยู่ ปล่อยให้โหลดได้นานกว่านี้)
        blob = await Promise.race([
          audioBlob,
          new Promise<never>((_, reject) => {
            timer = setTimeout(() => reject(new Error("Thai speech timed out")), SERVER_TTS_TIMEOUT_MS);
          }),
        ]);
      } catch (error) {
        if (controller.signal.aborted) throw new DOMException("Speech playback was cancelled", "AbortError");
        controller.abort();
        await fallbackToBrowser(text, error);
        return;
      } finally {
        clearTimeout(timer);
        preparedControllers.delete(controller);
      }
      if (controller.signal.aborted) throw new DOMException("Speech playback was cancelled", "AbortError");
      await playBlob(blob);
    },
  };
}

async function playBlob(blob: Blob): Promise<void> {
  stopActivePlayback();
  const controller = new AbortController();
  activeController = controller;
  const objectUrl = URL.createObjectURL(blob);
  const audio = new Audio(objectUrl);
  activeAudio = audio;
  activeObjectUrl = objectUrl;

  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      audio.onended = null;
      audio.onerror = null;
      controller.signal.removeEventListener("abort", onAbort);
      if (activeController === controller) activeController = null;
      if (activeAudio === audio) activeAudio = null;
      if (activeObjectUrl === objectUrl) activeObjectUrl = null;
      URL.revokeObjectURL(objectUrl);
      if (error) reject(error);
      else resolve();
    };
    const onAbort = () => finish(new DOMException("Speech playback was cancelled", "AbortError"));
    audio.onended = () => finish();
    audio.onerror = () => finish(new Error("เล่นเสียงภาษาไทยไม่สำเร็จ"));
    controller.signal.addEventListener("abort", onAbort, { once: true });
    audio.play().catch((error: unknown) => {
      finish(error instanceof Error ? error : new Error("เล่นเสียงภาษาไทยไม่สำเร็จ"));
    });
  });
}

/**
 * พูดข้อความทันทีแบบ streaming (ได้ยินเสียงเร็วที่สุด) — หยุดเสียงที่กำลังเล่นอยู่ก่อน
 * แต่ไม่ยกเลิกเสียงประโยคถัดไปที่ prepareThaiSpeech โหลดรอไว้
 */
export async function speakThai(text: string): Promise<void> {
  stopActivePlayback();
  const controller = new AbortController();
  activeController = controller;

  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, SERVER_TTS_TIMEOUT_MS);
  let response: Response;
  try {
    response = await fetch("/api/tts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error((await response.text()) || "สร้างเสียงภาษาไทยไม่สำเร็จ");
    }
  } catch (error) {
    clearTimeout(timer);
    if (activeController === controller) activeController = null;
    // ผู้ใช้กดหยุดเอง → ไม่ต้องพูดสำรอง; เซิร์ฟเวอร์ช้า/ผิดพลาด → ใช้เสียงของเบราว์เซอร์แทน
    if (isAbortError(error) && !timedOut) throw error;
    if (controller.signal.aborted && !timedOut) throw error;
    await fallbackToBrowser(text, error);
    return;
  }
  clearTimeout(timer);
  if (controller.signal.aborted) {
    throw new DOMException("Speech playback was cancelled", "AbortError");
  }

  if (
    response.body &&
    typeof MediaSource !== "undefined" &&
    MediaSource.isTypeSupported("audio/mpeg")
  ) {
    await playStreamingThaiAudio(response, controller);
    return;
  }

  const objectUrl = URL.createObjectURL(await response.blob());
  if (controller.signal.aborted) {
    URL.revokeObjectURL(objectUrl);
    throw new DOMException("Speech playback was cancelled", "AbortError");
  }

  const audio = new Audio(objectUrl);
  activeAudio = audio;
  activeObjectUrl = objectUrl;

  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const cleanup = () => {
      audio.onended = null;
      audio.onerror = null;
      controller.signal.removeEventListener("abort", onAbort);
      if (activeController === controller) activeController = null;
      if (activeAudio === audio) activeAudio = null;
      if (activeObjectUrl === objectUrl) activeObjectUrl = null;
      URL.revokeObjectURL(objectUrl);
    };
    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (error) reject(error);
      else resolve();
    };
    const onAbort = () => finish(new DOMException("Speech playback was cancelled", "AbortError"));

    audio.onended = () => finish();
    audio.onerror = () => finish(new Error("เล่นเสียงภาษาไทยไม่สำเร็จ"));
    controller.signal.addEventListener("abort", onAbort, { once: true });
    audio.play().catch((error: unknown) => {
      finish(error instanceof Error ? error : new Error("เล่นเสียงภาษาไทยไม่สำเร็จ"));
    });
  });
}

async function playStreamingThaiAudio(
  response: Response,
  controller: AbortController,
): Promise<void> {
  const body = response.body;
  if (!body) throw new Error("ไม่ได้รับข้อมูลเสียงภาษาไทย");

  const reader = body.getReader();
  const mediaSource = new MediaSource();
  const audio = new Audio();
  const objectUrl = URL.createObjectURL(mediaSource);
  activeAudio = audio;
  activeMediaSource = mediaSource;
  activeObjectUrl = objectUrl;
  audio.preload = "auto";

  await new Promise<void>((resolve, reject) => {
    let settled = false;
    let sourceBuffer: SourceBuffer | null = null;
    let playbackStarted = false;

    const cleanup = () => {
      audio.onended = null;
      audio.onerror = null;
      mediaSource.removeEventListener("sourceopen", onSourceOpen);
      controller.signal.removeEventListener("abort", onAbort);
      void reader.cancel();
      if (activeController === controller) activeController = null;
      if (activeAudio === audio) activeAudio = null;
      if (activeMediaSource === mediaSource) activeMediaSource = null;
      if (activeObjectUrl === objectUrl) activeObjectUrl = null;
      URL.revokeObjectURL(objectUrl);
    };
    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (error) reject(error);
      else resolve();
    };
    const onAbort = () =>
      finish(new DOMException("Speech playback was cancelled", "AbortError"));
    const onSourceOpen = () => {
      try {
        sourceBuffer = mediaSource.addSourceBuffer("audio/mpeg");
        sourceBuffer.mode = "sequence";
        void appendStream();
      } catch (error) {
        finish(error instanceof Error ? error : new Error("เล่นเสียงภาษาไทยไม่สำเร็จ"));
      }
    };
    const waitForUpdate = () =>
      new Promise<void>((updateResolve, updateReject) => {
        if (!sourceBuffer?.updating) {
          updateResolve();
          return;
        }
        const onUpdateEnd = () => {
          sourceBuffer?.removeEventListener("updateend", onUpdateEnd);
          sourceBuffer?.removeEventListener("error", onUpdateError);
          updateResolve();
        };
        const onUpdateError = () => {
          sourceBuffer?.removeEventListener("updateend", onUpdateEnd);
          sourceBuffer?.removeEventListener("error", onUpdateError);
          updateReject(new Error("ประมวลผลเสียงภาษาไทยไม่สำเร็จ"));
        };
        sourceBuffer.addEventListener("updateend", onUpdateEnd, { once: true });
        sourceBuffer.addEventListener("error", onUpdateError, { once: true });
      });
    const appendStream = async () => {
      try {
        while (!controller.signal.aborted) {
          const { done, value } = await reader.read();
          if (done) break;
          if (!value.byteLength || !sourceBuffer) continue;

          await waitForUpdate();
          sourceBuffer.appendBuffer(value);
          await waitForUpdate();

          if (!playbackStarted) {
            playbackStarted = true;
            void audio.play().catch((error: unknown) => {
              finish(error instanceof Error ? error : new Error("เล่นเสียงภาษาไทยไม่สำเร็จ"));
            });
          }
        }

        if (controller.signal.aborted) return;
        if (!playbackStarted) throw new Error("บริการไม่ส่งข้อมูลเสียงภาษาไทย");
        await waitForUpdate();
        if (mediaSource.readyState === "open") mediaSource.endOfStream();
      } catch (error) {
        if (!controller.signal.aborted) {
          finish(error instanceof Error ? error : new Error("เล่นเสียงภาษาไทยไม่สำเร็จ"));
        }
      }
    };

    audio.onended = () => finish();
    audio.onerror = () => finish(new Error("เล่นเสียงภาษาไทยไม่สำเร็จ"));
    controller.signal.addEventListener("abort", onAbort, { once: true });
    mediaSource.addEventListener("sourceopen", onSourceOpen, { once: true });
    audio.src = objectUrl;

    if (mediaSource.readyState === "open") onSourceOpen();
  });
}

"use client";

import { useEffect } from "react";

export default function HoverSound() {
  useEffect(() => {
    // ไม่เล่นเสียงในโหมด Lite (เครื่องเก่า) และบนจอสัมผัสที่ไม่มี hover จริง — ไม่ต้องสร้าง AudioContext เลย
    if (
      document.documentElement.classList.contains("lite") ||
      !window.matchMedia("(hover: hover)").matches
    ) {
      return;
    }

    let audioContext: AudioContext | null = null;
    let audioUnsupported = false;
    let lastPlayedAt = 0;

    function unlockAudio() {
      if (audioUnsupported) return;

      if (!audioContext) {
        if (!window.AudioContext) {
          audioUnsupported = true;
          console.warn("Hover sound is unavailable because Web Audio is not supported.");
          return;
        }

        try {
          audioContext = new window.AudioContext({ latencyHint: "interactive" });
        } catch (error) {
          console.warn("Could not initialize hover sound.", error);
          return;
        }
      }

      if (audioContext.state !== "running") {
        void audioContext.resume().catch((error: unknown) => {
          console.warn("Could not enable hover sound.", error);
        });
      }
    }

    function playHoverSound(event: PointerEvent) {
      if (event.pointerType === "touch") return;
      if (!(event.target instanceof Element)) return;

      const icon = event.target.closest(
        'svg, img, [data-hover-sound-icon], [aria-hidden="true"]',
      );
      const control = icon?.closest(
        'a[href], button:not(:disabled), [role="button"], [role="link"]',
      );
      if (!icon || !control) return;

      const previousIcon =
        event.relatedTarget instanceof Element
          ? event.relatedTarget.closest(
              'svg, img, [data-hover-sound-icon], [aria-hidden="true"]',
            )
          : null;
      if (previousIcon === icon) return;

      const now = performance.now();
      if (now - lastPlayedAt < 70) return;
      lastPlayedAt = now;

      if (!audioContext || audioContext.state !== "running") return;

      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();
      const startAt = audioContext.currentTime;

      oscillator.type = "triangle";
      oscillator.frequency.setValueAtTime(1200, startAt);
      oscillator.frequency.exponentialRampToValueAtTime(760, startAt + 0.04);
      gain.gain.setValueAtTime(0.065, startAt);
      gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.045);
      oscillator.connect(gain);
      gain.connect(audioContext.destination);
      oscillator.start(startAt);
      oscillator.stop(startAt + 0.05);
    }

    document.addEventListener("pointerdown", unlockAudio, true);
    document.addEventListener("keydown", unlockAudio, true);
    document.addEventListener("pointerover", playHoverSound);

    return () => {
      document.removeEventListener("pointerdown", unlockAudio, true);
      document.removeEventListener("keydown", unlockAudio, true);
      document.removeEventListener("pointerover", playHoverSound);
      if (audioContext) void audioContext.close();
    };
  }, []);

  return null;
}

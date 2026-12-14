"use client";
import { useEffect } from "react";
import { reducedMotion } from "@/lib/motion";

// Chillin Hard, 80 BPM. The attack in our edit is 35ms after the loop point.
// Follow decoded media time so stalled buffers, seeks and loops cannot accumulate drift.
export function BeatClock() {
  useEffect(() => {
    const media = document.querySelector<HTMLAudioElement>("#portfolio-soundtrack");
    if (!media) return;
    let frame = 0, last = -1, offset = 0;
    const waves = [...document.querySelectorAll<HTMLElement>(".waveform i")];
    const stop = () => { cancelAnimationFrame(frame); waves.forEach(bar => bar.getAnimations().forEach(a => a.cancel())); };
    const sample = () => {
      if (media.paused || document.hidden) return;
      const beat = Math.floor((media.currentTime - .035) / .75);
      if (beat < 1 && last > 56) offset += 60;
      if (beat >= 0 && beat !== last && !reducedMotion()) {
        window.dispatchEvent(new CustomEvent("portfolio:beat", { detail: beat + offset }));
        waves.forEach((bar, i) => {
          const peak = .70 + .13 * ((i + beat) % 5);
          bar.animate([{ transform: "scaleY(.25)" }, { transform: "scaleY(" + peak + ")", offset: .09 }, { transform: "scaleY(.43)", offset: .5 }, { transform: "scaleY(.25)" }], { duration: 715, delay: (i % 5) * 7, easing: "ease-out" });
        });
      }
      last = beat;
      frame = requestAnimationFrame(sample);
    };
    const start = () => { stop(); sample(); };
    media.addEventListener("playing", start); media.addEventListener("pause", stop);
    document.addEventListener("visibilitychange", start);
    start();
    return () => { stop(); media.removeEventListener("playing", start); media.removeEventListener("pause", stop); document.removeEventListener("visibilitychange", start); };
  }, []);
  return null;
}

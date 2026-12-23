"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CodeWorld } from "./code-world";
import { gsap } from "gsap";
import { ROLE_LINE, scenes, site } from "@/lib/config";
import { decode, reducedMotion } from "@/lib/motion";
import { CodeLine } from "./code-line";

export function Poster() {
  const [scene, setScene] = useState(0);
  const plane = useRef<HTMLDivElement>(null);
  useEffect(() => { window.dispatchEvent(new CustomEvent("portfolio:scene", { detail: scene })); }, [scene]);
  useEffect(() => {
    const lines = [...plane.current!.querySelectorAll<HTMLElement>(".headline-line")];
    const cleanup: (() => void)[] = [];
    const enter = () => {
      if (reducedMotion()) return;
      const start = () => lines.forEach((el, i) => {
          const text = el.textContent ?? "";
          const tween = gsap.fromTo(el, { y: 20, opacity: 0 }, { delay: .105 * i, y: 0, opacity: 1, duration: .42, ease: "expo.out", clearProps: "transform,opacity", onStart: () => { cleanup.push(decode(el, text, 380)); } });
          cleanup.push(() => tween.kill());
        });
      if (window.location.pathname === "/") {
        const timer = setTimeout(start, 280);
        cleanup.push(() => clearTimeout(timer));
      } else start();
    };
    const advance = () => { if (!document.hidden && !reducedMotion() && !document.querySelector(".experience[data-idle=true]")) setScene(n => (n + 1) % scenes.length); };
    const beat = (event: Event) => { const n = (event as CustomEvent<number>).detail; if (n > 0 && n % 8 === 0) advance(); };
    const timer = setInterval(() => { if (document.querySelector<HTMLAudioElement>("#portfolio-soundtrack")?.paused && !document.querySelector(".round4-boot")) advance(); }, 4500);
    window.addEventListener("portfolio:enter", enter); window.addEventListener("portfolio:beat", beat);
    // Only the gate's activation event plays the staged reveal. A Poster
    // remount on client-side navigation must not replay the opening.
    return () => { clearInterval(timer); cleanup.forEach(cancel => cancel()); window.removeEventListener("portfolio:enter", enter); window.removeEventListener("portfolio:beat", beat); };
  }, []);
  const sceneText = useRef<HTMLSpanElement>(null);
  useEffect(() => { if (sceneText.current) return decode(sceneText.current, scenes[scene], 220); }, [scene]);
  const hold = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const button = hold.current; if (!button) return;
    const surface = button.closest<HTMLElement>(".experience")!;
    let active = -1, x = 0, y = 0, held = false, swallow = false;
    let timer: ReturnType<typeof setTimeout>;
    const breathe = (detail: number) => window.dispatchEvent(new CustomEvent("portfolio:breathe", { detail }));
    const release = () => {
      clearTimeout(timer);
      if (active === -1) return;
      swallow = held; held = false; active = -1;
      button.dataset.holding = "false";
      breathe(0);
    };
    const start = (event: PointerEvent) => {
      swallow = false;
      if (!event.isPrimary || event.button !== 0 || surface.dataset.booting === "true" || surface.dataset.idle === "true" || document.querySelector("dialog[open]")) return;
      x = event.clientX; y = event.clientY; active = event.pointerId;
      const begin = () => { held = true; button.dataset.holding = "true"; breathe(1); };
      if (button.contains(event.target as Node)) begin();
      else timer = setTimeout(begin, 170);
    };
    const move = (event: PointerEvent) => {
      if (event.pointerId !== active) return;
      const distance = Math.hypot(event.clientX - x, event.clientY - y);
      if (!held && distance > 9 && event.pointerType !== "touch") {
        clearTimeout(timer); held = true; button.dataset.holding = "true";
      }
      if (held) breathe(1 + Math.min(1, distance / 160));
    };
    const end = (event: PointerEvent) => { if (event.pointerId === active) release(); };
    const click = (event: MouseEvent) => {
      if (swallow && event.detail > 0) { event.preventDefault(); event.stopImmediatePropagation(); }
      swallow = false;
    };
    const cancelNative = (event: Event) => { if (active !== -1) event.preventDefault(); };
    const controller = new AbortController(), options = { capture:true, signal:controller.signal };
    window.addEventListener("pointerdown", start, options);
    window.addEventListener("pointermove", move, options);
    window.addEventListener("pointerup", end, options);
    window.addEventListener("pointercancel", end, options);
    window.addEventListener("blur", release, options);
    document.addEventListener("visibilitychange", release, options);
    window.addEventListener("click", click, options);
    window.addEventListener("contextmenu", cancelNative, options);
    window.addEventListener("dragstart", cancelNative, options);
    return () => { release(); controller.abort(); };
  }, []);
  return <section className="poster" aria-labelledby="home-headline">
    <CodeWorld scene={scene} />
    <div className="identity"><span className="mono name-label">{site.name}</span><span className="mono identity-sub">{ROLE_LINE}</span></div>
    <div className="scene-label mono" data-scene={scene}><span ref={sceneText}>{scenes[scene]}</span></div>
    <div className="headline-perspective"><div ref={plane} className="headline-plane"><h1 id="home-headline" className="poster-headline" aria-label="DESIGN THAT SELLS, NOT JUST SHINES."><span className="headline-line" aria-hidden="true">DESIGN THAT</span><span className="headline-line" aria-hidden="true">SELLS, NOT</span><span className="headline-line" aria-hidden="true">JUST SHINES.</span></h1></div></div>
    <div className="home-code"><CodeLine key={scene} code={['idea > tool;', 'craft > template;', 'sales > vanity;'][scene]} /></div>
    <button ref={hold} className="breathe-control mono" data-cursor="HOLD" onKeyDown={e => { if (e.key === " " || e.key === "Enter") window.dispatchEvent(new CustomEvent("portfolio:breathe", { detail: 1 })); }} onKeyUp={() => window.dispatchEvent(new CustomEvent("portfolio:breathe", { detail: 0 }))} onBlur={() => window.dispatchEvent(new CustomEvent("portfolio:breathe", { detail: 0 }))}><span className="breathe-ring" aria-hidden="true" />HOLD ANYWHERE TO BREATHE</button>
    <div className="intro"><span className="mono intro-label">AI CREATION / UI/UX / FILM</span><p>AI creator, UI/UX designer and video editor from Cairo. I build interfaces, brands and films that move people to act.</p></div>
    <Link className="view-index" href="/work" aria-label="Explore all seven projects"><span>VIEW WORK</span><span aria-hidden="true">↗</span></Link>
  </section>;
}

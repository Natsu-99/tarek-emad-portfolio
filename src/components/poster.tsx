"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CodeWorld } from "./code-world";
import { gsap } from "gsap";
import { ROLE_LINE, scenes, site } from "@/lib/config";
import { decode, reducedMotion } from "@/lib/motion";
import { CodeLine } from "./code-line";

const frames = [
  ["virex", "VIREX", "Fashion & film", "09-virex-tshirt-flatlay.jpg"],
  ["purrfy", "PURRFY", "Brand identity", "06-purrfy-brand-identity.jpg"],
  ["ink-posters", "INK & POSTERS", "Illustration", "05-illustration-portrait-red.jpg"],
];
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
          const tween = gsap.fromTo(el, { y: 20, opacity: 0 }, { delay: .117 * i, y: 0, opacity: 1, duration: .42, ease: "expo.out", clearProps: "transform,opacity", onStart: () => { cleanup.push(decode(el, text, 380)); } });
          cleanup.push(() => tween.kill());
        });
      if (window.location.pathname === "/") {
        const timer = setTimeout(start, 120);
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
    let down = false, origin = 0;
    const release = () => { down = false; button.dataset.holding = "false"; window.dispatchEvent(new CustomEvent("portfolio:breathe", { detail: 0 })); };
    const start = (event: PointerEvent) => { if (!event.isPrimary || event.button !== 0) return; event.preventDefault(); origin = event.clientX; down = true; button.setPointerCapture(event.pointerId); button.dataset.holding = "true"; window.dispatchEvent(new CustomEvent("portfolio:breathe", { detail: 1 })); };
    const move = (event: PointerEvent) => { if (down) window.dispatchEvent(new CustomEvent("portfolio:breathe", { detail: 1 + Math.min(1, Math.abs(event.clientX - origin) / 150) })); };
    button.addEventListener("lostpointercapture", release); window.addEventListener("blur", release); button.addEventListener("pointerdown", start); button.addEventListener("pointermove", move); button.addEventListener("pointerup", release); button.addEventListener("pointercancel", release);
    return () => { release(); button.removeEventListener("lostpointercapture", release); window.removeEventListener("blur", release); button.removeEventListener("pointerdown", start); button.removeEventListener("pointermove", move); button.removeEventListener("pointerup", release); button.removeEventListener("pointercancel", release); };
  }, []);
  return <section className="poster" aria-labelledby="home-headline">
    <CodeWorld scene={scene} />
    <div className="identity"><span className="mono name-label">{site.name}</span><span className="mono identity-sub">{ROLE_LINE}</span></div>
    <div className="scene-label mono" data-scene={scene}><span ref={sceneText}>{scenes[scene]}</span></div>
    <div className="headline-perspective"><div ref={plane} className="headline-plane"><h1 id="home-headline" className="poster-headline" aria-label="DESIGN THAT SELLS, NOT JUST SHINES."><span className="headline-line" aria-hidden="true">DESIGN THAT</span><span className="headline-line" aria-hidden="true">SELLS, NOT</span><span className="headline-line" aria-hidden="true">JUST SHINES.</span></h1></div></div>
    <div className="home-code"><CodeLine key={scene} code={['idea > tool;', 'craft > template;', 'sales > vanity;'][scene]} /></div>
    <button ref={hold} className="breathe-control mono" data-cursor="HOLD" onKeyDown={e => { if (e.key === " " || e.key === "Enter") window.dispatchEvent(new CustomEvent("portfolio:breathe", { detail: 1 })); }} onKeyUp={() => window.dispatchEvent(new CustomEvent("portfolio:breathe", { detail: 0 }))} onBlur={() => window.dispatchEvent(new CustomEvent("portfolio:breathe", { detail: 0 }))}><span className="breathe-ring" aria-hidden="true" />HOLD + DRAG TO BREATHE</button>
    <div className="intro"><span className="mono intro-label">AI CREATION / UI/UX / FILM</span><p>AI creator, UI/UX designer and video editor from Cairo. I build interfaces, brands and films that move people to act.</p></div>
    <div className="home-strip">
      <Link className="view-index" href="/work" aria-label="Explore all seven projects"><span>VIEW WORK</span><span aria-hidden="true">↗</span></Link>
      {frames.map(([slug, title, type, src], index) => <Link href={"/work/" + slug} className="home-frame" key={slug}>
        <div><Image src={"/portfolio/"+src} unoptimized fill loading="eager" alt="" /></div>
        <span><small className="mono">0{index===2 ? 6 : index+1} / {type}</small>{title}</span><span aria-hidden="true">↗</span>
      </Link>)}
    </div>
  </section>;
}

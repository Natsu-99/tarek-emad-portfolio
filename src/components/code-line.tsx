"use client";
import { useEffect, useRef } from "react";
import { reducedMotion } from "@/lib/motion";

/** A quiet, real text reveal. The caret moves; the accessible sentence stays whole. */
export function CodeLine({ code, className = "" }: { code: string; className?: string }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const target = el.current!;
    if (reducedMotion()) return;
    let frame = 0;
    const reveal = () => {
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / 470);
        target.style.setProperty("--typed", `${Math.round((1 - Math.pow(1 - t, 2)) * 100)}%`);
        if (t < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { reveal(); observer.disconnect(); } }, { threshold: .3 });
    observer.observe(target);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); };
  }, [code]);
  const pieces = code.split(/("[^"]*"|'[^']*'|\b(?:const|let|return|await|true|false)\b|[{}()\[\];=>])/g);
  return <span className={"code-line mono " + className}><span className="sr-only">{code}</span><span ref={el} className="code-line-text" aria-hidden="true">{pieces.map((piece, i) => <span key={i} className={/^["']/.test(piece) ? "code-string" : /^(const|let|return|await|true|false)$/.test(piece) ? "code-keyword" : /^[{}()\[\];=>]$/.test(piece) ? "code-punctuation" : undefined}>{piece}</span>)}<b className="code-caret">_</b></span></span>;
}

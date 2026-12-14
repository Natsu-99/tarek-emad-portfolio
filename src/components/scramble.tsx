"use client";
import { useEffect, useRef } from "react";
import { decode } from "@/lib/motion";

export function Scramble({ text, className = "", periodic = false, delay = 0 }: { text: string; className?: string; periodic?: boolean; delay?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    let cancel = () => {};
    const run = () => { cancel(); if (ref.current) cancel = decode(ref.current, text); };
    const timer = window.setTimeout(run, delay);
    const interval = periodic ? window.setInterval(run, 7000 + delay) : undefined;
    return () => { clearTimeout(timer); clearInterval(interval); cancel(); };
  }, [text, periodic, delay]);
  return <span className={className}><span ref={ref}>{text}</span></span>;
}

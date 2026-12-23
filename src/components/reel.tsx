"use client";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import styles from "./reel.module.css";

type Segment = { node: HTMLElement; start: number; rise: number };
const clamp = (n: number, max: number) => Math.min(max, Math.max(0, n));

// Native vertical travel gives the camera a continuous distance, including
// momentum, page keys and history. Tall content gets its full reading height.
export function Reel({ kind, children }: { kind: string; children: ReactNode }) {
  const plate = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const world = plate.current!, scroll = world.parentElement!;
    const runway = scroll.querySelector<HTMLElement>("[data-runway]")!;
    const view = runway.firstElementChild as HTMLElement;
    const track = view.firstElementChild as HTMLElement;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const nodes = [...track.querySelectorAll<HTMLElement>(kind === "about" ? "[data-practice-essay] > section" : ":scope > section,:scope > footer")];
    const items = [...track.querySelectorAll<HTMLElement>("[data-reel]")];
    let segments: Segment[] = [], frame = 0, px = 0, py = 0, width = 0, endX = 0;
    const active = new Set<HTMLElement>();
    const clear = (el: HTMLElement) => {
      el.style.removeProperty("translate"); el.style.removeProperty("scale"); el.style.removeProperty("opacity");
      if (el.dataset.reel === "image" && el.firstElementChild instanceof HTMLImageElement) el.firstElementChild.style.removeProperty("translate");
    };
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const el = entry.target as HTMLElement;
        if (entry.isIntersecting) active.add(el);
        else { active.delete(el); clear(el); }
      }
      request();
    }, { root: view, rootMargin: "0px 20%" });
    function render() {
      frame = 0;
      if (motion.matches || document.hidden || !width) return;
      const y = scroll.scrollTop, progress = y / Math.max(1, scroll.scrollHeight - scroll.clientHeight);
      let x = y;
      for (const part of segments) {
        const rise = clamp(y - part.start, part.rise);
        x -= rise;
        if (part.rise) part.node.style.transform = "translate3d(0," + -rise + "px,0)";
      }
      x = clamp(x, endX);
      track.style.transform = "translate3d(" + -x + "px,0,0)";
      world.style.transform = "translate3d(" + (px-120*progress) + "px," + (py-40*progress) + "px,0) rotate(" + progress*72 + "deg)";
      // Read once per visible element before writing styles. The camera is the
      // only large moving layer; no frame timer is running between gestures.
      const left = view.getBoundingClientRect().left;
      const positions = [...active].map(node => {
        const r = node.getBoundingClientRect();
        const mid = (r.left + r.width / 2 - left - (parseFloat(node.style.translate) || 0)) / width;
        const edge = clamp((Math.abs(mid - .5) - .21) / .46, 1);
        return { node, t: Math.sign(mid - .5) * edge * edge };
      });
      for (const {node,t} of positions) {
        const image = node.dataset.reel === "image", title = node.dataset.reel === "title", line = node.dataset.reel === "line";
        const shift = t * Math.min(width*.09, title ? 96 : image ? 36 : line ? 60 : 20);
        node.style.translate = shift.toFixed(1) + "px " + (t*(image ? 32 : title ? -22 : 10)).toFixed(1) + "px";
        node.style.opacity = String(1-Math.abs(t)*(title || image ? .62 : .25));
        if (image && node.firstElementChild instanceof HTMLImageElement) node.firstElementChild.style.translate = -t*24 + "px 0";
        if (line || title || image) node.style.scale = [1-Math.abs(t)*(line ? .34 : .08),1+Math.abs(t)*(title ? .22 : 0)].join(" ");
      }
    }
    function request() { if (!frame && !motion.matches && !document.hidden) frame = requestAnimationFrame(render); }
    function measure() {
      if (motion.matches) return;
      runway.style.setProperty("--window-height", scroll.clientHeight + "px");
      const h = view.clientHeight;
      width = view.clientWidth;
      if (!width || !h) return;
      const origin = track.offsetLeft;
      let ascent = 0;
      endX = Math.max(0, track.scrollWidth-width);
      segments = nodes.map(node => {
        const left = Math.min(endX, node.offsetLeft - origin);
        const rise = Math.max(0, node.offsetHeight - h);
        const start = left + ascent;
        ascent += rise;
        node.dataset.cameraStart = String(start);
        if (!rise) node.style.removeProperty("transform");
        return {node, start, rise};
      });
      runway.style.height = (scroll.clientHeight + endX + ascent) + "px";
      scroll.dispatchEvent(new Event("camera:measure"));
      request();
    }
    const resize = new ResizeObserver(measure);
    const update = () => {
      observer.disconnect(); resize.disconnect(); active.clear();
      runway.toggleAttribute("data-travel", !motion.matches);
      if (motion.matches) {
        items.forEach(clear);
        for (const node of nodes) { node.style.removeProperty("transform"); delete node.dataset.cameraStart; }
        track.style.removeProperty("transform"); world.style.removeProperty("transform");
        runway.style.removeProperty("height");
        scroll.dispatchEvent(new Event("camera:measure"));
        return;
      }
      measure();
      for (const el of [scroll, view, track, ...nodes]) resize.observe(el);
      items.forEach(node => observer.observe(node));
    };
    const pointer = (e:PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      px = (e.clientX/innerWidth-.5)*48; py = (e.clientY/innerHeight-.5)*32; request();
    };
    const reveal = (event: FocusEvent) => {
      const el = event.target as HTMLElement;
      if (motion.matches || el.closest("dialog") || el.id === "case-title") return;
      const part = segments.find(segment => segment.node.contains(el));
      if (!part) return;
      const r = el.getBoundingClientRect(), box = view.getBoundingClientRect();
      if (r.left >= box.left-1 && r.right <= box.right+1 && r.top >= box.top-1 && r.bottom <= box.bottom+1) return;
      const parent = part.node.getBoundingClientRect();
      const offset = clamp(r.left-parent.left+(r.width-width)/2, Math.max(0, part.node.offsetWidth-width));
      scroll.scrollTop = part.start + offset + clamp(r.top-parent.top-(box.height-r.height)/2,part.rise);
    };
    update();
    scroll.addEventListener("scroll",request,{passive:true}); scroll.addEventListener("pointermove",pointer,{passive:true});
    track.addEventListener("focusin",reveal);
    document.addEventListener("visibilitychange",request); motion.addEventListener("change",update);
    return () => {
      cancelAnimationFrame(frame); observer.disconnect(); resize.disconnect();
      track.removeEventListener("focusin",reveal);
      scroll.removeEventListener("scroll",request); scroll.removeEventListener("pointermove",pointer);
      document.removeEventListener("visibilitychange",request); motion.removeEventListener("change",update);
    };
  }, [kind]);
  return <>
    <div aria-hidden="true" className={styles.world} ref={plate} data-world={kind}>
      <div>{Array.from({length:9},(_,i)=><i key={i} style={{inset:(i*2.3)+'%',rotate:(i*6)+'deg'}} />)}</div>
    </div>
    <div data-runway className={styles.runway}><div data-camera-window><div data-camera-track>{children}</div></div></div>
  </>;
}

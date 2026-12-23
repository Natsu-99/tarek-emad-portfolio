"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState } from "react";
import type { Project } from "@/lib/projects";
import styles from "./case-study.module.css";

export function GalleryViewer({ project, thumbs }: { project: Project; thumbs: Record<string, string> }) {
  const items = project.gallery;
  const grid = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const viewer = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const [zoom, setZoom] = useState(false);
  const [frames, setFrames] = useState<Record<string, string>>({});
  const item = index === null ? null : items[index];
  useLayoutEffect(() => {
    const el = viewer.current;
    if (el && zoom) el.scrollTo((el.scrollWidth - el.clientWidth) / 2, (el.scrollHeight - el.clientHeight) / 2);
  }, [zoom]);
  const step = (by: number) => {
    setZoom(false);
    setIndex(old => old === null ? null : (old + items.length + by) % items.length);
  };
  return <>
    <div ref={grid} className={styles.galleryGrid}>
      {items.map((entry, i) => <figure data-reel="image" data-gallery-reveal data-crop={entry.crop} key={i}
        className={[styles.galleryItem, i === 0 && styles.panoramic, entry.crop && styles[entry.crop]].filter(Boolean).join(" ")}>
        <button type="button" className={styles.galleryViewport} data-cursor="ZOOM" aria-label={"View " + (i+1) + ": " + entry.alt}
          onClick={() => {
            const loaded: Record<string, string> = {};
            grid.current?.querySelectorAll("img").forEach((img, n) => {
              if (img.naturalWidth && img.currentSrc) loaded[items[n].src] = img.currentSrc;
            });
            setFrames(loaded); setIndex(i); dialog.current?.showModal();
          }}>
          <Image src={entry.src} alt={entry.alt} fill sizes={i === 0 || entry.crop === "muralDetail" ? "(max-width: 767px) 100vw, 85vw" : "(max-width: 767px) 100vw, 42vw"}
            className={styles.galleryImage} style={{ objectPosition: entry.position, backgroundImage: "url(" + thumbs[entry.src] + ")" }} />
          <span className={styles.expand} aria-hidden="true">↗</span>
        </button>
        <figcaption className={styles.caption}><span>{String(i + 1).padStart(2, "0")}</span>{entry.caption ?? entry.alt}{entry.crop ? " / DETAIL CROP" : ""}</figcaption>
      </figure>)}
    </div>
    <dialog ref={dialog} className={styles.lightbox} aria-label={project.title + " gallery"} onClose={() => { setZoom(false); setIndex(null); }}
      onKeyDown={e => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault(); e.stopPropagation(); step(e.key === "ArrowRight" ? 1 : -1);
      }}>
      <div className={styles.tools}>
        <span aria-live="polite">{project.title} / {(index ?? 0)+1} OF {items.length}</span>
        <button onClick={() => dialog.current?.close()}>CLOSE ×</button>
      </div>
      {item && <div ref={viewer} key={index} className={styles.viewer} data-zoom={zoom}
        onTouchStart={e => { const t = e.touches[0]; start.current = !zoom && e.touches.length === 1 ? { x:t.clientX, y:t.clientY } : null; }}
        onTouchEnd={e => {
          const origin = start.current; start.current = null;
          if (!origin) return;
          const dx = e.changedTouches[0].clientX - origin.x, dy = e.changedTouches[0].clientY - origin.y;
          if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) step(dx < 0 ? 1 : -1);
        }}>
        <button onClick={() => setZoom(!zoom)} aria-label={zoom ? "Fit image" : "Enlarge image"}>
          <Image src={item.src} alt={item.alt} fill unoptimized loading="eager" style={{ backgroundImage: "url(" + (frames[item.src] || thumbs[item.src]) + ")" }} />
        </button>
      </div>}
      <div className={styles.tools}>
        <button onClick={() => step(-1)}>← PREV</button>
        <button aria-pressed={zoom} onClick={() => setZoom(!zoom)}>{zoom ? "FIT" : "ZOOM +"}</button>
        <button onClick={() => step(1)}>NEXT →</button>
      </div>
    </dialog>
  </>;
}

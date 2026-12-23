"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "gsap";
import { projects as projectArchive } from "@/lib/projects";
import { visitSlot, readPosition, remember } from "@/lib/reading-position";
import { reducedMotion } from "@/lib/motion";
import styles from "./work-cylinder.module.css";

// AI CREATION remains available as its own case study from About and VIREX.
// The cylinder follows the owner's seven-project sequence exactly.
const projects = projectArchive.filter(project => project.slug !== "ai-creation");
const count = projects.length;
const wrap = (value: number) => ((value % count) + count) % count;
const nearest = (index: number, phase: number) => phase + wrap(index - phase + count / 2) - count / 2;
function titleStyle(title: string): CSSProperties {
  const stretch = Math.min(2.45, Math.max(1.25, 3.25 - title.length * .15));
  return { "--title-stretch": stretch, "--title-stretch-mobile": 1 + (stretch - 1) * .55 } as CSSProperties;
}
const touchQuery = "(hover: none), (pointer: coarse)";
function subscribeTouch(change: () => void) {
  const media = window.matchMedia(touchQuery);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}
const getTouchSnapshot = () => window.matchMedia(touchQuery).matches;
const getServerTouchSnapshot = () => false;

/** The layout owns this drum, so opening a study never resets its position. */
export function WorkCylinder({ thumbnails }: { thumbnails: Record<string, string> }) {
  const pathname = usePathname();
  const router = useRouter();
  const caseOpen = pathname !== "/work";
  const root = useRef<HTMLElement>(null);
  const drum = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const wrapItem = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const categoryChip = useRef<HTMLDivElement>(null);
  const phase = useRef({ value: 0 });
  const latestTarget = useRef(0);
  const dimensions = useRef({ width: 1920, height: 1080 });
  const touch = useRef({ active: false, moved: false, start: 0, startPhase: 0, startedAt: 0, pointerId: -1, suppressUntil: 0 });
  const center = useRef(0);
  const pointer = useRef({ x: 0, y: 0, inside: false });
  // A title scrolling underneath a parked pointer is not a new hover.
  const parked = useRef<{x: number; y: number} | null>(null);
  const wasCaseOpen = useRef(caseOpen);
  const selectedRef = useRef<number | null>(null);
  const previewPositionIndex = useRef<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [grid, setGrid] = useState(false);
  const [decodedCovers, setDecodedCovers] = useState<Set<string>>(() => new Set());
  const [centerIndex, setCenterIndex] = useState(0);
  const isTouch = useSyncExternalStore(subscribeTouch, getTouchSnapshot, getServerTouchSnapshot);
  const selectedProject = selected === null ? null : projects[selected];
  const previewProject = selectedProject ?? projects[centerIndex];
  const previewReady = previewProject !== null && (!previewProject.cover || decodedCovers.has(previewProject.slug));

  useLayoutEffect(() => {
    if (caseOpen || !root.current) return;
    const slot = visitSlot();
    const stage = root.current;
    const saved = readPosition(slot);
    if (saved) {
      gsap.killTweensOf(phase.current);
      phase.current.value = latestTarget.current = saved.phase ?? 0;
      const restore = () => {
        setGrid(!!saved.grid);
        const list = stage.querySelector<HTMLElement>("[data-work-grid]");
        if (list) list.scrollTop = saved.top;
      };
      restore();
    }
    const save = () => {
      const list = stage.querySelector<HTMLElement>("[data-work-grid]");
      remember(slot, { top: list?.scrollTop ?? 0, grid: !!list, phase: latestTarget.current });
    };
    window.addEventListener("pagehide", save);
    return () => { save(); window.removeEventListener("pagehide", save); };
  }, [caseOpen]);
  useLayoutEffect(() => {
    if (!grid || caseOpen) return;
    const list = root.current?.querySelector<HTMLElement>("[data-work-grid]");
    if (list) list.scrollTop = readPosition(visitSlot())?.top ?? 0;
  }, [grid, caseOpen]);

  const positionPreview = useCallback((pointerOverride?: { clientX: number; clientY: number }) => {
    if (!preview.current) return false;
    const width = dimensions.current.width;
    const height = dimensions.current.height;
    const frameWidth = preview.current.offsetWidth;
    const frameHeight = preview.current.offsetHeight;
    const stageBounds = root.current?.getBoundingClientRect();
    if (!stageBounds) return false;
    const livePointer = pointerOverride ?? (pointer.current.inside ? { clientX: pointer.current.x, clientY: pointer.current.y } : undefined);
    const pointerX = livePointer ? livePointer.clientX - stageBounds.left : width * 0.65;
    const pointerY = livePointer ? livePointer.clientY - stageBounds.top : height * 0.5;
    // Follow vertically inside the reserved margin, never across a title.
    if (width < 900) return true;
    const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
    const x = width - frameWidth - Math.max(24, width * .025);
    const y = clamp(pointerY - frameHeight * .5, 125, height - frameHeight - 148);
    const tiltX = livePointer ? clamp((pointerY / height - 0.5) * -10, -5, 5) : 0;
    const tiltY = livePointer ? clamp((pointerX / width - 0.5) * 12, -6, 6) : 0;
    const duration = reducedMotion() ? 0 : 0.075;
    if (previewPositionIndex.current !== selectedRef.current) {
      gsap.killTweensOf(preview.current);
      gsap.set(preview.current, { x, y, rotationX: tiltX, rotationY: tiltY, rotation: 1.5 + tiltY * 0.14, scale: 1 });
      previewPositionIndex.current = selectedRef.current;
    } else {
      gsap.to(preview.current, { x, y, rotationX: tiltX, rotationY: tiltY, rotation: 1.5 + tiltY * 0.14, duration, ease: "power3.out", overwrite: "auto" });
    }
    if (categoryChip.current) {
      gsap.to(categoryChip.current, { x, y: y + frameHeight + 12, duration, ease: "power3.out", overwrite: "auto" });
    }
    return true;
  }, []);

  const select = useCallback((index: number | null) => {
    if (selectedRef.current === index) return;
    selectedRef.current = index;
    setSelected(index);
    if (index === null) previewPositionIndex.current = null;
  }, []);

  const settleOn = useCallback((index: number, duration = .215) => {
    const target = Math.round(nearest(index, latestTarget.current));
    latestTarget.current = target;
    if (root.current) root.current.dataset.moving = "true";
    select(null);
    gsap.to(phase.current, { value: target, duration: reducedMotion() ? 0 : duration, ease: "power3.out", overwrite: true, onComplete: () => {
      if (latestTarget.current !== target) return;
      phase.current.value = target;
      // Use the snapped row for both labels, even after releasing over another title.
      select(wrap(target));
      parked.current = pointer.current.inside ? { ...pointer.current } : null;
    } });
  }, [select]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const resize = () => {
      const width = element.clientWidth;
      dimensions.current = { width, height: element.clientHeight };
      const available = width >= 900 ? width * .94 - 2 * (preview.current?.offsetWidth ?? 260) - 70 : width * .9;
      element.querySelectorAll<HTMLElement>("[data-cylinder-title]").forEach(title => {
        title.style.setProperty("--fit", String(available / Math.max(1, title.offsetWidth)));
      });
      positionPreview();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    document.fonts.ready.then(() => { if (element.isConnected) resize(); });
    return () => observer.disconnect();
  }, [grid, caseOpen, centerIndex, positionPreview]);

  useEffect(() => {
    if (!root.current) return;
    gsap.to(root.current, {
      opacity: caseOpen ? 0 : 1,
      scale: caseOpen && !reducedMotion() ? 0.99 : 1,
      duration: reducedMotion() ? 0 : caseOpen ? 0.2 : 0.3,
      ease: "power3.out",
      overwrite: true,
    });
    if (!caseOpen && wasCaseOpen.current) root.current.focus({ preventScroll: true });
    wasCaseOpen.current = caseOpen;
  }, [caseOpen]);

  useEffect(() => {
    if (caseOpen || grid) return;
    const element = root.current;
    if (!element) return;
    let frame = 0;
    let lastProgress = -Infinity;
    let previousPhase = NaN, previousSize = dimensions.current;
    const beginGesture = (direction: number, startedAt: number) => ({
      direction, startedAt, lastAt: startedAt, lastDelta: 0, total: 0, peak: 0, reverse: 0, triggered: false,
    });
    let gesture = beginGesture(0, -Infinity);
    const render = (now: number) => {
      const value = phase.current.value;
      if (!document.hidden && (value !== previousPhase || dimensions.current !== previousSize)) {
        previousPhase = value;
        previousSize = dimensions.current;
        const { width, height } = dimensions.current;
        const mobile = width < 900;
        const pitch = mobile ? (height - 256) / 7.8 : height * .116;
        // Keep the offset in continuous turns. Only the project lookup wraps.
        const slot = Math.round(value);
        const newCenter = wrap(slot);
        const place = (item: HTMLDivElement | null, offset: number) => {
          if (!item) return;
          const distance = offset + slot - value;
          const depth = Math.abs(distance);
          const bend = distance * distance;
          const y = (mobile ? 40 : 0) + pitch * (distance * (1 - bend * .0055) - .1);
          const x = -distance * (mobile ? 1.5 : 5);
          const z = -bend * (mobile ? 1.2 : 2);
          const scale = 1 - .054 * depth;
          item.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateX(${-distance * 5.6}deg) scale(${scale})`;
          item.style.opacity = String(Math.max(.64, 1 - depth * .12));
        };
        items.current.forEach((item, index) => place(item, wrap(index - slot + 3) - 3));
        place(wrapItem.current, 4);
        if (newCenter !== center.current) { center.current = newCenter; setCenterIndex(newCenter); }
        element.dataset.phase = value.toFixed(4);
        if (now - lastProgress > 80 || value === latestTarget.current) {
          const progress = wrap(value) / count;
          element.dataset.scrollPercent = String(Math.round(progress * 100));
          window.dispatchEvent(new CustomEvent("portfolio:work-scroll", { detail: { progress, percentage: Math.round(progress * 100), index: newCenter, total: count } }));
          lastProgress = now;
        }
      }
      if (element.dataset.moving === "true" && !touch.current.active && !gsap.isTweening(phase.current) && value === latestTarget.current) {
        element.dataset.moving = "false";
        positionPreview();
        element.dispatchEvent(new CustomEvent("work:settled", { detail: { target: value, settledAt: performance.now() } }));
      }
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || touch.current.active) return;
      event.preventDefault();
      const delta = (event.deltaY || event.deltaX) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      if (!delta) return;
      const direction = Math.sign(delta);
      const magnitude = Math.abs(delta);
      const gap = event.timeStamp - gesture.lastAt;
      const reversed = direction !== gesture.direction;
      let contribution = magnitude;
      // A single opposite packet in a fading tail must not rearm the same swipe.
      if (reversed && gesture.triggered && gap < 120) {
        gesture.reverse += magnitude;
        if (gesture.reverse < 24) return;
        contribution = gesture.reverse;
      } else gesture.reverse = 0;

      // Trackpads can start a new push before the tail stops. Require a real
      // valley followed by renewed acceleration, never just a delivery gap.
      const renewed = event.timeStamp - gesture.startedAt >= 80 && gesture.lastDelta <= gesture.peak * .45
        && magnitude >= Math.max(18, gesture.lastDelta * 2);
      const freshPush = gap >= 110 && magnitude >= Math.max(8, gesture.lastDelta * 1.45);
      const notch = gesture.startedAt === gesture.lastAt && gap >= 70 && magnitude >= 24 && magnitude === gesture.lastDelta;
      const quiet = gap >= (magnitude < gesture.lastDelta ? 550 : 250);
      if (reversed || quiet || renewed || freshPush || notch || (!gesture.triggered && gap >= 120)) {
        gesture = beginGesture(direction, event.timeStamp);
      }
      gesture.lastAt = event.timeStamp;
      gesture.lastDelta = magnitude;
      gesture.peak = Math.max(gesture.peak, magnitude);
      if (gesture.triggered) return;
      gesture.total += contribution;
      if (gesture.total < 24) return;
      gesture.triggered = true;
      // Accept the next step immediately, including when the last tween is running.
      const base = latestTarget.current;
      settleOn(wrap(base + direction));
    };
    const keydown = (event: KeyboardEvent) => {
      const active = document.activeElement;
      if (active?.closest("button,dialog") || (active !== document.body && !element.contains(active) && active?.id !== "main-content")) return;
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      if (["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(event.key)) {
        event.preventDefault();
        const direction = event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : -1;
        const base = latestTarget.current;
        settleOn(wrap(base + direction));
      } else if (event.key === "Enter") {
        event.preventDefault();
        router.push(`/work/${projects[wrap(latestTarget.current)].slug}`, { scroll: false });
      }
    };
    const visibility = () => { previousPhase = NaN; };
    element.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", keydown);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("wheel", wheel);
      window.removeEventListener("keydown", keydown);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [caseOpen, grid, positionPreview, router, settleOn]);

  useLayoutEffect(() => {
    const element = preview.current;
    if (!element) return;
    if (selected === null) {
      positionPreview();
      gsap.set(element, { opacity: 1, scale: 1 });
      return;
    }
    const hasClearPosition = positionPreview(pointer.current.inside ? {clientX: pointer.current.x, clientY: pointer.current.y} : undefined);
    if (!hasClearPosition) { gsap.set(element, { opacity: 0 }); return; }
    gsap.fromTo(element, { opacity: .82, scale: .98 }, {
      opacity: 1,
      scale: 1,
      duration: reducedMotion() ? 0 : 0.16,
      ease: "power3.out",
      overwrite: true,
    });
  }, [selected, positionPreview]);

  useEffect(() => () => { gsap.killTweensOf(phase.current); }, []);

  const movePreview = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse") {
      pointer.current = { x: event.clientX, y: event.clientY, inside: true };
      if (gsap.isTweening(phase.current)) return;
      if (parked.current && Math.hypot(event.clientX - parked.current.x, event.clientY - parked.current.y) < 10) return;
      parked.current = null;
      const link = (event.target as Element).closest("a[data-project]");
      const index = items.current.findIndex(item => link && item?.contains(link));
      select(index < 0 ? null : index);
      const hasClearPosition = positionPreview(event);
      if (hasClearPosition && preview.current) {
        gsap.to(preview.current, { autoAlpha: 1, scale: 1, duration: reducedMotion() ? 0 : 0.12, ease: "power3.out", overwrite: "auto" });
      }
    }
  };

  const finishDrag = (event: React.PointerEvent) => {
    const drag = touch.current;
    if (!drag.active || event.pointerId !== drag.pointerId) return;
    drag.active = false;
    if (!drag.moved) return;
    drag.suppressUntil = performance.now() + 400;
    const distance = event.type === "pointerup" ? drag.start - event.clientY : (phase.current.value - drag.startPhase) * 112;
    const flick = Math.abs(distance) >= 24 && event.timeStamp - drag.startedAt <= 160;
    const step = flick || Math.abs(distance) >= 56 ? Math.sign(distance) : 0;
    settleOn(wrap(drag.startPhase + step), .16);
  };

  return <section
    ref={root}
    className={styles.stage}
    data-testid="work-cylinder"
    data-mode={grid ? "grid" : "index"}
    data-round="7"
    data-closing="1"
    onDragStart={event => event.preventDefault()}
    data-case-open={caseOpen}
    data-selected={selectedProject?.slug ?? "none"}
    data-cursor="SCROLL"
    aria-label="Selected work"
    tabIndex={-1}
    aria-hidden={caseOpen}
    inert={caseOpen}
    onPointerMove={event => {
      if (grid) return;
      if (!touch.current.active) { movePreview(event); return; }
      if (event.pointerId !== touch.current.pointerId) return;
      if (event.pointerType === "mouse") pointer.current = { x: event.clientX, y: event.clientY, inside: true };
      if (!touch.current.moved && Math.abs(event.clientY - touch.current.start) >= 6) {
        touch.current.moved = true;
        touch.current.startPhase = latestTarget.current;
        root.current?.setPointerCapture(event.pointerId);
        gsap.killTweensOf(phase.current);
        if (root.current) root.current.dataset.moving = "true";
      }
      if (touch.current.moved) {
        select(null);
        const progress = Math.max(-1, Math.min(1, (touch.current.start - event.clientY) / 112));
        phase.current.value = touch.current.startPhase + progress;
      }
    }}
    onPointerDown={event => {
      if (grid || (event.target as Element).closest("button") || event.button !== 0 || !event.isPrimary) return;
      touch.current = { active: true, moved: false, start: event.clientY, startPhase: latestTarget.current, startedAt: event.timeStamp, pointerId: event.pointerId, suppressUntil: 0 };
    }}
    onPointerUp={finishDrag}
    onPointerCancel={finishDrag}
    onLostPointerCapture={event => {
      // Transferring implicit touch capture from a title bubbles a loss here.
      if (event.target === event.currentTarget) finishDrag(event);
    }}
    onPointerLeave={() => { pointer.current.inside = false; if (!isTouch && !touch.current.active) select(null); }}
  >
    <h1 className={styles.srOnly}>Selected work by TAREK EMAD</h1>
    <div className={styles.mode} role="group" aria-label="View projects">
      <button aria-pressed={!grid} onClick={() => setGrid(false)}>INDEX</button>
      <button aria-pressed={grid} onClick={() => setGrid(true)}>GRID</button>
    </div>
    {grid && <div className={styles.grid} data-work-grid>
      {projects.map((project, i) => <Link key={project.slug} href={"/work/" + project.slug} scroll={false} prefetch={false} data-cursor="OPEN">
        <div className={styles.tile}>{project.cover ? <Image unoptimized src={thumbnails[project.slug]} alt="" fill /> :
          <div className={styles.typePreview}><strong>{project.title}</strong><span>{project.status}</span><i /></div>}</div>
        <div className={styles.gridLine}><span>0{i+1} / {project.year}</span><span>↗</span></div>
        <strong>{project.title}</strong><small>{project.category}</small>
      </Link>)}
    </div>}
    <div ref={drum} inert={grid} className={styles.drum} data-has-selection={selected !== null}>
      {projects.map((project, index) => {
        return <div className={styles.item} ref={element => { items.current[index] = element; }} key={project.slug} data-selected={selected === index} data-centered={centerIndex === index} style={{ top: "50%" }}>
        <Link
          href={`/work/${project.slug}`}
          prefetch={!caseOpen && (index === centerIndex || index === selected)}
          draggable={false}
          scroll={false}
          className={styles.title}
          data-project={project.slug}
          data-cursor="OPEN"
          aria-label={`${project.title}, ${project.category}. ${isTouch ? "Tap to preview, tap again to open." : "Hover to preview, activate to open."}`}
          onFocus={event => { if (!touch.current.active && event.currentTarget.matches(":focus-visible")) settleOn(index); }}
          onBlur={event => { if (!root.current?.contains(event.relatedTarget as Node)) select(null); }}
          onClick={event => {
            if (performance.now() < touch.current.suppressUntil) { event.preventDefault(); return; }
            if (isTouch && selectedRef.current !== index) { event.preventDefault(); settleOn(index); }
          }}
        >
          <span className={styles.titleText} style={titleStyle(project.title)} data-cylinder-title={project.title}>{project.title}</span>
          <span className={styles.srOnly}>{project.category}</span>
        </Link>
      </div>;})}
      <div className={styles.item} ref={wrapItem} aria-hidden="true" data-wrapped-row="true" style={{ top: "50%" }}>
        <span className={styles.titleText} style={titleStyle(projects[wrap(centerIndex - 3)].title)} data-cylinder-title={projects[wrap(centerIndex - 3)].title}>{projects[wrap(centerIndex - 3)].title}</span>
      </div>
    </div>
    <div ref={categoryChip} className={styles.categoryChip} data-testid="work-category-chip" data-visible="true" aria-hidden="true">{previewProject.category}</div>
    <div className={styles.meta} aria-live="polite">0{projects.indexOf(previewProject)+1} / 07 · {previewProject.year}<strong>{previewProject.title}</strong></div>
    <div className={styles.preview} ref={preview} data-testid="work-preview" data-preview-project={previewProject?.slug} aria-hidden="true" data-visible="true" data-ready={previewReady}>
      {projects.filter(project => project.cover).map(project => <Image
        key={project.slug}
        src={thumbnails[project.slug]}
        alt=""
        fill
        unoptimized
        loading="eager"
        decoding="sync"
        className={styles.previewImage}
        data-active={previewProject?.slug === project.slug}
        data-contain={project.coverMode === "contain"}
        onLoad={async event => {
          const image = event.currentTarget;
          try { await image.decode(); } catch { return; }
          setDecodedCovers(current => current.has(project.slug) ? current : new Set(current).add(project.slug));
        }}
      />)}
      {previewProject && !previewProject.cover && <div className={styles.typePreview}><span>{previewProject.slug === "ui-ux-lab" ? "STUDIES IN PROGRESS" : "A WORLD IN MOTION"}</span><strong>{previewProject.title}</strong><i /></div>}
    </div>
    <div className={`${styles.controlBar} mono`} aria-hidden="true">{isTouch ? selected === null ? "TAP A TITLE TO PREVIEW" : "TAP AGAIN TO OPEN" : "SCROLL TO MOVE / HOVER TO PREVIEW / CLICK TO OPEN"}</div>
  </section>;
}

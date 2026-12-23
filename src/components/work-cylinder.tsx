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

// Wheel events have no cross-browser gesture id. Treat a burst as one
// impulse, not a distance. A second trackpad push must first lose energy,
// then accelerate over multiple samples; one coalesced tail packet is noise.
function wheelSteps(step: (direction: number) => void) {
  const start = (direction: number, at: number) => ({
    direction, at, lastAt: at, last: 0, peak: 0, total: 0, fired: false,
    valley: 0, rising: 0, reversing: 0, packets: 0,
  });
  let g = start(0, -Infinity);
  return (delta: number, at: number) => {
    if (!delta) return;
    const sign = Math.sign(delta), amount = Math.abs(delta);
    const gap = at - g.lastAt;
    let contribution = amount;
    if (sign !== g.direction) {
      // Do not mistake tiny changes of sign at the end of a swipe for a push.
      if (g.fired && gap < 125) {
        g.reversing += amount;
        if (g.reversing < 30) return;
        contribution = g.reversing;
      }
      g = start(sign, at);
    } else {
      g.reversing = 0;
      const notch = g.packets === 1 && gap >= 68 && amount >= 24 && amount === g.last;
      const quiet = gap >= 460 || (gap >= 145 && amount >= g.last && amount >= 7);
      const valley = g.last <= Math.min(18, g.peak * .22);
      if (amount > g.last && g.fired && (valley || g.rising)) {
        if (!g.rising) g.valley = g.last;
        g.rising++;
      } else g.rising = 0;
      const impulse = g.rising >= 2 && at - g.at >= 84 && amount >= Math.max(20, g.valley * 3);
      if (notch || quiet || impulse || (!g.fired && gap >= 120)) {
        if (impulse) contribution += g.last;
        g = start(sign, at);
      }
    }
    g.lastAt = at;
    g.last = amount;
    g.peak = Math.max(g.peak, amount);
    g.packets++;
    if (g.fired) return;
    g.total += contribution;
    if (g.total < 24) return;
    g.fired = true;
    step(sign);
  };
}

/** The layout owns this drum, so opening a study never resets its position. */
export function WorkCylinder({ thumbnails }: { thumbnails: Record<string, string> }) {
  const pathname = usePathname();
  const router = useRouter();
  const caseOpen = pathname !== "/work";
  const root = useRef<HTMLElement>(null);
  const gridElement = useRef<HTMLDivElement>(null);
  const restoreFocus = useRef(false);
  // Keep the view independent of the DOM. Next can hide or detach the grid
  // before React runs layout cleanup on navigation outside /work.
  const view = useRef({ grid: false, top: 0, focus: "" });
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const wrapItem = useRef<HTMLDivElement>(null);
  const preview = useRef<HTMLDivElement>(null);
  const categoryChip = useRef<HTMLDivElement>(null);
  const phase = useRef({ value: 0 });
  const invalidate = useRef<(() => void) | null>(null);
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
  const previewReady = decodedCovers.has(previewProject.slug);

  useLayoutEffect(() => {
    if (caseOpen || !root.current) return;
    const slot = visitSlot();
    const stage = root.current;
    const saved = readPosition(slot);
    const restore = () => {
      if (saved) {
        view.current = { grid: !!saved.grid, top: saved.top, focus: saved.focus ?? "" };
        gsap.killTweensOf(phase.current);
        phase.current.value = latestTarget.current = saved.phase ?? 0;
        center.current = wrap(latestTarget.current);
        setCenterIndex(center.current);
        setGrid(view.current.grid);
      }
      restoreFocus.current = Boolean(saved || wasCaseOpen.current);
    };
    restore();
    const save = () => {
      const list = gridElement.current;
      // Save a visible card even when the next click goes straight to About.
      if (view.current.grid && list && list.clientHeight && stage.isConnected) {
        view.current.top = list.scrollTop;
        const box = list.getBoundingClientRect();
        const cards = Array.from(list.querySelectorAll<HTMLAnchorElement>("a"));
        const origin = cards.find(card => card.dataset.card === view.current.focus)?.getBoundingClientRect();
        if (!origin || origin.bottom < box.top || origin.top > box.bottom) {
          view.current.focus = cards.find(card => card.getBoundingClientRect().top >= box.top - 1)?.dataset.card ?? "";
        }
      }
      remember(slot, { ...view.current, phase: latestTarget.current });
    };
    const leaving = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("a[href]")) save();
    };
    document.addEventListener("click", leaving, true);
    window.addEventListener("pagehide", save);
    window.addEventListener("popstate", save);
    return () => {
      save();
      document.removeEventListener("click", leaving, true);
      window.removeEventListener("pagehide", save);
      window.removeEventListener("popstate", save);
    };
  }, [caseOpen]);

  useLayoutEffect(() => {
    if (caseOpen || grid !== view.current.grid) return;
    const list = gridElement.current;
    const top = view.current.top;
    if (list) list.scrollTop = top;
    if (!restoreFocus.current) return;
    // Wait for the shell's route focus and the browser's history restoration.
    const frame = requestAnimationFrame(() => {
      if (list) list.scrollTop = top;
      const slug = view.current.focus;
      const origin = grid
        ? Array.from(list?.querySelectorAll<HTMLAnchorElement>("a") ?? []).find(card => card.dataset.card === slug)
        : items.current.find(row => row?.querySelector("a")?.dataset.project === slug)?.querySelector("a");
      (origin ?? root.current)?.focus({ preventScroll: true });
      restoreFocus.current = false;
    });
    return () => cancelAnimationFrame(frame);
  }, [grid, caseOpen]);

  const changeMode = (useGrid: boolean) => {
    if (useGrid === grid) return;
    view.current.grid = useGrid;
    if (!useGrid) view.current.focus = "";
    setGrid(useGrid);
  };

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
    if (width < 900 || height < 510) return true;
    const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
    const x = width - frameWidth - Math.max(48, width * .032);
    const y = clamp(pointerY - frameHeight * .5, 112, height - frameHeight - 134);
    const tiltX = livePointer ? clamp((pointerY / height - 0.5) * -10, -5, 5) : 0;
    const tiltY = livePointer ? clamp((pointerX / width - 0.5) * 12, -6, 6) : 0;
    const duration = reducedMotion() ? 0 : 0.07;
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
    gsap.to(phase.current, { value: target, duration: reducedMotion() ? 0 : duration, ease: "power3.out", overwrite: true, onUpdate: () => invalidate.current?.(), onComplete: () => {
      if (latestTarget.current !== target) return;
      invalidate.current?.();
      phase.current.value = target;
      // Use the snapped row for both labels, even after releasing over another title.
      select(wrap(target));
      parked.current = pointer.current.inside ? { ...pointer.current } : null;
    } });
  }, [select]);

  useEffect(() => {
    const element = root.current;
    if (!element || caseOpen || grid) return;
    const resize = () => {
      const width = element.clientWidth;
      dimensions.current = { width, height: element.clientHeight };
      invalidate.current?.();
      const inset = Math.max(48, width * .032) + (preview.current?.offsetWidth ?? 260) + 36;
      const available = width >= 900 && element.clientHeight >= 510 ? width - 2 * inset : width * .885;
      element.querySelectorAll<HTMLElement>("[data-cylinder-title]").forEach(title => {
        title.style.setProperty("--fit", String(available / Math.max(1, title.offsetWidth)));
      });
      positionPreview();
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    let active = true;
    document.fonts.ready.then(() => { if (active && element.isConnected) resize(); });
    return () => { active = false; observer.disconnect(); };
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
    wasCaseOpen.current = caseOpen;
  }, [caseOpen]);

  useEffect(() => {
    if (caseOpen || grid) return;
    const element = root.current;
    if (!element) return;
    let frame = 0;
    let lastProgress = -Infinity;
    let previousPhase = NaN, previousSize = dimensions.current;
    const input = wheelSteps(direction => settleOn(wrap(latestTarget.current + direction)));
    const render = (now: number) => {
      frame = 0;
      const value = phase.current.value;
      if (!document.hidden && (value !== previousPhase || dimensions.current !== previousSize)) {
        previousPhase = value;
        previousSize = dimensions.current;
        const { width, height } = dimensions.current;
        const mobile = width < 900 || height < 510;
        const compact = height < 640;
        const pitch = mobile ? Math.max(14, (height - (compact ? 246 : 288)) / 7.35) : Math.min(height * .116, (height - 150) / 7.3);
        // Keep the offset in continuous turns. Only the project lookup wraps.
        const slot = Math.round(value);
        const newCenter = wrap(slot);
        const place = (item: HTMLDivElement | null, offset: number) => {
          if (!item) return;
          const distance = offset + slot - value;
          const depth = Math.abs(distance);
          const bend = distance * distance;
          const y = (mobile ? (compact ? 38 : 23) : 0) + pitch * (distance * (1 - bend * .0055) - .1);
          const x = -distance * (mobile ? 1.5 : 5);
          const z = -bend * (mobile ? 1.2 : 2);
          const scale = 1 - .062 * depth;
          item.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateX(${-distance * 5.6}deg) scale(${scale})`;
          item.style.opacity = String(Math.max(.72, 1 - depth * .095));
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
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(render); };
    invalidate.current = schedule;
    schedule();
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || touch.current.active || !event.deltaY) return;
      event.preventDefault();
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
      input(event.deltaY * unit, event.timeStamp);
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
        view.current.focus = projects[wrap(latestTarget.current)].slug;
        router.push(`/work/${projects[wrap(latestTarget.current)].slug}`, { scroll: false });
      }
    };
    const visibility = () => { previousPhase = NaN; schedule(); };
    element.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("keydown", keydown);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      invalidate.current = null;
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
      if (root.current?.dataset.moving === "true" || gsap.isTweening(phase.current)) return;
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
    if (!drag.moved) { invalidate.current?.(); return; }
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
        invalidate.current?.();
      }
    }}
    onPointerDown={event => {
      if (grid || (event.target as Element).closest("button") || event.button !== 0 || !event.isPrimary) return;
      const origin = (event.target as Element).closest("a") ?? event.currentTarget;
      origin.setPointerCapture(event.pointerId);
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
      <button aria-pressed={!grid} onClick={() => changeMode(false)}>INDEX</button>
      <button aria-pressed={grid} onClick={() => changeMode(true)}>GRID</button>
    </div>
    {grid && <div className={styles.grid} data-work-grid ref={gridElement}
      onScroll={event => { if (!caseOpen && !restoreFocus.current) view.current.top = event.currentTarget.scrollTop; }}
    >
      {projects.map((project, i) => <Link key={project.slug} href={"/work/" + project.slug} scroll={false} prefetch={false}
        data-cursor="OPEN" data-card={project.slug}
        onFocus={() => { view.current.focus = project.slug; }}
        onPointerDown={() => { view.current.focus = project.slug; }}
      >
        <div className={styles.tile}><Image unoptimized src={thumbnails[project.slug]} alt="" fill /></div>
        <div className={styles.gridLine}><span>0{i+1} / {project.year}</span><span aria-hidden="true">↗</span></div>
        <strong>{project.title}</strong><small>{project.category}</small>
      </Link>)}
    </div>}
    <div inert={grid} className={styles.drum} data-has-selection={selected !== null}>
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
          onFocus={event => { if (!restoreFocus.current && !touch.current.active && event.currentTarget.matches(":focus-visible")) settleOn(index); }}
          onBlur={event => { if (!root.current?.contains(event.relatedTarget as Node)) select(null); }}
          onClick={event => {
            if (performance.now() < touch.current.suppressUntil) { event.preventDefault(); return; }
            if (isTouch && selectedRef.current !== index) { event.preventDefault(); settleOn(index); return; }
            view.current.focus = project.slug;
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
      {projects.map(project => <Image
        key={project.slug}
        src={thumbnails[project.slug]}
        alt=""
        fill
        unoptimized
        loading="eager"
        decoding="sync"
        className={styles.previewImage}
        data-active={previewProject?.slug === project.slug}
        data-thumb={project.slug}
        onLoad={async event => {
          const image = event.currentTarget;
          try { await image.decode(); } catch { return; }
          setDecodedCovers(current => current.has(project.slug) ? current : new Set(current).add(project.slug));
        }}
      />)}
    </div>
    <div className={`${styles.controlBar} mono`} aria-hidden="true">{isTouch ? selected === null ? "TAP A TITLE TO PREVIEW" : "TAP AGAIN TO OPEN" : "SCROLL TO MOVE / HOVER TO PREVIEW / CLICK TO OPEN"}</div>
  </section>;
}

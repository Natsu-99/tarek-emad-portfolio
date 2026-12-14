"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "gsap";
import { projects as projectArchive } from "@/lib/projects";
import { decode, reducedMotion } from "@/lib/motion";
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
export function WorkCylinder() {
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
  const touch = useRef({ active: false, moved: false, start: 0, startPhase: 0, pointerId: -1, suppressUntil: 0 });
  const center = useRef(0);
  const pointer = useRef({ x: 0, y: 0, inside: false });
  const wasCaseOpen = useRef(caseOpen);
  const selectedRef = useRef<number | null>(null);
  const previewPositionIndex = useRef<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [previewIndex, setPreviewIndex] = useState<number | null>(null);
  const [decodedCovers, setDecodedCovers] = useState<Set<string>>(() => new Set());
  const [centerIndex, setCenterIndex] = useState(0);
  const isTouch = useSyncExternalStore(subscribeTouch, getTouchSnapshot, getServerTouchSnapshot);
  const selectedProject = selected === null ? null : projects[selected];
  const previewProject = previewIndex === null ? null : projects[previewIndex];
  const previewReady = previewProject !== null && (!previewProject.cover || decodedCovers.has(previewProject.slug));

  const positionPreview = useCallback((pointerOverride?: { clientX: number; clientY: number }) => {
    if (!preview.current) return false;
    const width = dimensions.current.width;
    const height = dimensions.current.height;
    const frameWidth = preview.current.offsetWidth;
    const frameHeight = preview.current.offsetHeight;
    const stageBounds = root.current?.getBoundingClientRect();
    if (!stageBounds || selectedRef.current === null) return false;
    const livePointer = pointerOverride ?? (pointer.current.inside ? { clientX: pointer.current.x, clientY: pointer.current.y } : undefined);
    const pointerX = livePointer ? livePointer.clientX - stageBounds.left : width * 0.65;
    const pointerY = livePointer ? livePointer.clientY - stageBounds.top : height * 0.5;
    const edge = width < 1100 ? 10 : 8;
    const safeTop = height < 700 ? 86 : 96;
    const safeBottom = height - (height < 700 ? 70 : 88);
    const minX = edge;
    const maxX = width - edge - frameWidth;
    const maxY = Math.max(safeTop, safeBottom - frameHeight);
    const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
    const focusedItem = items.current[selectedRef.current ?? -1];
    const focusedTitle = focusedItem?.querySelector<HTMLElement>("[data-cylinder-title]");
    const focusedRect = focusedTitle?.getBoundingClientRect();
    const focusedBounds = focusedRect && stageBounds ? {
      left: focusedRect.left - stageBounds.left,
      right: focusedRect.right - stageBounds.left,
      top: focusedRect.top - stageBounds.top,
      bottom: focusedRect.bottom - stageBounds.top,
    } : null;
    const candidates = [
      { x: pointerX + 42, y: Math.max(pointerY + 70, (focusedBounds?.bottom ?? 0) + 12) },
      { x: pointerX - frameWidth - 22, y: Math.max(pointerY + 70, (focusedBounds?.bottom ?? 0) + 12) },
      { x: pointerX + 42, y: pointerY - frameHeight - 34 },
      { x: pointerX - frameWidth - 22, y: pointerY - frameHeight - 34 },
      { x: width - frameWidth - edge, y: pointerY - frameHeight * 0.5 },
      { x: edge, y: pointerY - frameHeight * 0.5 },
      { x: width - frameWidth - edge, y: safeTop },
      { x: edge, y: safeTop },
    ].map(point => ({ x: clamp(point.x, minX, maxX), y: clamp(point.y, safeTop, maxY) }));
    const clearOfFocusedTitle = (point: { x: number; y: number }) => !focusedBounds || !(
      point.x < focusedBounds.right + 8 && point.x + frameWidth > focusedBounds.left - 8
      && point.y < focusedBounds.bottom + 8 && point.y + frameHeight > focusedBounds.top - 8
    );
    const freePosition = candidates.find(clearOfFocusedTitle) ?? candidates[0];
    if (!freePosition) return false;
    const { x, y } = freePosition;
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
      const chipWidth = categoryChip.current.offsetWidth;
      const chipX = clamp(pointerX + 16, edge, width - edge - chipWidth);
      const chipY = clamp(pointerY - 38, safeTop, height - 24);
      gsap.to(categoryChip.current, { x: chipX, y: chipY, duration, ease: "power3.out", overwrite: "auto" });
    }
    return true;
  }, []);

  const select = useCallback((index: number | null) => {
    if (selectedRef.current === index) return;
    selectedRef.current = index;
    setSelected(index);
    if (index !== null) {
      setPreviewIndex(index);
    }
    else previewPositionIndex.current = null;
  }, []);

  const settleOn = useCallback((index: number, showPreview = true, duration = .32) => {
    const target = nearest(index, gsap.isTweening(phase.current) ? latestTarget.current : phase.current.value);
    latestTarget.current = target;
    if (root.current) root.current.dataset.moving = "true";
    gsap.to(phase.current, { value: target, duration: reducedMotion() ? 0 : duration, ease: "power3.out", overwrite: true, onComplete: () => {
      if (latestTarget.current !== target) return;
      phase.current.value = target;
      if (root.current) { root.current.dataset.moving = "false"; root.current.dispatchEvent(new CustomEvent("work:settled", { detail: { target, settledAt: performance.now() } })); }
      // Recheck the pointer after the last transformed frame, including when
      // the next title moved under it without firing a pointermove.
      requestAnimationFrame(() => {
        if (!root.current || root.current.inert || gsap.isTweening(phase.current)) return;
        if (!showPreview && pointer.current.inside && !touch.current.active) {
          const { x, y } = pointer.current;
          const hit = document.elementFromPoint(x, y)?.closest("a[data-project]");
          const hovered = items.current.findIndex(item => hit && item?.contains(hit));
          select(hovered < 0 ? null : hovered);
        }
        positionPreview();
      });
    } });
    select(showPreview ? index : null);
  }, [positionPreview, select]);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    const resize = () => { dimensions.current = { width: element.clientWidth, height: element.clientHeight }; };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const cleanups = Array.from(root.current?.querySelectorAll<HTMLElement>("[data-cylinder-title]") ?? []).map(element => decode(element, element.dataset.cylinderTitle ?? "", 280));
    return () => cleanups.forEach(cancel => cancel());
  }, []);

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
    if (caseOpen) return;
    const element = root.current;
    if (!element) return;
    let frame = 0;
    let lastProgress = -Infinity;
    let previousPhase = NaN, previousSize = dimensions.current;
    let gesture = { direction: 0, total: 0, lastAt: 0, lastDelta: 0, triggered: false };
    const render = (now: number) => {
      const value = phase.current.value;
      if (!document.hidden && (value !== previousPhase || dimensions.current !== previousSize)) {
        previousPhase = value;
        previousSize = dimensions.current;
        const { width, height } = dimensions.current;
        const mobile = width < 768;
        const pitch = height * .116;
        // Keep the offset in continuous turns. Only the project lookup wraps.
        const slot = Math.round(value);
        const newCenter = wrap(slot);
        const place = (item: HTMLDivElement | null, offset: number) => {
          if (!item) return;
          const distance = offset + slot - value;
          const depth = Math.abs(distance);
          const bend = distance * distance;
          const y = pitch * (distance * (1 - bend * .0055) - .1);
          const x = -distance * (mobile ? 1.5 : 5);
          const z = -bend * (mobile ? 1.2 : 2);
          const scale = 1 - .054 * depth;
          item.style.transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateX(${-distance * 5.6}deg) scale(${scale})`;
          item.style.opacity = String(Math.max(mobile ? .6 : .4, 1 - depth * .18));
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
      frame = requestAnimationFrame(render);
    };
    frame = requestAnimationFrame(render);
    const wheel = (event: WheelEvent) => {
      if (event.ctrlKey || touch.current.active) return;
      event.preventDefault();
      const delta = (event.deltaY || event.deltaX) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
      if (!delta) return;
      // Delivery gaps can include a stalled frame. A fading tail stays latched.
      const direction = Math.sign(delta);
      const magnitude = Math.abs(delta);
      const gap = event.timeStamp - gesture.lastAt;
      const freshPush = gap >= 90 && (magnitude >= gesture.lastDelta * 1.35 || (magnitude >= 32 && magnitude >= gesture.lastDelta * .98));
      const fading = magnitude < gesture.lastDelta * .85;
      if (direction !== gesture.direction || gap >= (fading ? 550 : 250) || freshPush || (!gesture.triggered && gap >= 120)) {
        gesture = { direction, total: 0, lastAt: 0, lastDelta: 0, triggered: false };
      }
      gesture.lastAt = event.timeStamp;
      gesture.lastDelta = magnitude;
      if (gesture.triggered) return;
      gesture.total += magnitude;
      if (gesture.total < 24) return;
      gesture.triggered = true;
      // Accept the next step immediately, including when the last tween is running.
      const base = Math.round(gsap.isTweening(phase.current) ? latestTarget.current : phase.current.value);
      settleOn(wrap(base + direction), false);
    };
    const keydown = (event: KeyboardEvent) => {
      const active = document.activeElement;
      if (!element.contains(active) && active?.id !== "main-content") return;
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      if (["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(event.key)) {
        event.preventDefault();
        const direction = event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : -1;
        const base = Math.round(gsap.isTweening(phase.current) ? latestTarget.current : phase.current.value);
        settleOn(wrap(base + direction));
      } else if (event.key === "Enter" && active?.id === "main-content") {
        event.preventDefault();
        router.push(`/work/${projects[center.current].slug}`, { scroll: false });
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
  }, [caseOpen, router, settleOn]);

  useLayoutEffect(() => {
    const element = preview.current;
    if (!element) return;
    if (selected === null) {
      gsap.to(element, { opacity: 0, duration: reducedMotion() ? 0 : 0.14, ease: "power3.out", overwrite: true });
      return;
    }
    const hasClearPosition = positionPreview(pointer.current.inside ? {clientX: pointer.current.x, clientY: pointer.current.y} : undefined);
    // Keep the title fallback visible until the actual thumbnail is decoded.
    if (!hasClearPosition) { gsap.set(element, { opacity: 0 }); return; }
    gsap.fromTo(element, { opacity: 0, scale: 0.92 }, {
      opacity: 1,
      scale: 1,
      duration: reducedMotion() ? 0 : 0.4,
      ease: "power3.out",
      overwrite: true,
    });
  }, [selected, positionPreview]);

  useEffect(() => () => { gsap.killTweensOf(phase.current); }, []);

  const movePreview = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse") {
      pointer.current = { x: event.clientX, y: event.clientY, inside: true };
      if (gsap.isTweening(phase.current)) return;
      const link = (event.target as Element).closest("a[data-project]");
      const index = items.current.findIndex(item => link && item?.contains(link));
      select(index < 0 ? null : index);
      const hasClearPosition = positionPreview(event);
      if (hasClearPosition && preview.current) {
        gsap.to(preview.current, { autoAlpha: 1, scale: 1, duration: reducedMotion() ? 0 : 0.12, ease: "power3.out", overwrite: "auto" });
      }
    }
  };

  return <section
    ref={root}
    className={styles.stage}
    data-testid="work-cylinder"
    data-round="7"
    onDragStart={event => event.preventDefault()}
    data-case-open={caseOpen}
    data-selected={selectedProject?.slug ?? "none"}
    data-cursor="SCROLL"
    aria-label="Selected work"
    tabIndex={-1}
    aria-hidden={caseOpen}
    inert={caseOpen}
    onPointerMove={event => {
      if (!touch.current.active) { movePreview(event); return; }
      if (event.pointerId !== touch.current.pointerId) return;
      if (event.pointerType === "mouse") pointer.current = { x: event.clientX, y: event.clientY, inside: true };
      if (!touch.current.moved && Math.abs(event.clientY - touch.current.start) >= 6) {
        touch.current.moved = true;
        touch.current.startPhase = phase.current.value;
        root.current?.setPointerCapture(event.pointerId);
        gsap.killTweensOf(phase.current);
        latestTarget.current = Math.round(phase.current.value);
        if (root.current) root.current.dataset.moving = "true";
      }
      if (touch.current.moved) {
        select(null);
        const progress = Math.max(-1, Math.min(1, (touch.current.start - event.clientY) / 112));
        const start = Math.round(touch.current.startPhase);
        phase.current.value = Math.max(start - 1, Math.min(start + 1, touch.current.startPhase + progress));
      }
    }}
    onPointerDown={event => {
      if (event.button !== 0 || !event.isPrimary) return;
      touch.current = { active: true, moved: false, start: event.clientY, startPhase: phase.current.value, pointerId: event.pointerId, suppressUntil: 0 };
    }}
    onPointerUp={event => {
      if (!touch.current.active || event.pointerId !== touch.current.pointerId) return;
      if (touch.current.moved) {
        touch.current.suppressUntil = performance.now() + 400;
        const start = Math.round(touch.current.startPhase);
        const destination = Math.max(start - 1, Math.min(start + 1, Math.round(phase.current.value)));
        settleOn(wrap(destination), false, .18);
      }
      if (root.current?.hasPointerCapture(event.pointerId)) root.current.releasePointerCapture(event.pointerId);
      touch.current.active = false;
    }}
    onPointerCancel={event => {
      if (event.pointerId !== touch.current.pointerId) return;
      if (touch.current.moved) {
        touch.current.suppressUntil = performance.now() + 400;
        const start = Math.round(touch.current.startPhase);
        const destination = Math.max(start - 1, Math.min(start + 1, Math.round(phase.current.value)));
        settleOn(wrap(destination), false, .18);
      }
      touch.current.active = false;
    }}
    onPointerLeave={() => { pointer.current.inside = false; if (!isTouch && !touch.current.active) select(null); }}
  >
    <h1 className={styles.srOnly}>Selected work by TAREK EMAD</h1>
    <div ref={drum} className={styles.drum} data-has-selection={selected !== null}>
      {projects.map((project, index) => {
        return <div className={styles.item} ref={element => { items.current[index] = element; }} key={project.slug} data-selected={selected === index} data-centered={centerIndex === index} style={{ top: "50%" }}>
        <Link
          href={`/work/${project.slug}`}
          draggable={false}
          scroll={false}
          className={styles.title}
          data-project={project.slug}
          data-cursor="OPEN"
          aria-label={`${project.title}, ${project.category}. ${isTouch ? "Tap to preview, tap again to open." : "Hover to preview, activate to open."}`}
          onFocus={event => { if (event.currentTarget.matches(":focus-visible")) settleOn(index); }}
          onBlur={event => { if (!root.current?.contains(event.relatedTarget as Node)) select(null); }}
          onClick={event => {
            if (performance.now() < touch.current.suppressUntil) { event.preventDefault(); return; }
            if (isTouch && selectedRef.current !== index) { event.preventDefault(); settleOn(index); }
            else gsap.killTweensOf(phase.current);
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
    <div ref={categoryChip} className={styles.categoryChip} data-testid="work-category-chip" data-visible={selected !== null} aria-hidden="true">{selectedProject?.category}</div>
    <div className={styles.preview} ref={preview} data-testid="work-preview" aria-hidden="true" data-visible={selected !== null} data-ready={previewReady}>
      {projects.filter(project => project.cover).map(project => <Image
        key={project.slug}
        src={project.cover!}
        alt=""
        fill
        sizes="(max-width: 767px) 155px, (max-width: 1100px) 220px, 260px"
        loading="eager"
        fetchPriority="low"
        className={styles.previewImage}
        data-active={previewProject?.slug === project.slug}
        data-contain={project.coverMode === "contain"}
        onLoad={async event => {
          const image = event.currentTarget;
          try { await image.decode(); } catch { return; }
          setDecodedCovers(current => current.has(project.slug) ? current : new Set(current).add(project.slug));
        }}
      />)}
      {(!previewProject?.cover || !previewReady) && <div className={styles.typePreview}><span>{previewProject?.slug === "ui-ux-lab" ? "STUDIES IN PROGRESS" : previewReady ? "A WORLD IN MOTION" : "LOADING PREVIEW"}</span><strong>{previewProject?.title}</strong><i /></div>}
    </div>
    <div className={`${styles.controlBar} mono`} aria-hidden="true">{isTouch ? selected === null ? "TAP A TITLE TO PREVIEW" : "TAP AGAIN TO OPEN" : "SCROLL TO MOVE / HOVER TO PREVIEW / CLICK TO OPEN"}</div>
  </section>;
}

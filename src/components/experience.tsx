"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { gsap } from "gsap";
import { navigation, personalFragments, ROLE_LINE, site } from "@/lib/config";
import { decode, reducedMotion } from "@/lib/motion";
import { Particles } from "./particles";
import { CodeWorld } from "./code-world";
import { TypeLens } from "./type-lens";
import { BeatClock } from "./beat-clock";
import { Boot, Sound, IdleInstruments } from "./entry-ritual";

function HomeClock() {
  const ref = useRef<HTMLTimeElement>(null);
  useEffect(() => {
    const time = ref.current;
    if (!time) return;
    const formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Africa/Cairo",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    });
    let timer: ReturnType<typeof setTimeout> | undefined;
    const tick = () => {
      if (timer) clearTimeout(timer);
      if (document.hidden) return;
      const now = new Date();
      time.textContent = formatter.format(now);
      time.dateTime = now.toISOString();
      timer = setTimeout(tick, 1000 - now.getMilliseconds());
    };
    tick();
    document.addEventListener("visibilitychange", tick);
    return () => {
      if (timer) clearTimeout(timer);
      document.removeEventListener("visibilitychange", tick);
    };
  }, []);
  return <div className="home-clock">CAIRO / <time ref={ref}>00:00:00</time></div>;
}

function Cursor({ host }: { host: HTMLElement | null }) {
  const ref = useRef<HTMLDivElement>(null), label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const el = ref.current!; document.documentElement.classList.add("code-cursor-active");
    const x = gsap.quickTo(el, "x", { duration: reducedMotion() ? 0 : .06, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: reducedMotion() ? 0 : .06, ease: "power3.out" });
    let cancel = () => {}, current = "", progress = "";
    let reset: ReturnType<typeof setTimeout> | undefined;
    const update = (text: string) => {
      if (!label.current || current === text) return;
      current = text; cancel();
      if (text.endsWith("%")) label.current.textContent = text;
      else cancel = decode(label.current, text, 140);
    };
    const scroll = (event: Event) => {
      const detail = (event as CustomEvent<number | {percentage:number}>).detail;
      progress = (typeof detail === "number" ? Math.round(100 * detail) : detail.percentage) + "%";
      if (reset !== undefined) update(progress);
    };
    const endScroll = () => {
      clearTimeout(reset);
      reset = undefined;
      const text = el.dataset.label || "</>";
      update(text);
      el.dataset.action = String(text !== "</>");
    };
    const wheel = () => {
      if (el.dataset.reading === "true") return;
      if (!progress) return;
      update(progress); el.dataset.action = "true";
      clearTimeout(reset); reset = setTimeout(endScroll, 350);
    };
    const route = () => { delete el.dataset.reading; progress = ""; el.dataset.label = "</>"; endScroll(); };
    window.addEventListener("portfolio:work-scroll", scroll); window.addEventListener("portfolio:reading-scroll", scroll);
    window.addEventListener("portfolio:route", route); window.addEventListener("wheel", wheel, {passive:true});
    const over = (event: Event) => {
      const target = event.target instanceof Element ? event.target : null;
      const reading = target?.matches("[data-contact-field] input, [data-contact-field] textarea") ||
        (target?.closest("#about-scroll,#case-scroll") && !target.closest("a,button,input,video,summary"));
      el.dataset.reading = String(!!reading);
      if (reading) { el.style.opacity = "0"; return; }
      const action = target?.closest<HTMLElement>("[data-cursor],a,button,label,input,video,summary,[role=region]");
      const text = action?.dataset.cursor || (action?.matches("a,button,label,input,video") ? action.matches("a") ? "OPEN" : "{ }" : action ? "SCROLL" : "</>");
      el.dataset.label = text;
      if (reset === undefined || action?.matches("a,button,label,input,video")) endScroll();
    };
    // Keep the ring clear of the fixed navigation, including during pointer
    // capture, when the event target can still be the dragged project.
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      if (el.dataset.reading === "true") return;
      const inset = innerWidth < 768 ? 84 : 94;
      const gap = el.dataset.action === "true" ? 34 : 0;
      x(Math.min(innerWidth - 20, Math.max(20, event.clientX + (event.clientX > innerWidth - 70 ? -gap : gap))));
      y(Math.max(inset, Math.min(innerHeight - inset, event.clientY + (event.clientY > innerHeight * .7 ? -gap : gap))));
      el.style.opacity = "1";
    };
    const leave = () => { el.style.opacity = "0"; };
    window.addEventListener("pointermove", move, { passive: true }); window.addEventListener("pointerup", move, { capture: true }); document.addEventListener("pointerover", over); document.addEventListener("pointerleave", leave);
    return () => { clearTimeout(reset); window.removeEventListener("wheel", wheel); window.removeEventListener("portfolio:route", route); window.removeEventListener("portfolio:work-scroll", scroll); window.removeEventListener("portfolio:reading-scroll", scroll); cancel(); document.documentElement.classList.remove("code-cursor-active"); window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", move, true); document.removeEventListener("pointerover", over); document.removeEventListener("pointerleave", leave); gsap.killTweensOf(el); };
  }, [host]);
  const cursor = <div className="custom-cursor coding-cursor" ref={ref} aria-hidden="true"><b className="cursor-caret" /><span ref={label}>{"</>"}</span></div>;
  return host ? createPortal(cursor, host) : cursor;
}
function Fragments({ idle, booting }: { idle: boolean; booting: boolean }) {
  const field = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!idle || booting || reducedMotion()) return;
    const nodes = [...field.current!.querySelectorAll<HTMLElement>(".idle-sentence")];
    const mobile = matchMedia("(max-width: 767px)").matches;
    const maxVisible = mobile ? 2 : 3;
    let phrase = 0, slotCursor = 0, lastReveal = -Infinity;
    const active = new Map<HTMLElement, { timer: ReturnType<typeof setTimeout>; cancel: () => void; slot: number }>();
    const show = () => {
      if (document.hidden || active.size >= maxVisible || !nodes.length) return;
      const node = Array.from({ length: nodes.length }, (_, offset) => nodes[(phrase + offset) % nodes.length]).find(candidate => !active.has(candidate));
      if (!node) return;
      phrase = (nodes.indexOf(node) + 1) % nodes.length;
      const occupiedRows = new Set([...active.values()].map(entry => Math.floor(entry.slot / 3)));
      const freeRows = [0, 1, 2].filter(row => !occupiedRows.has(row)).sort((left, right) => Math.abs(left - 1) - Math.abs(right - 1));
      if (!freeRows.length) return;
      const row = freeRows[slotCursor % freeRows.length];
      const column = (slotCursor * 2 + phrase) % 3;
      const slot = row * 3 + column;
      slotCursor++;
      const copy = node.querySelector<HTMLElement>(".fragment-copy")!;
      node.dataset.slot = String(slot);
      node.dataset.visible = "true";
      const source = personalFragments[nodes.indexOf(node) % personalFragments.length];
      const begin = performance.now();
      let frame = 0;
      const type = (now: number) => {
        const count = Math.min(source.length, Math.floor((now - begin) / 19) + 1);
        copy.textContent = source.slice(0, count);
        if (count < source.length) frame = requestAnimationFrame(type);
      };
      frame = requestAnimationFrame(type);
      const cancel = () => { cancelAnimationFrame(frame); copy.textContent = source; };
      const timer = setTimeout(() => { node.dataset.visible = "false"; cancel(); active.delete(node); }, 4100 + slotCursor % 3 * 320);
      active.set(node, { timer, cancel, slot });
      lastReveal = performance.now();
    };
    for (let index = 0; index < maxVisible; index++) show();
    const beat = (event: Event) => {
      const count = Number((event as CustomEvent<number>).detail);
      if (count % 4 === 0 && performance.now() - lastReveal > 2400) show();
    };
    window.addEventListener("portfolio:beat", beat);
    const cycle = setInterval(() => { if (document.querySelector<HTMLAudioElement>("#portfolio-soundtrack")?.paused) show(); }, 4600);
    return () => {
      clearInterval(cycle); window.removeEventListener("portfolio:beat", beat);
      active.forEach((entry, node) => { clearTimeout(entry.timer); entry.cancel(); node.dataset.visible = "false"; });
    };
  }, [idle, booting]);
  return <div ref={field} className="manifesto-field" aria-hidden="true">

    {idle && <div className="idle-editor">
      <CodeWorld scene={2} />
      <div className="idle-files"><span>TS　craft.ts ×</span><span>JS　sales.js ×</span><span>✳　camera.fx ×</span></div>
      <div className="idle-gutter">{Array.from({length:20}, (_,i) => <span key={i}>{String(i+1).padStart(2,"0")}</span>)}</div>
    </div>}
    <div className="idle-sentences">{personalFragments.map((text, i) => <div key={i} className="idle-sentence" data-visible="false" style={{ "--sentence-tilt": `${[-4, 3, -2, 5, -3, 2, -5, 4, -1][i % 9]}deg`, "--sentence-depth": .65 + (i % 4) * .25 } as React.CSSProperties}><span className="fragment-copy">{text}</span></div>)}</div>
  </div>;
}
// The server cannot see tab storage. Match its markup during hydration, then
// use the pre-paint session snapshot (never the live flag mid-dissolve).
const subscribeEntry = () => () => {};
const returningVisitor = () => document.documentElement.dataset.entered === "true";
const firstVisit = () => false;

export function Experience({ children }: { children: React.ReactNode }) {
  const pathname = usePathname(), router = useRouter();
  const root = useRef<HTMLDivElement>(null), page = useRef<HTMLElement>(null), dialog = useRef<HTMLDialogElement>(null);
  const returning = useSyncExternalStore(subscribeEntry, returningVisitor, firstVisit);
  const [entered, setEntered] = useState(pathname !== "/"), [idle, setIdle] = useState(false);
  const booting = pathname === "/" && !returning && !entered;
  const [cursorHost, setCursorHost] = useState<HTMLElement | null>(null);
  const idleRef = useRef(false);
  const pending = useRef(false), previous = useRef(pathname);
  const finishBoot = useCallback(() => { setEntered(true); requestAnimationFrame(() => { page.current?.focus({ preventScroll: true }); window.dispatchEvent(new Event("portfolio:entered")); }); }, []);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const wake = () => {
      clearTimeout(timer); setIdle(false);
      const mediaPlaying = [...document.querySelectorAll("video")].some(video => !video.paused && !video.ended);
      const reading = pathname === "/about" || pathname.startsWith("/work/");
      if (!booting && !document.hidden && !reducedMotion() && !document.querySelector("dialog[open]") && !mediaPlaying) timer = setTimeout(() => setIdle(true), reading ? 60000 : 45000);
    };
    const events = ["pointermove", "pointerdown", "keydown", "wheel", "touchstart", "touchmove", "pointerup", "input", "focusin", "portfolio:route"];
    events.forEach(event => window.addEventListener(event, wake, { passive: true }));
    document.addEventListener("visibilitychange", wake); document.addEventListener("play", wake, true); document.addEventListener("pause", wake, true); document.addEventListener("ended", wake, true); wake();
    return () => { clearTimeout(timer); events.forEach(event => window.removeEventListener(event, wake)); document.removeEventListener("visibilitychange", wake); document.removeEventListener("play", wake, true); document.removeEventListener("pause", wake, true); document.removeEventListener("ended", wake, true); };
  }, [pathname, booting]);
  useEffect(() => { idleRef.current = idle; window.dispatchEvent(new CustomEvent("portfolio:idle", { detail: idle })); }, [idle]);
  // Project type only: original photographs, especially the portrait, are not filtered.
  useEffect(() => {
    const el = root.current!;
    let entryTimer: ReturnType<typeof setTimeout> | undefined;
    const reveal = () => {
      el.dataset.entering = "true";
      clearTimeout(entryTimer);
      entryTimer = setTimeout(() => { el.dataset.entered = "true"; }, 1450);
    };
    window.addEventListener("portfolio:enter", reveal);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0, last = 0, mx = 0, my = 0, x = 0, y = 0;
    const pointer = (event: PointerEvent) => { if (event.pointerType !== "touch") { mx = event.clientX / innerWidth * 2 - 1; my = event.clientY / innerHeight * 2 - 1; } };
    const draw = (now: number) => {
      if (document.hidden || reducedMotion()) return;
      if (!idleRef.current && (el.dataset.route === "/about" || el.dataset.route === "case")) { frame = requestAnimationFrame(draw); return; }
      const dt = Math.min(now - (last || now), 50); last = now;
      const travelX = idleRef.current ? Math.sin(now * .00016) * .85 : mx, travelY = idleRef.current ? Math.cos(now * .00012) * .5 : my;
      if (Math.abs(travelX - x) + Math.abs(travelY - y) < .0005) { frame = requestAnimationFrame(draw); return; }
      const blend = 1 - Math.exp(-dt / 145); x += (travelX - x) * blend; y += (travelY - y) * blend;
      el.style.setProperty("--camera-x", x.toFixed(4)); el.style.setProperty("--camera-y", y.toFixed(4)); el.dataset.camera = x.toFixed(3);
      frame = requestAnimationFrame(draw);
    };
    const start = () => { cancelAnimationFrame(frame); last = 0; if (!document.hidden && !reducedMotion()) frame = requestAnimationFrame(draw); };
    window.addEventListener("pointermove", pointer, { passive: true }); document.addEventListener("visibilitychange", start); motion.addEventListener("change", start); start();
    return () => { clearTimeout(entryTimer); cancelAnimationFrame(frame); window.removeEventListener("portfolio:enter", reveal); window.removeEventListener("pointermove", pointer); document.removeEventListener("visibilitychange", start); motion.removeEventListener("change", start); };
  }, []);
  useLayoutEffect(() => {
    const changed = previous.current !== pathname, withinWork = previous.current.startsWith("/work") && pathname.startsWith("/work");
    previous.current = pathname; pending.current = false; if (root.current) root.current.dataset.transitioning = "false"; window.dispatchEvent(new Event("portfolio:route"));
    if (changed && root.current) root.current.dataset.entered = "true";
    if (changed && !withinWork) page.current?.focus({ preventScroll: true });
    if (withinWork) return;
    const el = page.current; if (!el) return;
    gsap.killTweensOf(el);
    const tween = gsap.fromTo(el, { opacity: changed ? .38 : 1 }, { opacity: 1, duration: reducedMotion() ? 0 : .3, ease: "power3.out" });
    return () => { tween.kill(); };
  }, [pathname]);
  const navigate = (event: React.MouseEvent) => {
    const anchor = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (!anchor || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0 || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
    const url = new URL(anchor.href); if (url.origin !== location.origin || url.hash || url.pathname === pathname) return;
    if (pathname.startsWith("/work/") && url.pathname === "/work" && anchor.closest("header")) { event.preventDefault(); window.dispatchEvent(new Event("portfolio:close-study")); return; }
    if (pathname.startsWith("/work") && url.pathname.startsWith("/work")) return;
    if (document.querySelector(".not-found")) {
      event.preventDefault();
      window.location.assign(url.href);
      return;
    }
    event.preventDefault(); if (pending.current) return;
    pending.current = true; setIdle(false); if (root.current) root.current.dataset.transitioning = "true"; router.prefetch(url.pathname);
    router.push(url.pathname, { scroll: false });
  };
  return <div ref={root} className="experience" onClickCapture={navigate} data-route={pathname.startsWith("/work/") ? "case" : pathname} data-idle={idle} data-booting={booting}>
    <TypeLens /><BeatClock /><IdleInstruments /><Particles /><div className="stage-vignette" aria-hidden="true" /><Fragments idle={idle} booting={booting} />
    <div className="site-ui" inert={booting || idle}>
      <div className="chrome-scrim scrim-top" aria-hidden="true" /><div className="chrome-scrim scrim-bottom" aria-hidden="true" /><a className="skip-link" href="#main-content">SKIP TO CONTENT</a>
      <header className="chrome top-chrome mono">{pathname === "/" && <HomeClock />}<nav aria-label="Primary" className="quarter-grid">{navigation.map(({ label, href }) => <Link key={href} aria-label={label} href={href} className={"nav-link " + ((pathname === href || (href === "/work" && pathname.startsWith("/work/"))) ? "active" : "")} aria-current={(pathname === href || (href === "/work" && pathname.startsWith("/work/"))) ? "page" : undefined}><span aria-hidden="true">{label}</span></Link>)}</nav></header>
      <main ref={page} id="main-content" tabIndex={-1} className="route-content">{pathname.startsWith("/work") && <div className="shared-role mono">{ROLE_LINE}</div>}{children}</main>
      <footer className="chrome bottom-chrome mono"><div className="quarter-grid"><a href={site.instagram} target="_blank" rel="noopener noreferrer" className="footer-link"><span>INSTAGRAM</span><span aria-hidden="true">↗</span></a><a href={site.subsc} target="_blank" rel="noopener noreferrer" className="footer-link"><span>SUBSC.TECH</span><span aria-hidden="true">↗</span></a><button className="footer-link privacy-link" onClick={() => { dialog.current?.showModal(); setCursorHost(dialog.current); window.dispatchEvent(new Event("portfolio:route")); }}><span>PRIVACY</span></button><span className="footer-coordinate"><span className="status-dot" />CAIRO, EG</span></div><div className="edge-credit mono">© 2026 {site.name} — CAIRO</div></footer><Sound visible={!booting} />
    </div>
    <div aria-hidden="true" className="signal-tear">{[0,1,2,3,4].map(n => <i key={n} />)}</div>
    <Cursor host={cursorHost} />{booting && <Boot complete={finishBoot} />}
    <dialog ref={dialog} onClose={() => { setCursorHost(null); window.dispatchEvent(new Event("portfolio:route")); }} className="privacy-dialog" aria-labelledby="privacy-title" onClick={e => { if (e.target === dialog.current) dialog.current.close(); }}><div className="privacy-inner"><div className="mono" id="privacy-title">PRIVACY / THIS SITE</div><h2>Just you.<br />And the work.</h2><p>This site uses no analytics. The contact form prepares a draft in your email app. The site does not store your message or send it to a server. You decide whether to send it.</p><p>External links open Instagram and SUBSC.TECH, which have their own privacy policies.</p><button className="mono" onClick={() => dialog.current?.close()}>[ ESC ] CLOSE</button></div></dialog>
  </div>;
}

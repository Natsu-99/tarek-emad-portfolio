"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { site, soundtrack } from "@/lib/config";
import { decode, reducedMotion } from "@/lib/motion";

const bootLines = [
  "starting TAREK_EMAD.world()",
  "[ OK ] reading preferences",
  "[ OK ] loading work, light & low frequencies",
  "[ OK ] system ready. imagination online.",
] as const;
const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<>/[]_";
const timeLabels = ["TIME IN THE MAKING", "A LITTLE AHEAD OF THE IDEA", "GOOD THINGS TAKE THEIR TIME"];

function scrambled(text: string, fraction: number) {
  const resolved = Math.floor(Math.max(0, Math.min(1, fraction)) * text.length);
  return [...text].map((character, index) => index < resolved || character === " " ? character : glyphs[Math.floor(Math.random() * glyphs.length)]).join("");
}

function Clock({ active = true }: { active?: boolean }) {
  const clock = useRef<HTMLTimeElement>(null), date = useRef<HTMLTimeElement>(null), offset = useRef<HTMLSpanElement>(null), label = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!active) return;
    const timeFormat = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    const dateFormat = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", day: "2-digit", month: "long", year: "numeric" });
    const zoneFormat = new Intl.DateTimeFormat("en-GB", { timeZone: "Africa/Cairo", timeZoneName: "longOffset" });
    let timer: ReturnType<typeof setInterval> | undefined, previousDate = "";
    const update = () => {
      const now = new Date(), iso = now.toISOString();
      if (clock.current) { clock.current.textContent = timeFormat.format(now) + "." + String(now.getMilliseconds()).padStart(3, "0"); clock.current.dateTime = iso; }
      const day = dateFormat.format(now);
      if (day !== previousDate) {
        previousDate = day;
        if (date.current) { date.current.textContent = day; date.current.dateTime = iso.slice(0, 10); }
        if (offset.current) offset.current.textContent = (zoneFormat.formatToParts(now).find(part => part.type === "timeZoneName")?.value ?? "GMT+02:00").replace("GMT", "UTC");
      }
    };
    const schedule = () => { clearInterval(timer); if (!document.hidden) { update(); timer = setInterval(update, 47); } };
    schedule(); document.addEventListener("visibilitychange", schedule);
    let index = 0, cancel = () => {};
    const cycle = setInterval(() => { if (!document.hidden && label.current) { cancel(); cancel = decode(label.current, timeLabels[++index % timeLabels.length], 260); } }, 6800);
    return () => { clearInterval(timer); clearInterval(cycle); cancel(); document.removeEventListener("visibilitychange", schedule); };
  }, [active]);
  return <div className="boot-clock mono"><div className="boot-date"><span>THE PRESENT /</span><time ref={date}>THE PRESENT MOMENT</time></div><div className="boot-clock-live"><span ref={label} className="boot-time-label">TIME IN THE MAKING</span><div><time ref={clock}>00:00:00.000</time><span ref={offset} className="boot-utc">UTC+02:00</span></div></div></div>;
}

export function Boot({ complete, deep }: { complete: () => void; deep: boolean }) {
  const panel = useRef<HTMLDivElement>(null), name = useRef<HTMLSpanElement>(null), bar = useRef<HTMLSpanElement>(null), enter = useRef<HTMLButtonElement>(null), readyLine = useRef<HTMLSpanElement>(null);
  const lines = useRef<(HTMLSpanElement | null)[]>([]);
  const [ready, setReady] = useState(false), [closing, setClosing] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), bloomTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined), opening = useRef(false);
  useLayoutEffect(() => {
    // The shared layout stays mounted on navigation; a fresh document replays boot.
    try { sessionStorage.removeItem("tarek:entered"); } catch { /* Storage is optional. */ }
    panel.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    const minimal = reducedMotion(), duration = minimal ? 80 : deep ? 1040 : 1540;
    const total = bootLines.reduce((sum, text) => sum + text.length + 7, 0);
    let frame = 0, active = true, lastGlyph = -100;
    // The gate is already visible in the server HTML. Count that time toward
    // the animation instead of restarting it after the JS bundle arrives.
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const started = navigation?.domInteractive || performance.now();
    const tick = (now: number) => {
      const elapsed = Math.max(0, now - started), fraction = Math.min(1, elapsed / duration), amount = Math.floor(fraction * total);
      const blocks = Math.floor(fraction * 20);
      if (bar.current) { bar.current.textContent = "█".repeat(blocks) + "░".repeat(20 - blocks); bar.current.parentElement?.setAttribute("aria-valuenow", String(Math.round(fraction * 100))); }
      if (panel.current) panel.current.dataset.progress = String(Math.round(fraction * 100));
      let offset = 0;
      bootLines.forEach((text, index) => {
        const count = Math.max(0, Math.min(text.length, amount - offset)), element = lines.current[index];
        if (element) { element.textContent = text.slice(0, count); element.parentElement!.dataset.current = String(count > 0 && count < text.length); }
        offset += text.length + 7;
      });
      if (elapsed - lastGlyph > 36 || fraction === 1) {
        lastGlyph = elapsed;
        if (name.current) name.current.textContent = minimal ? site.name : scrambled(site.name, Math.min(1, elapsed / (duration * .62)));
        if (readyLine.current) readyLine.current.textContent = elapsed < duration - 500 ? "" : minimal ? "[ OK ] READY" : scrambled("[ OK ] READY", (elapsed - duration + 500) / 500);
      }
      if (fraction < 1) frame = requestAnimationFrame(tick);
      else if (active) { setReady(true); panel.current?.setAttribute("data-ready", "true"); }
    };
    frame = requestAnimationFrame(tick);
    return () => { active = false; cancelAnimationFrame(frame); clearTimeout(closeTimer.current); clearTimeout(bloomTimer.current); };
  }, [deep]);
  useEffect(() => { if (ready) enter.current?.focus({ preventScroll: true }); }, [ready]);
  const trapFocus = (event: React.KeyboardEvent) => {
    if (event.key === "Tab") { event.preventDefault(); (ready ? enter.current : panel.current)?.focus({ preventScroll: true }); }
  };
  const open = () => {
    if (!ready || opening.current) return;
    opening.current = true;
    try { sessionStorage.setItem("tarek:entered", "1"); } catch { /* Session persistence is optional. */ }
    // Keep play() in this activation stack so ENTER reliably unlocks music.
    window.dispatchEvent(new Event("portfolio:enter"));
    if (reducedMotion()) {
      window.dispatchEvent(new Event("portfolio:entry-bloom"));
      setClosing(true); closeTimer.current = setTimeout(complete, 20);
      return;
    }
    // Keep the void through the click, then let the gate dissolve before the
    // particle rise. Sound still starts synchronously in the activation stack.
    closeTimer.current = setTimeout(() => {
      setClosing(true);
      bloomTimer.current = setTimeout(() => window.dispatchEvent(new Event("portfolio:entry-bloom")), 264);
      closeTimer.current = setTimeout(complete, 620);
    }, 830);
  };
  return <div ref={panel} tabIndex={-1} className={"boot round4-boot" + (closing ? " closing" : "")} data-testid="boot" data-ready={ready} data-closing={closing} data-progress="0" onKeyDown={trapFocus} role="dialog" aria-modal="true" aria-labelledby="gate-name" aria-describedby="gate-description">
    <Clock />
    <h1 id="gate-name" className="boot-name" aria-label={site.name}><span ref={name} aria-hidden="true">{site.name}</span></h1>
    <div className="boot-log mono">
      <div className="boot-terminal" aria-hidden="true">{bootLines.map((text, index) => <div key={text}><span ref={element => { lines.current[index] = element; }} /></div>)}</div>
      <div className="boot-progress" role="progressbar" aria-label="Loading the portfolio" aria-valuemin={0} aria-valuemax={100} aria-valuenow={0}><span ref={bar} className="boot-blocks">{"░".repeat(20)}</span></div>
      <div className="boot-ready" aria-hidden="true"><span ref={readyLine} /></div>
    </div>
    <div className="gate-action"><span id="gate-description" className="mono gate-headphones">HEADPHONES RECOMMENDED</span><button ref={enter} className="gate-enter mono" disabled={!ready || closing} onClick={open} data-cursor="ENTER"><span>ENTER</span><span aria-hidden="true" className="enter-arrow">↗</span></button></div>
    <span className="sr-only" role="status">{ready ? "System ready. Press Enter to start the portfolio and music." : "Loading the portfolio."}</span>
  </div>;
}

export function IdleInstruments() {
  const [idle, setIdle] = useState(false), [playing, setPlaying] = useState(false);
  useEffect(() => {
    const changed = (event: Event) => setIdle(Boolean((event as CustomEvent<boolean>).detail));
    const sound = (event: Event) => setPlaying(Boolean((event as CustomEvent<boolean>).detail));
    window.addEventListener("portfolio:idle", changed); window.addEventListener("portfolio:sound", sound);
    return () => { window.removeEventListener("portfolio:idle", changed); window.removeEventListener("portfolio:sound", sound); };
  }, []);
  return <div className="idle-instruments" data-playing={playing} aria-hidden="true"><Clock active={idle} /><span className="idle-wave mono"><span className="waveform"><i /><i /><i /><i /><i /></span>LOW FREQUENCIES / {playing ? "ON" : "OFF"}</span></div>;
}

export function Sound({ visible }: { visible: boolean }) {
  const audio = useRef<HTMLAudioElement>(null), wanted = useRef(false), film = useRef(false);
  const [playing, setPlaying] = useState(false), [note, setNote] = useState(false), [failed, setFailed] = useState(false), [filmPaused, setFilmPaused] = useState(false);
  useEffect(() => { window.dispatchEvent(new CustomEvent("portfolio:sound", { detail: playing })); }, [playing]);
  useEffect(() => {
    const sync = () => {
      const media = audio.current; if (!media) return;
      if (!wanted.current || film.current || document.hidden) { media.pause(); return; }
      media.volume = soundtrack.volume;
      void media.play().catch((error: DOMException) => { if (error.name !== "AbortError") { setFailed(true); setPlaying(false); } });
    };
    const entered = () => {
      wanted.current = true;
      try { sessionStorage.setItem("tarek:sound", "on"); } catch { /* Optional preference. */ }
      sync();
    };
    const mediaChange = (event: Event) => {
      if (!(event.target instanceof HTMLVideoElement)) return;
      film.current = [...document.querySelectorAll("video")].some(video => !video.paused && !video.ended);
      setFilmPaused(film.current); sync();
    };
    const filmStarting = () => { film.current = true; setFilmPaused(true); sync(); };
    const route = () => { film.current = false; setFilmPaused(false); sync(); };
    window.addEventListener("portfolio:film-start", filmStarting); window.addEventListener("portfolio:film-failed", route);
    window.addEventListener("portfolio:enter", entered); window.addEventListener("portfolio:route", route);
    document.addEventListener("play", mediaChange, true); document.addEventListener("pause", mediaChange, true); document.addEventListener("ended", mediaChange, true); document.addEventListener("visibilitychange", sync);
    return () => { window.removeEventListener("portfolio:film-start", filmStarting); window.removeEventListener("portfolio:film-failed", route); window.removeEventListener("portfolio:enter", entered); window.removeEventListener("portfolio:route", route); document.removeEventListener("play", mediaChange, true); document.removeEventListener("pause", mediaChange, true); document.removeEventListener("ended", mediaChange, true); document.removeEventListener("visibilitychange", sync); };
  }, []);
  const toggle = () => {
    const media = audio.current; if (!media) return;
    if (playing || (film.current && wanted.current)) { wanted.current = false; media.pause(); }
    else { wanted.current = true; if (!film.current) { media.volume = soundtrack.volume; void media.play().catch(() => setFailed(true)); } }
    try { sessionStorage.setItem("tarek:sound", wanted.current ? "on" : "off"); } catch { /* Optional preference. */ }
  };
  return <div className="sound-control quiet round3-sound" hidden={!visible} data-sound={playing ? "on" : "off"}>
    <audio id="portfolio-soundtrack" ref={audio} src={soundtrack.src ?? undefined} loop preload="auto" onPlay={() => { setPlaying(true); setFailed(false); }} onPause={() => setPlaying(false)} onError={() => { setFailed(true); setPlaying(false); }} />
    <button onClick={toggle} className="sound-button mono" aria-pressed={playing} aria-label={"SOUND / " + (playing ? "ON" : "OFF")} data-cursor={playing ? "MUTE" : "PLAY"}><span className="waveform" aria-hidden="true"><i /><i /><i /><i /><i /></span><span>SOUND / {playing ? "ON" : "OFF"}</span></button>
    <button className="sound-info mono" onClick={() => setNote(value => !value)} aria-expanded={note} aria-controls="sound-credit" aria-label="Music credits and licence">i</button>
    {note && <div id="sound-credit" className="sound-note mono"><span className="sound-credit-heading">THE LOW FREQUENCIES</span><strong>CHILLIN HARD</strong><span>KEVIN MACLEOD / INCOMPETECH</span><p>HIP-HOP · 80 BPM<br />45-SECOND EDIT / ONE-BAR CROSSFADE<br />{Math.round(soundtrack.volume * 100)}% VOLUME · PAUSES FOR FILMS</p><a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1600028" target="_blank" rel="noopener noreferrer">SOURCE ↗</a><a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0 LICENCE ↗</a><a href="/audio/LICENCE.txt" target="_blank" rel="noopener noreferrer">FULL CREDIT & EDIT DETAILS ↗</a>{filmPaused && <p role="status">MUSIC PAUSED WHILE YOUR FILM PLAYS.</p>}{failed && <p role="status">AUDIO COULD NOT START. TAP SOUND TO RETRY.</p>}<button className="sound-note-close" onClick={() => setNote(false)}>[ CLOSE ]</button></div>}
  </div>;
}

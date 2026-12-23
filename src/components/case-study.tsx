"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Reel } from "./reel";
import type { Project } from "@/lib/projects";
import { projects } from "@/lib/projects";
import { rememberReading } from "@/lib/reading-position";
import { reducedMotion } from "@/lib/motion";
import { GalleryViewer } from "./gallery-viewer";
import { CodeLine } from "./code-line";
import styles from "./case-study.module.css";

const players = new Map<string, HTMLVideoElement>();
const highlighted = new Set(["AI-directed", "VIREX", "2026", "Egyptian", "street", "calligraphy", "shirt,", "Cairo.", "character:", "mascot,", "voice,", "3D", "film", "robot", "Luxury", "Egyptian", "soul:", "editorial", "fashion", "house", "ink", "hand:", "raw,", "UI/UX"]);
const clock = (seconds: number) => Number.isFinite(seconds) ? String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(Math.floor(seconds % 60)).padStart(2, "0") : "—";

function Words({ text, statement = false }: { text: string; statement?: boolean }) {
  return <>{text.split(" ").map((word, index) => <span key={`${index}-${word}`} className={`${styles.word} ${statement && highlighted.has(word) ? styles.keyword : ""}`} data-word>{word}{" "}</span>)}</>;
}

export function CaseStudy({ project, still, filmStill, thumbs }: { project: Project; still?: string; filmStill?: string; thumbs: Record<string, string> }) {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null), scroller = useRef<HTMLDivElement>(null), title = useRef<HTMLHeadingElement>(null), progress = useRef<HTMLSpanElement>(null), film = useRef<HTMLVideoElement>(null);
  const pending = useRef(false);
  const [playing, setPlaying] = useState(false), [playError, setPlayError] = useState("");
  const [duration, setDuration] = useState(project.filmSeconds ?? 0), [currentTime, setCurrentTime] = useState(0), [muted, setMuted] = useState(false);
  const screen = useRef<HTMLDivElement>(null);
  // Retain only the known film elements, never an unbounded set of URLs.
  // Reattaching a paused player keeps its buffer and avoids assigning src again.
  useLayoutEffect(() => {
    if (!project.video || !screen.current) return;
    const video = players.get(project.video) ?? document.createElement("video");
    if (!players.has(project.video)) {
      video.playsInline = true;
      video.preload = "metadata";
      video.poster = filmStill ?? project.poster ?? "";
      // Upgrade only after the full frame has decoded. Never blank the player.
      if (project.poster) {
        const full = new window.Image();
        full.src = project.poster;
        void full.decode().then(() => { video.poster = full.src; }).catch(() => {});
      }
      video.setAttribute("aria-label", project.title + (project.slug === "lucir" ? " build process" : " film"));
      video.src = project.video;
      players.set(project.video, video);
    }
    film.current = video;
    screen.current.append(video);
    const update = () => {
      if (Number.isFinite(video.duration)) setDuration(video.duration);
      setMuted(video.muted);
      setPlaying(!video.paused && !video.ended);
      setCurrentTime(video.currentTime);
    };
    const events = ["loadedmetadata", "durationchange", "volumechange", "timeupdate", "play", "pause", "ended", "seeked"];
    events.forEach(event => video.addEventListener(event, update));
    // Keep downloads out of the cover's critical path. Once the visitor is
    // reading the overview, let the browser fetch the upcoming film's frames.
    const nearby = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        video.preload = "auto";
        nearby.disconnect();
      }
    }, { root: scroller.current, rootMargin: "0px 80% 80% 0px" });
    nearby.observe(video);
    const firstFrame = requestAnimationFrame(update);
    return () => {
      nearby.disconnect();
      cancelAnimationFrame(firstFrame);
      events.forEach(event => video.removeEventListener(event, update));
      video.pause(); video.remove(); film.current = null;
    };
  }, [project, filmStill]);
  const workProjects = projects.filter(item => item.slug !== "ai-creation");
  const index = workProjects.findIndex(item => item.slug === project.slug);
  const next = index < 0 ? workProjects[0] : workProjects[(index + 1) % workProjects.length];
  const previous = index < 0 ? workProjects[workProjects.length - 1] : workProjects[(index - 1 + workProjects.length) % workProjects.length];
  // The content pack confirms this URL; other client URLs await the owner.
  const launchUrl = project.slug === "subsc" ? "https://subsc.tech" : null;
  const sections = [{ id: "cover", label: "01 / COVER" }, { id: "overview", label: "02 / OVERVIEW" }, ...(project.video ? [{ id: "film", label: project.slug === "lucir" ? "03 / PROCESS" : "03 / FILM" }] : []), ...(project.gallery.length ? [{ id: "gallery", label: `${project.video ? "04" : "03"} / GALLERY` }] : [])];

  const navigate = useCallback((href: string) => {
    if (pending.current) return;
    pending.current = true;
    film.current?.pause();
    router.push(href, { scroll: false });
  }, [router]);

  useEffect(() => {
    // Keyboard navigation can switch cases before the footer links come into view.
    router.prefetch(`/work/${next.slug}`);
    router.prefetch(`/work/${previous.slug}`);
  }, [router, next.slug, previous.slug]);

  useLayoutEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return;
      if (event.altKey || event.ctrlKey || event.metaKey || document.fullscreenElement) return;
      if (document.querySelector('[data-testid="boot"]') || document.querySelector("dialog[open]")) return;
      if ((event.target as HTMLElement).closest("input,textarea,[contenteditable=true]")) return;
      if ((event.target as HTMLElement).closest("video") && (event.key !== "Escape" || document.fullscreenElement)) return;
      if (event.key === "Escape") { event.preventDefault(); navigate("/work"); }
      if (event.key === "ArrowLeft") { event.preventDefault(); navigate(`/work/${previous.slug}`); }
      if (event.key === "ArrowRight") { event.preventDefault(); navigate(`/work/${next.slug}`); }
    };
    const close = () => navigate("/work");
    window.addEventListener("keydown", key);
    window.addEventListener("portfolio:close-study", close);
    return () => { window.removeEventListener("keydown", key); window.removeEventListener("portfolio:close-study", close); };
  }, [navigate, next.slug, previous.slug]);

  useLayoutEffect(() => {
    pending.current = false;
    const scroll = scroller.current!;
    const article = root.current!;
    const save = rememberReading(scroll, film.current);
    const chapters = [...scroll.querySelectorAll<HTMLElement>("[data-section]")];
    const controls = [...article.querySelectorAll<HTMLButtonElement>("[data-jump]")];
    const updateProgress = () => {
      const ratio = Math.max(0, Math.min(1, scroll.scrollTop / Math.max(1, scroll.scrollHeight - scroll.clientHeight)));
      const edge = scroll.scrollTop + (chapters[0].dataset.cameraStart ? scroll.clientWidth : scroll.clientHeight) * .36;
      const active = chapters.filter(section => Number(section.dataset.cameraStart ?? section.offsetTop) <= edge).at(-1) ?? chapters[0];
      controls.forEach(button => {
        if (button.dataset.jump === active.dataset.section) button.setAttribute("aria-current", "location");
        else button.removeAttribute("aria-current");
      });
      window.dispatchEvent(new CustomEvent("portfolio:reading-scroll", { detail: ratio }));
      if (progress.current) progress.current.style.transform = (window.innerWidth < 768 ? "scaleX(" : "scaleY(") + ratio + ")";
    };
    scroll.addEventListener("camera:measure", updateProgress);
    scroll.addEventListener("scroll", updateProgress, { passive: true });
    const resize = new ResizeObserver(updateProgress);
    resize.observe(scroll);
    const focus = requestAnimationFrame(() => { title.current?.focus({ preventScroll: true }); updateProgress(); });
    return () => { save(); cancelAnimationFrame(focus); resize.disconnect(); scroll.removeEventListener("camera:measure", updateProgress); scroll.removeEventListener("scroll", updateProgress); };
  }, [project.slug, project.title]);

  const jump = (section: string) => {
    const target = root.current?.querySelector<HTMLElement>(`[data-section="${section}"]`);
    if (!target || !scroller.current) return;
    if (section === "film" && film.current) film.current.preload = "auto";
    const top = Number(target.dataset.cameraStart ?? target.offsetTop);
    scroller.current.scrollTo({ top, behavior: reducedMotion() || Math.abs(scroller.current.scrollTop-top)>scroller.current.clientWidth*.8 ? "instant" : "smooth" });
  };
  const play = async () => {
    if (!film.current) return;
    setPlayError("");
    window.dispatchEvent(new Event("portfolio:film-start"));
    try { await film.current.play(); setPlaying(true); } catch { window.dispatchEvent(new Event("portfolio:film-failed")); setPlayError("Playback could not start. Use the video controls to try again."); }
  };
  const transitionLink = (event: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault(); navigate(href);
  };

  return <div role="dialog" aria-modal="false" ref={root} className={`${styles.case} ${project.coverMode === "contain" ? styles.logoProject : ""}`} data-project={project.slug} aria-labelledby="case-title">
    <div className={styles.caseControls}>
      <Link href="/work" scroll={false} onClick={event => transitionLink(event, "/work")} className={styles.close}>[ESC] CLOSE</Link>
      <Link href={"/work/" + next.slug} scroll={false} onClick={event => transitionLink(event, "/work/" + next.slug)} className={styles.close}>NEXT / {next.title} →</Link>
    </div>
    <nav className={styles.rail} aria-label="Case study sections"><div className={styles.progress}><span ref={progress} /></div>{sections.map(section => <button key={section.id} data-jump={section.id} onClick={() => jump(section.id)}>{section.label}</button>)}</nav>
    <div ref={scroller} className={styles.scroller} id="case-scroll" role="region" tabIndex={0} aria-label={`${project.title} case study content`}>
      <Reel kind={project.slug}>
      <section className={`${styles.cover} ${!project.cover ? styles.typeCover : ""}`} data-section="cover">
        <div data-reel="image" className={styles.coverMedia}>
        {project.cover ? <Image src={project.cover} alt={project.title + " — " + project.category.toLowerCase()} fill unoptimized preload fetchPriority="high"
          className={styles.coverImage} style={{ objectFit: "contain", backgroundImage: still ? "url(" + still + ")" : undefined }} /> : <div className={styles.typeWorld} aria-hidden="true"><span>{project.slug === "subsc" ? "COMMERCE\nIN MOTION" : "IDEA\nIN PROGRESS"}</span><i /><i /><i /></div>}
        {project.slug === "lucir" && <><Image src="/portfolio/lucir-nocturne.jpg" alt="Monochrome LUCÍR look from the online collection" width={238} height={210} unoptimized loading="eager" /><Image src="/portfolio/lucir-accessories.jpg" alt="Leather accessories from the collection" width={334} height={220} unoptimized loading="eager" /></>}
        <div className={styles.coverShade} />
        </div>
        <div className={styles.coverMeta}><span className={styles.coverIndex}>{index < 0 ? "CAMPAIGN STUDY / VIREX 2026" : `SELECTED WORK / ${String(index + 1).padStart(2, "0")}`}</span><span>{project.category}</span><span>{[project.place, project.year].filter(Boolean).join(" / ")}</span></div>
        <div data-reel="title" className={styles.coverBottom}>{project.status && <span className={styles.status}>{project.status}</span>}<h1 id="case-title" ref={title} tabIndex={-1} className={project.title.length > 10 ? styles.longTitle : ""}>{project.title}</h1><button onClick={() => jump("overview")} className={styles.explore}>SCROLL <span aria-hidden="true" className={styles.scrollCaret}>|_</span></button></div>
      </section>
      <section className={styles.overview} data-section="overview" aria-labelledby="overview-title">
        <span className={styles.sectionLabel} id="overview-title">THE IDEA / OVERVIEW</span><CodeLine className={styles.codeLine} code={"case.open(" + JSON.stringify(project.slug) + "); // TAREK EMAD"} />
        <h2 data-reel="title" className={styles.statement} data-illuminate><Words text={project.statement} statement /></h2>
        <div className={styles.details}><dl className={styles.table}>{project.table.map(row => <div data-reel="line" key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl><p data-reel="copy" className={styles.story} data-illuminate><Words text={project.story} /></p></div>
        {launchUrl && <a href={launchUrl} target="_blank" rel="noopener noreferrer" className={styles.launchPanel} data-cursor="LAUNCH"><span>LAUNCH WEBSITE<small>{new URL(launchUrl).hostname}</small></span><span aria-hidden="true">↗</span></a>}
      </section>
      {project.video && <section className={styles.filmSection} data-section="film" aria-labelledby="film-title"><div data-reel="line" className={styles.filmLabel}><h2 id="film-title">{project.slug === "lucir" ? "THE PROCESS" : "IN MOTION"}</h2><span>{project.videoLabel} / {clock(duration)}</span></div><div className={`${styles.videoFrame} ${project.portraitVideo ? styles.portraitVideo : ""}`}><div className={styles.screen} ref={screen} onClick={() => playing ? film.current?.pause() : void play()} />{!playing && <span className={styles.playIcon} aria-hidden="true">▷</span>}</div><div className={styles.filmControls} aria-label="Film playback controls"><button onClick={() => playing ? film.current?.pause() : void play()} aria-label={playing ? "Pause film" : "Play film"}>{playing ? "PAUSE" : "PLAY"}</button><span className={styles.filmTime} aria-live="off">{clock(currentTime)} / {duration > 0 ? clock(duration) : "—"}</span><input className={styles.filmSeek} aria-label="Film progress" type="range" min={0} max={duration || 1} step={0.1} value={currentTime} disabled={!duration} onChange={event => { if (film.current) { film.current.currentTime = Number(event.currentTarget.value); setCurrentTime(Number(event.currentTarget.value)); } }} /><button onClick={() => { if (film.current) film.current.muted = !film.current.muted; }} aria-label={muted ? "Unmute film" : "Mute film"}>{muted ? "UNMUTE" : "MUTE"}</button><button onClick={() => {
          const player = film.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
          const section = player?.closest("section");
          if (document.fullscreenElement) void document.exitFullscreen();
          else if (section?.requestFullscreen) void section.requestFullscreen().catch(() => setPlayError("Fullscreen is unavailable on this device."));
          else if (player?.webkitEnterFullscreen) player.webkitEnterFullscreen();
          else setPlayError("Fullscreen is unavailable on this device.");
        }} aria-label="Fullscreen film">FULLSCREEN ↗</button></div>
        {project.chapters && <nav className={styles.chapters} aria-label="Film chapters">
          {project.chapters.map(([at, label], i, chapters) => <button key={at} type="button" aria-current={currentTime >= at && currentTime < (chapters[i+1]?.[0] ?? Infinity) ? "time" : undefined} onClick={() => {
            if (!film.current) return;
            film.current.currentTime = at;
            void play();
          }}><span>{clock(at)}</span> {label}</button>)}
        </nav>}
        {playError && <p role="status" className={styles.editorialNote}>{playError}</p>}</section>}
      {!!project.gallery.length && <section className={`${styles.gallery} ${project.slug === "ink-posters" ? styles.inkGallery : ""} ${project.slug === "purrfy" ? styles.purrfyGallery : ""} ${project.slug === "virex" ? styles.virexGallery : ""}`} data-section="gallery" aria-labelledby="gallery-title"><div data-reel="line" className={styles.galleryLabel}><h2 id="gallery-title">THE WORK / GALLERY</h2><span>{project.slug === "virex" ? "03 ORIGINALS / 02 DETAILS" : `${String(project.gallery.length).padStart(2, "0")} VIEWS`}</span></div><GalleryViewer project={project} thumbs={thumbs} /></section>}
      {project.slug === "ai-creation" && <section className={styles.futureWork} aria-labelledby="ai-next-title"><div><span className={styles.sectionLabel}>AI ARCHIVE / OPEN SLOTS</span><h2 id="ai-next-title">THE NEXT<br />DIRECTION.</h2></div><div className={styles.futureSlots}><p>One confirmed campaign. More AI work will appear here when TAREK EMAD supplies it.</p><dl><div><dt>02 / NEXT AI PROJECT</dt><dd>AWAITING OWNER’S WORK</dd></div><div><dt>03 / NEXT AI PROJECT</dt><dd>AWAITING OWNER’S WORK</dd></div></dl></div></section>}
      <footer className={styles.nextSection} aria-label="Browse projects"><div data-reel="image" className={styles.projectPanels}>{[{ project: previous, label: "PREVIOUS PROJECT", arrow: "←" }, { project: next, label: "NEXT PROJECT", arrow: "→" }].map(item => <Link key={item.label} href={`/work/${item.project.slug}`} scroll={false} className={styles.nextProject} onClick={event => transitionLink(event, `/work/${item.project.slug}`)}>{item.project.cover && <Image src={item.project.cover} alt="" fill sizes="(max-width: 767px) 100vw, 50vw" className={styles.nextImage} />}<div className={styles.nextShade} /><span className={styles.nextMeta}>{item.label}<span aria-hidden="true">{item.arrow}</span></span><span className={styles.nextTitle}>{item.project.title}</span><span className={styles.nextCategory}>{item.project.category}</span></Link>)}</div><Link href="/work" scroll={false} onClick={event => transitionLink(event, "/work")} className={styles.allWork}>ALL WORK <span aria-hidden="true">↗</span></Link></footer>
      </Reel>
    </div>
  </div>;
}

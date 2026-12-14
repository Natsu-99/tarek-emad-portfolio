"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Project } from "@/lib/projects";
import { projects } from "@/lib/projects";
import { decode, reducedMotion } from "@/lib/motion";
import { CodeLine } from "./code-line";
import styles from "./case-study.module.css";

const highlighted = new Set(["AI-directed", "VIREX", "2026", "Egyptian", "street", "calligraphy", "shirt,", "Cairo.", "character:", "mascot,", "voice,", "3D", "film", "robot", "Luxury", "Egyptian", "soul:", "editorial", "fashion", "house", "ink", "hand:", "raw,", "UI/UX"]);
const clock = (seconds: number) => Number.isFinite(seconds) ? String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(Math.floor(seconds % 60)).padStart(2, "0") : "—";

function Words({ text, statement = false }: { text: string; statement?: boolean }) {
  return <>{text.split(" ").map((word, index) => <span key={`${index}-${word}`} className={`${styles.word} ${statement && highlighted.has(word) ? styles.keyword : ""}`} data-word>{word}{" "}</span>)}</>;
}

export function CaseStudy({ project }: { project: Project }) {
  const router = useRouter();
  const root = useRef<HTMLDivElement>(null), scroller = useRef<HTMLDivElement>(null), title = useRef<HTMLHeadingElement>(null), progress = useRef<HTMLSpanElement>(null), film = useRef<HTMLVideoElement>(null);
  const pending = useRef(false);
  const [playing, setPlaying] = useState(false), [playError, setPlayError] = useState("");
  const [duration, setDuration] = useState(0), [currentTime, setCurrentTime] = useState(0), [muted, setMuted] = useState(false);
  const attachFilm = useCallback((video: HTMLVideoElement | null) => {
    film.current = video;
    // A cached movie can finish reading its metadata before hydration.
    if (video && Number.isFinite(video.duration)) setDuration(video.duration);
  }, []);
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
    if (reducedMotion()) { router.push(href, { scroll: false }); return; }
    gsap.to(root.current, { opacity: 0.14, duration: 0.22, ease: "power3.inOut", onComplete: () => router.push(href, { scroll: false }) });
  }, [router]);

  useEffect(() => {
    // Keyboard navigation can switch cases before the footer links come into view.
    router.prefetch(`/work/${next.slug}`);
    router.prefetch(`/work/${previous.slug}`);
  }, [router, next.slug, previous.slug]);

  useEffect(() => {
    const key = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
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
    gsap.registerPlugin(ScrollTrigger);
    pending.current = false;
    const scroll = scroller.current!;
    const article = root.current!;
    scroll.scrollTop = 0;
    const cancelDecode = title.current ? decode(title.current, project.title, 280) : () => {};
    const reduced = reducedMotion();
    const ctx = gsap.context(() => {
      if (!reduced) {
        gsap.fromTo(root.current, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "power3.out" });
        gsap.fromTo(title.current, { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.38, ease: "expo.out", delay: 0.05 });
        gsap.fromTo(`.${styles.coverImage}`, { scale: 1.035 }, { scale: 1, duration: 0.65, ease: "power3.out" });
        root.current?.querySelectorAll<HTMLElement>("[data-illuminate]").forEach(paragraph => {
          const words = paragraph.querySelectorAll("[data-word]");
          gsap.to(words, { color: "#f4f1ea", stagger: 0.025, ease: "none", scrollTrigger: { trigger: paragraph, scroller: scroll, start: "top 82%", end: "bottom 48%", scrub: 0.3 } });
        });
        root.current?.querySelectorAll<HTMLElement>("[data-gallery-reveal]").forEach((figure, i) => {
          gsap.fromTo(figure, { y: 55, opacity: 0.25 }, { y: 0, opacity: 1, duration: 0.72, delay: (i % 2) * 0.06, ease: "power3.out", scrollTrigger: { trigger: figure, scroller: scroll, start: "top 94%", once: true } });
          const image = figure.querySelector("img");
          // Keep the pyramids and the two models inside the original 9:16 frame.
          const preserveFrame = project.slug === "virex" && i === 2;
          if (image && !figure.dataset.crop && !preserveFrame) gsap.fromTo(image, { yPercent: -3, scale: 1.08 }, { yPercent: 3, scale: 1.08, ease: "none", scrollTrigger: { trigger: figure, scroller: scroll, start: "top bottom", end: "bottom top", scrub: 0.55 } });
        });
        gsap.fromTo(`.${styles.table} > div`, { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: 0.04, duration: 0.38, ease: "power3.out", scrollTrigger: { trigger: `.${styles.table}`, scroller: scroll, start: "top 88%", once: true } });
      }
    }, root);
    const updateProgress = () => {
      const ratio = scroll.scrollTop / Math.max(1, scroll.scrollHeight - scroll.clientHeight);
      window.dispatchEvent(new CustomEvent("portfolio:reading-scroll", { detail: ratio }));
      if (progress.current) progress.current.style.transform = `${window.innerWidth < 768 ? "scaleX" : "scaleY"}(${ratio})`;
    };
    scroll.addEventListener("scroll", updateProgress, { passive: true });
    const refresh = () => ScrollTrigger.refresh();
    article.querySelectorAll("img").forEach(image => image.addEventListener("load", refresh, { once: true }));
    const focus = requestAnimationFrame(() => { title.current?.focus({ preventScroll: true }); ScrollTrigger.refresh(); });
    return () => { cancelAnimationFrame(focus); cancelDecode(); ctx.revert(); scroll.removeEventListener("scroll", updateProgress); article.querySelectorAll("img").forEach(image => image.removeEventListener("load", refresh)); };
  }, [project.slug, project.title]);

  const jump = (section: string) => {
    const target = root.current?.querySelector<HTMLElement>(`[data-section="${section}"]`);
    if (!target || !scroller.current) return;
    scroller.current.scrollTo({ top: target.offsetTop, behavior: reducedMotion() ? "instant" : "smooth" });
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
      <span className={styles.browseHint}>← / → BROWSE</span>
    </div>
    <nav className={styles.rail} aria-label="Case study sections"><div className={styles.progress}><span ref={progress} /></div>{sections.map(section => <button key={section.id} onClick={() => jump(section.id)}>{section.label}</button>)}</nav>
    <div ref={scroller} className={styles.scroller} id="case-scroll" role="region" tabIndex={0} aria-label={`${project.title} case study content`}>
      <section className={`${styles.cover} ${!project.cover ? styles.typeCover : ""}`} data-section="cover">
        <div className={styles.coverMedia}>
        {project.cover ? <Image src={project.cover} alt={`${project.title} — ${project.category.toLowerCase()}`} fill sizes={project.slug === "ai-creation" ? "(max-width: 767px) 100vw, (max-width: 1217px) 92vw, 1120px" : "100vw"} preload className={styles.coverImage} style={{ objectFit: project.coverMode === "contain" || project.slug === "ai-creation" ? "contain" : "cover" }} /> : <div className={styles.typeWorld} aria-hidden="true"><span>{project.slug === "subsc" ? "COMMERCE\nIN MOTION" : "IDEA\nIN PROGRESS"}</span><i /><i /><i /></div>}
        <div className={styles.coverShade} />
        </div>
        <div className={styles.coverMeta}><span className={styles.coverIndex}>{index < 0 ? "CAMPAIGN STUDY / VIREX 2026" : `SELECTED WORK / ${String(index + 1).padStart(2, "0")}`}</span><span>{project.category}</span><span>{[project.place, project.year].filter(Boolean).join(" / ")}</span></div>
        <div className={styles.coverBottom}>{project.status && <span className={styles.status}>{project.status}</span>}<h1 id="case-title" ref={title} tabIndex={-1} className={project.title.length > 10 ? styles.longTitle : ""}>{project.title}</h1><button onClick={() => jump("overview")} className={styles.explore}>SCROLL <span aria-hidden="true" className={styles.scrollCaret}>|_</span></button></div>
      </section>
      <section className={styles.overview} data-section="overview" aria-labelledby="overview-title">
        <span className={styles.sectionLabel} id="overview-title">THE IDEA / OVERVIEW</span><CodeLine className={styles.codeLine} code={"case.open(" + JSON.stringify(project.slug) + "); // TAREK EMAD"} />
        <h2 className={styles.statement} data-illuminate><Words text={project.statement} statement /></h2>
        <div className={styles.details}><dl className={styles.table}>{project.table.map(row => <div key={row.label}><dt>{row.label}</dt><dd>{row.value}</dd></div>)}</dl><p className={styles.story} data-illuminate><Words text={project.story} /></p></div>
        {launchUrl && <a href={launchUrl} target="_blank" rel="noopener noreferrer" className={styles.launchPanel} data-cursor="LAUNCH"><span>LAUNCH WEBSITE<small>{new URL(launchUrl).hostname}</small></span><span aria-hidden="true">↗</span></a>}
        {project.slug === "subsc" && <p className={styles.editorialNote}>A look at the design direction. The complete visual story follows the site launch.</p>}
      </section>
      {project.video && <section className={styles.filmSection} data-section="film" aria-labelledby="film-title"><div className={styles.filmLabel}><h2 id="film-title">{project.slug === "lucir" ? "THE PROCESS" : "IN MOTION"}</h2><span>{project.videoLabel} / {duration > 0 ? clock(duration) : "READING MEDIA…"}</span></div><div className={`${styles.videoFrame} ${project.portraitVideo ? styles.portraitVideo : ""}`}><video ref={attachFilm} src={project.video} poster={project.cover} controls playsInline preload="metadata" onLoadedMetadata={event => setDuration(event.currentTarget.duration)} onDurationChange={event => setDuration(event.currentTarget.duration)} onTimeUpdate={event => setCurrentTime(event.currentTarget.currentTime)} onVolumeChange={event => setMuted(event.currentTarget.muted)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} aria-label={`${project.title} ${project.slug === "lucir" ? "build process" : "film"}`} />{!playing && !playError && <button className={styles.play} onClick={play} data-cursor="PLAY"><span className={styles.playIcon} aria-hidden="true">▷</span><span>PLAY {project.slug === "lucir" ? "PROCESS" : "FILM"}</span></button>}</div><div className={styles.filmControls} aria-label="Film playback controls"><button onClick={() => playing ? film.current?.pause() : void play()} aria-label={playing ? "Pause film" : "Play film"}>{playing ? "PAUSE" : "PLAY"}</button><span className={styles.filmTime} aria-live="off">{clock(currentTime)} / {duration > 0 ? clock(duration) : "—"}</span><input className={styles.filmSeek} aria-label="Film progress" type="range" min={0} max={duration || 1} step={0.1} value={currentTime} disabled={!duration} onChange={event => { if (film.current) { film.current.currentTime = Number(event.currentTarget.value); setCurrentTime(Number(event.currentTarget.value)); } }} /><button onClick={() => { if (film.current) film.current.muted = !film.current.muted; }} aria-label={muted ? "Unmute film" : "Mute film"}>{muted ? "UNMUTE" : "MUTE"}</button><button onClick={() => { void film.current?.requestFullscreen?.().catch(() => setPlayError("Use the video's fullscreen control on this browser.")); }} aria-label="Fullscreen film">FULLSCREEN ↗</button></div>{playError && <p role="status" className={styles.editorialNote}>{playError}</p>}</section>}
      {!!project.gallery.length && <section className={`${styles.gallery} ${project.slug === "ink-posters" ? styles.inkGallery : ""} ${project.slug === "purrfy" ? styles.purrfyGallery : ""} ${project.slug === "virex" ? styles.virexGallery : ""}`} data-section="gallery" aria-labelledby="gallery-title"><div className={styles.galleryLabel}><h2 id="gallery-title">THE WORK / GALLERY</h2><span>{project.slug === "virex" ? "03 ORIGINALS / 02 DETAILS" : `${String(project.gallery.length).padStart(2, "0")} VIEWS`}</span></div><div className={styles.galleryGrid}>{project.gallery.map((item, i) => <figure data-gallery-reveal data-crop={item.crop} key={`${item.src}-${i}`} className={`${styles.galleryItem} ${i === 0 ? styles.panoramic : ""} ${item.crop ? styles[item.crop] : ""}`}><div className={styles.galleryViewport}><Image src={item.src} alt={item.alt} fill sizes={i === 0 || item.crop === "muralDetail" ? "(max-width: 767px) 100vw, 85vw" : "(max-width: 767px) 100vw, 42vw"} className={styles.galleryImage} style={item.position ? { objectPosition: item.position } : undefined} /></div><figcaption className={styles.caption}><span>{String(i + 1).padStart(2, "0")}</span>{item.caption ?? item.alt}{item.crop ? " / DETAIL CROP" : ""}</figcaption></figure>)}</div></section>}
      {project.slug === "ai-creation" && <section className={styles.futureWork} aria-labelledby="ai-next-title"><div><span className={styles.sectionLabel}>AI ARCHIVE / OPEN SLOTS</span><h2 id="ai-next-title">THE NEXT<br />DIRECTION.</h2></div><div className={styles.futureSlots}><p>One confirmed campaign. More AI work will appear here when TAREK EMAD supplies it.</p><dl><div><dt>02 / NEXT AI PROJECT</dt><dd>AWAITING OWNER’S WORK</dd></div><div><dt>03 / NEXT AI PROJECT</dt><dd>AWAITING OWNER’S WORK</dd></div></dl></div></section>}
      <footer className={styles.nextSection} aria-label="Browse projects"><div className={styles.projectPanels}>{[{ project: previous, label: "PREVIOUS PROJECT", arrow: "←" }, { project: next, label: "NEXT PROJECT", arrow: "→" }].map(item => <Link key={item.label} href={`/work/${item.project.slug}`} scroll={false} className={styles.nextProject} onClick={event => transitionLink(event, `/work/${item.project.slug}`)}>{item.project.cover && <Image src={item.project.cover} alt="" fill sizes="(max-width: 767px) 100vw, 50vw" className={styles.nextImage} />}<div className={styles.nextShade} /><span className={styles.nextMeta}>{item.label}<span aria-hidden="true">{item.arrow}</span></span><span className={styles.nextTitle}>{item.project.title}</span><span className={styles.nextCategory}>{item.project.category}</span></Link>)}</div><Link href="/work" scroll={false} onClick={event => transitionLink(event, "/work")} className={styles.allWork}>ALL WORK <span aria-hidden="true">↗</span></Link></footer>
    </div>
  </div>;
}

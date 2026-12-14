"use client";

import { useLayoutEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { decode, reducedMotion } from "@/lib/motion";
import { ROLE_LINE } from "@/lib/config";
import { CodeLine } from "./code-line";
import styles from "./about-essay.module.css";

const chapters = [
  {
    id: "ideas-first",
    lines: ["IDEAS", "FIRST."],
    table: [["BASE", "Cairo"], ["CRAFT", "AI creation, UI/UX, film, brand"], ["SINCE", "2022"]],
    text: "I'm TAREK EMAD. An AI creator, UI/UX designer and video editor from Cairo. I came up through sales, which is exactly why my design closes.",
  },
  {
    id: "sales-conversation",
    lines: ["DESIGN IS A", "SALES", "CONVERSATION."],
    table: [["SALES", "Real estate, freelance"], ["EDGE", "Conversion thinking"]],
    text: "Around two years as a property consultant. Freelance work since 2022. Sales is the experience behind my design decisions: understanding people, what they need, and what moves them to act. UI/UX is the craft; sales is the edge.",
  },
  {
    id: "street-brief",
    lines: ["THE STREET IS", "THE FIRST", "BRIEF."],
    table: [["PROOF", "VIREX — strategy & collections"], ["SCALE", "Summer + winter"]],
    text: "Egyptian street calligraphy that left the screen, got printed on a shirt, painted on a café wall, and walked the night streets of Cairo. With VIREX, I set the brand's strategy and season plan, and I design the collections themselves — summer and winter.",
  },
  {
    id: "ai-material",
    lines: ["AI IS A MATERIAL,", "NOT A", "SHORTCUT."],
    table: [["CRAFT", "AI creator / creative direction"], ["WORK", "VIREX pyramids campaign, 2026"], ["METHOD", "Direction before generation"]],
    text: "I'm an AI creator with a director's eye. For the VIREX 2026 pyramids fashion campaign, the setting, the clothes and the image all answer one direction. This is AI-directed campaign work, not a location photograph. I build the idea before choosing the tools. UI/UX, film and brand give that image a wider world to live in. The idea leads. The material follows.",
  },
] as const;

const chapterOrder = [chapters[0], chapters[3], chapters[1], chapters[2]] as const;
const chapterCodes: Record<string, string> = {
  "ideas-first": 'const practice = ["AI", "UI/UX", "FILM"];',
  "ai-material": "direct({ idea: first, tool: AI });",
  "sales-conversation": 'design.intent = "move people";',
  "street-brief": "if (idea.lives) ship(idea);",
};

const brands = [
  ["VIREX", "virex"],
  ["HOUSE OF HOR", "house-of-hor"],
  ["LUCÍR", "lucir"],
  ["SUBSC", "subsc"],
  ["PURRFY", "purrfy"],
] as const;

const sectionRail = [
  ["ideas-first", "THE PRACTICE"],
  ["ai-material", "AI CREATOR"],
  ["sales-conversation", "THE EDGE"],
  ["street-brief", "THE STREET"],
  ["the-principle", "THE PRINCIPLE"],
  ["services", "SERVICES"],
  ["your-idea", "YOUR IDEA"],
] as const;

function IlluminatedParagraph({ text }: { text: string }) {
  return <p className={styles.paragraph} data-practice-copy data-illuminate>{text.split(" ").map((word, i) => <span key={i} data-word>{word}{" "}</span>)}</p>;
}

export function AboutEssay() {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scroller = root.current;
    if (!scroller) return;
    const links = [...scroller.querySelectorAll<HTMLAnchorElement>("[data-section-link]")];
    const sections = sectionRail.map(([id]) => scroller.querySelector<HTMLElement>(`#${id}`));
    const progressLabel = scroller.querySelector<HTMLElement>("[data-reading-progress]");
    let frame = 0;
    const update = () => {
      frame = 0;
      const range = scroller.scrollHeight - scroller.clientHeight;
      const progress = range > 0 ? Math.min(1, Math.max(0, scroller.scrollTop / range)) : 0;
      const readingEdge = scroller.scrollTop + scroller.clientHeight * 0.42;
      let active = 0;
      sections.forEach((section, index) => { if (section && section.offsetTop <= readingEdge) active = index; });
      links.forEach((link, index) => {
        link.dataset.active = String(index === active);
        if (index === active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
      scroller.style.setProperty("--reading-progress", String(progress));
      if (progressLabel) progressLabel.textContent = `${String(Math.round(progress * 100)).padStart(2, "0")}%`;
      window.dispatchEvent(new CustomEvent("portfolio:reading-scroll", { detail: progress }));
    };
    const requestUpdate = () => { if (!frame) frame = requestAnimationFrame(update); };
    const resize = new ResizeObserver(requestUpdate);
    resize.observe(scroller);
    const essay = scroller.querySelector("article");
    if (essay) resize.observe(essay);
    scroller.addEventListener("scroll", requestUpdate, { passive: true });
    update();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      scroller.removeEventListener("scroll", requestUpdate);
      window.dispatchEvent(new CustomEvent("portfolio:reading-scroll", { detail: 0 }));
    };
  }, []);

  useLayoutEffect(() => {
    const scroller = root.current;
    if (!scroller || reducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger);
    const cancellations: (() => void)[] = [];
    let observer: IntersectionObserver;
    const ctx = gsap.context(() => {
      scroller.querySelectorAll<HTMLElement>("[data-illuminate]").forEach(paragraph => {
        const words = paragraph.querySelectorAll("[data-word]");
        gsap.fromTo(words, { color: innerWidth < 768 ? "#a4a29e" : "#777670" }, {
          color: "#f4f1ea", stagger: 0.07, duration: 0.12, ease: "none",
          scrollTrigger: { trigger: paragraph, scroller, start: "top 86%", end: "bottom 43%", scrub: 0.28 },
        });
      });
      observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const section = entry.target as HTMLElement;
          const lines = section.querySelectorAll<HTMLElement>("[data-heading-line]");
          const rows = section.querySelectorAll("[data-table-row]");
          gsap.fromTo(lines, { y: 18, opacity: 0, rotateX: 8, skewX: -5, scaleX: 0.97 }, { y: 0, opacity: 1, rotateX: 0, skewX: 0, scaleX: 1, duration: 0.48, stagger: 0.055, ease: "expo.out", clearProps: "transform,opacity" });
          lines.forEach((line, i) => {
            const timer = gsap.delayedCall(i * 0.055 + 0.035, () => {
              cancellations.push(decode(line, line.dataset.headingLine || "", 240));
            });
            cancellations.push(() => timer.kill());
          });
          if (rows.length) gsap.fromTo(rows, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.32, stagger: 0.045, delay: 0.1, ease: "power3.out", clearProps: "transform,opacity" });
          const evidence = section.querySelector("[data-ai-evidence]");
          if (evidence) gsap.fromTo(evidence, { y: 28, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: "power3.out", clearProps: "transform,opacity" });
          observer.unobserve(section);
        });
      }, { root: scroller, threshold: 0.16 });
      scroller.querySelectorAll("[data-chapter]").forEach(section => observer.observe(section));
      const image = scroller.querySelector("[data-portrait]");
      if (image) gsap.fromTo(image, { clipPath: "inset(9% 0 9% 0)", scale: 1.04 }, { clipPath: "inset(0% 0 0% 0)", scale: 1, duration: 1.5, ease: "power3.out", delay: 0.2 });
    }, scroller);
    return () => { observer?.disconnect(); cancellations.forEach(cancel => cancel()); ctx.revert(); };
  }, []);

  return <div ref={root} id="about-scroll" role="region" className={styles.scroller} tabIndex={0} aria-label="About TAREK EMAD" data-reading="about">
    <div className={styles.runningLabel} aria-hidden="true"><span>ABOUT / TAREK EMAD</span><span>SCROLL TO READ ↓</span></div>
    <nav className="reading-section-rail" aria-label="About sections" data-reading-rail>
      <span className="reading-rail-label" aria-hidden="true">THE PRACTICE / <span data-reading-progress>00%</span></span>
      <div className="reading-rail-links">{sectionRail.map(([id, label], index) => <a key={id} href={`#${id}`} data-section-link data-active={index === 0} aria-label={`${String(index + 1).padStart(2, "0")} / ${label}`} onClick={event => {
        event.preventDefault();
        const section = root.current?.querySelector<HTMLElement>(`#${id}`);
        if (section) root.current?.scrollTo({ top: Math.max(0, section.offsetTop - 100), behavior: reducedMotion() ? "instant" : "smooth" });
      }}><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span><span className="reading-rail-name" aria-hidden="true">{label}</span></a>)}</div>
    </nav>
    <article className={styles.essay} data-practice-essay>
      <p className={styles.roleLine} data-practice-role>{ROLE_LINE}</p>
      {chapterOrder.map((chapter, index) => <section key={chapter.id} id={chapter.id} className={`${styles.chapter} ${index === 0 ? styles.firstChapter : ""}`} data-chapter>
        <div className={styles.chapterNumber} data-practice-index><span>0{index + 1} / {chapter.id === "ai-material" ? "AI CREATOR" : "THE PRACTICE"}</span><span className={styles.chapterIdentity}>TAREK EMAD / CAIRO</span></div>
        {index === 0 ? <h1 className={styles.heading} data-practice-heading aria-label="IDEAS FIRST.">{chapter.lines.map(line => <span key={line} className={styles.headingLine} data-practice-line data-heading-line={line}>{line}</span>)}</h1> : <h2 className={styles.heading} data-practice-heading>{chapter.lines.map(line => <span key={line} className={styles.headingLine} data-practice-line data-heading-line={line}>{line}</span>)}</h2>}
        {index === 0 && <figure className={styles.portrait} data-portrait><Image src="/portfolio/21-headshot-orange.jpg" alt="Portrait of TAREK EMAD" fill sizes="(max-width: 767px) 125px, 28vw" priority className={styles.portraitImage} /><figcaption>TAREK EMAD / CAIRO</figcaption></figure>}
        <div className={styles.chapterBody} data-practice-body>
          <dl className={styles.table} data-practice-table>{chapter.table.map(([label, value]) => <div key={label} data-table-row><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
          <div data-practice-story><CodeLine code={chapterCodes[chapter.id]} className="practice-code" /><IlluminatedParagraph text={chapter.text} /></div>
        </div>
        {chapter.id === "ai-material" && <figure className={styles.aiEvidence} data-ai-evidence>
          <Image data-ai-image src="/portfolio/03-ai-fashion-pyramids.jpg" alt="AI fashion campaign for VIREX: two models wearing the collection at the pyramids" width={900} height={1600} sizes="(max-width: 767px) 85vw, 30vw" className={styles.aiImage} />
          <figcaption><span>VIREX / PYRAMIDS CAMPAIGN / 2026</span><strong>AI CREATOR.<br />DIRECTOR&apos;S EYE.</strong><p>The confirmed VIREX 2026 AI-directed fashion image. One campaign image; more AI work will follow when it is ready.</p><Link href="/work/ai-creation">EXPLORE AI CREATION <span aria-hidden="true">↗</span></Link></figcaption>
        </figure>}
      </section>)}
      <section id="the-principle" className={styles.manifesto} data-chapter>
        <div className={styles.chapterNumber}><span>05 / THE PRINCIPLE</span><span className={styles.chapterIdentity}>TAREK EMAD / CAIRO</span></div>
        <h2 className={styles.heading} data-practice-heading><span className={styles.headingLine} data-practice-line data-heading-line="EVERY PIXEL">EVERY PIXEL</span><span className={styles.headingLine} data-practice-line data-heading-line="EARNS ITS PLACE.">EARNS ITS PLACE.</span></h2>
        <div className={styles.principles}><span>IDEA &gt; TOOL</span><span>CRAFT &gt; TEMPLATE</span><span>SALES &gt; VANITY</span></div>
      </section>
      <section className={styles.brands} aria-labelledby="brands-title">
        <h2 id="brands-title" className={styles.chapterNumber}>SELECTED BRANDS / PROJECTS</h2>
        <div className={styles.brandList}>{brands.map(([name, slug], i) => <Link key={slug} href={`/work/${slug}`} className={styles.brandLink}><span className={styles.brandIndex}>0{i + 1}</span><span>{name}</span><span className={styles.brandArrow} aria-hidden="true">↗</span></Link>)}</div>
      </section>
      <section id="services" className={styles.services} data-practice-services aria-labelledby="services-title">
        <div className={styles.chapterNumber}><span>SERVICES / THE WORK WE CAN MAKE</span><span className={styles.chapterIdentity}>TAREK EMAD / CAIRO</span></div>
        <h2 id="services-title" className={styles.servicesHeading}>ONE PRACTICE.<br />MANY MATERIALS.</h2>
        <dl className={styles.serviceList}><div><dt>AI CREATION</dt><dd>Image direction and campaign worlds.</dd></div>
          <div><dt>UI/UX &amp; WEBSITES</dt><dd>Interfaces, web design and build.</dd></div>
          <div><dt>FILM &amp; REELS</dt><dd>Video editing and campaign content.</dd></div>

          <div><dt>BRAND &amp; COLLECTION</dt><dd>Identity systems, strategy and collection design.</dd></div>
        </dl>
        <div className={styles.engagements}><span>ENGAGEMENTS</span><p>PROJECTS / CAMPAIGNS / COLLABORATIONS</p></div>
        <p className={styles.availability}><span className="availability-chip"><i aria-hidden="true" />ASK FOR CURRENT DATES</span><time dateTime="2026-12-13">UPDATED 13 DEC 2026</time></p>
      </section>
      <section id="your-idea" className={styles.closing} data-chapter>
        <div className={styles.chapterNumber}><span>NEXT / YOUR IDEA</span><span className={styles.chapterIdentity}>TAREK EMAD / CAIRO</span></div>
        <h2 className={styles.ctaHeading} data-practice-heading><span data-heading-line="GOT A BRAND THAT">GOT A BRAND THAT</span><span data-heading-line="NEEDS A PULSE?">NEEDS A PULSE?</span></h2>
        <div className={styles.actions}><Link href="/getintouch">GET IN TOUCH <span aria-hidden="true">↗</span></Link><Link href="/work">SEE THE WORK <span aria-hidden="true">↗</span></Link></div>
      </section>
    </article>
  </div>;
}

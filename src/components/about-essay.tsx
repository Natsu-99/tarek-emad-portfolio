"use client";

import { useLayoutEffect, useRef } from "react";
import { Reel } from "./reel";
import Image from "next/image";
import Link from "next/link";
import { rememberReading } from "@/lib/reading-position";
import { reducedMotion } from "@/lib/motion";
import { ROLE_LINE } from "@/lib/config";
import styles from "./about-essay.module.css";

const chapters = [
  {
    id: "ideas-first", label: "THE PRACTICE",
    lines: ["IDEAS", "FIRST."],
    table: [["BASE", "Cairo"], ["CRAFT", "AI creation, UI/UX, film, brand"], ["SINCE", "2022"]],
    code: ["const", ' practice = ["AI", "UI/UX", "FILM"];'],
    text: "I'm TAREK EMAD. An AI creator, UI/UX designer and video editor from Cairo. I came up through sales, which is exactly why my design closes.",
  },
  {
    id: "ai-material", label: "AI CREATOR",
    lines: ["AI IS A MATERIAL,", "NOT A", "SHORTCUT."],
    table: [["CRAFT", "AI creator / creative direction"], ["WORK", "VIREX pyramids campaign, 2026"]],
    code: ["direct", "({ idea: first, tool: AI });"],
    text: "I'm an AI creator with a director's eye. For the VIREX 2026 pyramids campaign, I wanted the setting, clothes and composition to tell one story. I build that idea before choosing the tools.",
  },
  {
    id: "sales-conversation", label: "THE EDGE",
    lines: ["DESIGN IS A", "SALES", "CONVERSATION."],
    table: [["SALES", "Real estate, freelance"], ["EDGE", "Conversion thinking"]],
    code: ["design", '.intent = "move people";'],
    text: "I spent around two years as a property consultant and started freelancing in 2022. Sales taught me to listen for what someone actually needs. That still shapes what I put first on a screen and what I ask people to do next.",
  },
  {
    id: "street-brief", label: "THE STREET",
    lines: ["THE STREET IS", "THE FIRST", "BRIEF."],
    table: [["PROOF", "VIREX — strategy & collections"], ["SCALE", "Summer + winter"]],
    code: ["if", " (idea.lives) ship(idea);"],
    text: "Egyptian street calligraphy left the screen, got printed on a shirt, painted on a café wall and walked the night streets of Cairo. With VIREX, I set the brand's strategy and season plan and design the summer and winter collections.",
  },
] as const;

const projects = [
  ["VIREX", "Egyptian streetwear, from collection strategy to street film."],
  ["PURRFY", "A hand-drawn cat mascot, wordmark and packaging for a cookie shop."],
  ["SUBSC", "An online store for AI, design and productivity subscriptions."],
  ["HOUSE OF HOR", "A digital showroom for an Egyptian luxury car brand."],
  ["LUCÍR", "A bilingual fashion site with the rhythm of a magazine."],
  ["INK & POSTERS", "Ten illustrations and posters drawn in ink."],
  ["UI/UX LAB", "Interface studies in navigation, layout and interaction."],
] as const;

const sectionRail = [
  ...chapters.map(({id, label}) => [id, label] as const),
  ["the-principle", "THE PRINCIPLE"],
  ["selected-brands", "PROJECTS"],
  ["services", "SERVICES"],
  ["your-idea", "YOUR IDEA"],
] as const;

const services = [
  ["AI CREATION", "Image direction and campaign worlds.", "VIREX / Pyramids campaign", "ai-creation"],
  ["UI/UX & WEBSITES", "Interfaces, web design and build.", "LUCÍR / Fashion website", "lucir"],
  ["FILM & REELS", "Video editing and campaign content.", "VIREX / Street film", "virex"],
  ["BRAND & COLLECTION", "Identity systems, strategy and collection design.", "PURRFY / Brand identity", "purrfy"],
] as const;

function Kicker({ index }: { index: number }) {
  return <div className={styles.kicker} data-practice-index data-reel="line">
    <span>0{index + 1} / {sectionRail[index][1]}</span><i aria-hidden="true" />
  </div>;
}

function Title({ lines, first = false }: { lines: readonly string[]; first?: boolean }) {
  const Tag = first ? "h1" : "h2";
  return <Tag className={styles.heading} data-practice-heading aria-label={lines.join(" ")}>
    {lines.map(line => <span key={line} data-practice-line data-heading-line={line} data-reel="title">{line}</span>)}
  </Tag>;
}

export function AboutEssay() {
  const root = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const scroller = root.current;
    if (!scroller) return;
    const save = rememberReading(scroller);
    const links = [...scroller.querySelectorAll<HTMLAnchorElement>("[data-section-link]")];
    const sections = sectionRail.map(([id]) => scroller.querySelector<HTMLElement>("#" + id)!);
    const progressLabel = scroller.querySelector<HTMLElement>("[data-reading-progress]")!;
    const currentLabel = scroller.querySelector<HTMLElement>("[data-current-section]")!;
    const track = scroller.querySelector<HTMLElement>("[data-reading-track]")!;
    let frame = 0, previous = -1, range = 0, readingEdge = 0, lastPercent = -1;
    let starts: number[] = [];

    const update = () => {
      frame = 0;
      const top = scroller.scrollTop;
      const progress = range > 0 ? Math.min(1, Math.max(0, top / range)) : 0;
      let active = 0;
      starts.forEach((start, index) => { if (start <= top + readingEdge) active = index; });
      if (range > 0 && range - top < 2) active = sections.length - 1;
      if (previous !== active) {
        previous = active;
        const link = links[active], bar = link.parentElement!;
        if (bar.scrollWidth > bar.clientWidth) {
          // Show complete touch targets as the current section changes.
          const visible = Math.max(1, Math.round(bar.clientWidth / link.offsetWidth));
          bar.scrollLeft = Math.round(Math.max(0, active - Math.floor((visible - 1) / 2)) * bar.clientWidth / visible);
        }
        currentLabel.textContent = sectionRail[active][1];
        links.forEach((item, index) => {
          item.dataset.active = String(index === active);
          if (index === active) item.setAttribute("aria-current", "location");
          else item.removeAttribute("aria-current");
        });
      }
      const percent = Math.round(progress * 100);
      if (percent !== lastPercent) {
        lastPercent = percent;
        progressLabel.textContent = String(percent).padStart(2, "0") + "%";
      }
      track.style.transform = "scaleX(" + progress + ")";
      window.dispatchEvent(new CustomEvent("portfolio:reading-scroll", { detail: progress }));
    };
    const requestUpdate = () => { if (!frame) frame = requestAnimationFrame(update); };
    const measure = () => {
      const origin = scroller.getBoundingClientRect().top - scroller.scrollTop;
      starts = sections.map(section => Number(section.dataset.cameraStart ?? (section.getBoundingClientRect().top - origin)));
      range = scroller.scrollHeight - scroller.clientHeight;
      readingEdge = sections[0].dataset.cameraStart ? scroller.clientWidth * .4 : Math.min(300, Math.max(150, scroller.clientHeight * .35));
      previous = -1;
      requestUpdate();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(scroller);
    sections.forEach(section => resize.observe(section));
    scroller.addEventListener("camera:measure", measure);
    scroller.addEventListener("scroll", requestUpdate, { passive: true });
    measure();
    return () => {
      save();
      cancelAnimationFrame(frame);
      resize.disconnect();
      scroller.removeEventListener("camera:measure", measure);
      scroller.removeEventListener("scroll", requestUpdate);
      window.dispatchEvent(new CustomEvent("portfolio:reading-scroll", { detail: 0 }));
    };
  }, []);

  return <div ref={root} id="about-scroll" role="region" className={styles.scroller} tabIndex={0} aria-label="About TAREK EMAD" data-reading="about">
    <nav className={styles.rail} aria-label="About sections" data-reading-rail>
      <div className={styles.progress} aria-hidden="true"><span data-current-section>THE PRACTICE</span><span data-reading-progress>00%</span><i data-reading-track /></div>
      <div className={styles.railLinks}>{sectionRail.map(([id, label], index) => <a key={id} href={"#" + id} data-section-link data-active={index === 0} aria-label={"0" + (index + 1) + " / " + label} onClick={event => {
        event.preventDefault();
        const scroller = root.current;
        const section = scroller?.querySelector<HTMLElement>("#" + id);
        if (!section || !scroller) return;
        const top = section.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
        const target = section.dataset.cameraStart ? Number(section.dataset.cameraStart) : index === 0 ? 0 : Math.max(0, top - parseFloat(getComputedStyle(scroller).scrollPaddingTop));
        // Native wheel/touch scrolling is never intercepted. Avoid long animated rail jumps.
        const near = Math.abs(target - scroller.scrollTop) < scroller.clientHeight * .6;
        scroller.scrollTo({ top: target, behavior: near && !reducedMotion() ? "smooth" : "instant" });
      }}><span aria-hidden="true">0{index + 1} /</span><span aria-hidden="true">{label}</span></a>)}</div>
    </nav>
    <Reel kind="about">
    <article className={styles.essay} data-practice-essay>
      {chapters.map((chapter, index) => <section key={chapter.id} id={chapter.id} data-chapter>
        {index === 0 && <p className={styles.roleLine} data-practice-role>{ROLE_LINE}</p>}
        <Kicker index={index} />
        <div className={styles.stage}>
          <Title lines={chapter.lines} first={index === 0} />
          {index === 0 && <figure className={styles.portrait} data-portrait>
            <Image src="/portfolio/21-headshot-orange.jpg" alt="Portrait of TAREK EMAD" fill preload unoptimized fetchPriority="high" className={styles.portraitImage} />
            <figcaption>TAREK EMAD / CAIRO</figcaption>
          </figure>}
          <div className={styles.body} data-practice-body>
            <dl className={styles.table} data-practice-table>{chapter.table.map(([label, value]) => <div key={label} data-table-row data-reel="line"><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
            <div data-practice-story data-reel="copy">
              <code className={styles.code + " practice-code"}><span className="code-line-text"><b>{chapter.code[0]}</b>{chapter.code[1]}</span></code>
              <p className={styles.paragraph} data-practice-copy>{chapter.text}</p>
            </div>
          </div>
        </div>
        {chapter.id === "ai-material" && <figure className={styles.aiEvidence} data-ai-evidence>
          <div data-reel="image"><Image data-ai-image src="/portfolio/03-ai-fashion-pyramids.jpg" alt="AI fashion campaign for VIREX: two models wearing the collection at the pyramids" width={900} height={1600} unoptimized className={styles.aiImage} /></div>
          <figcaption data-reel="copy"><span>VIREX / PYRAMIDS CAMPAIGN / 2026</span><strong>AI CREATOR.<br />DIRECTOR&apos;S EYE.</strong><p>This is an AI-directed campaign image, not a location photograph.</p><Link href="/work/ai-creation">EXPLORE AI CREATION <span aria-hidden="true">↗</span></Link></figcaption>
        </figure>}
        {chapter.id === "street-brief" && <div className={styles.street}>
          <figure data-reel="image"><Image src="/portfolio/09-virex-tshirt-flatlay.jpg" alt="The VIREX T-shirt with a small Arabic chest print" width={1254} height={1254} unoptimized /><figcaption>01 / THE SHIRT</figcaption></figure>
          <figure data-reel="image"><Image src="/portfolio/10-virex-cafe-wall.jpg" alt="White Arabic lettering painted above the tables in a Cairo café" width={1536} height={1024} unoptimized /><figcaption>02 / THE CAFÉ</figcaption></figure>
        </div>}
      </section>)}
      <section id="the-principle" className={styles.manifesto} data-chapter>
        <Kicker index={4} />
        <Title lines={["EVERY PIXEL", "EARNS ITS PLACE."]} />
        <div className={styles.principles} data-reel="line"><span>IDEA &gt; TOOL</span><span>CRAFT &gt; TEMPLATE</span><span>SALES &gt; VANITY</span></div>
      </section>
      <section id="selected-brands" aria-labelledby="brands-title">
        <h2 id="brands-title" className={styles.kicker} data-reel="line">06 / PROJECTS<i aria-hidden="true" /></h2>
        <ol className={styles.projectList}>{projects.map(([name, brief], i) => <li key={name} data-reel="line">
          <span aria-hidden="true">0{i + 1}</span><strong>{name}</strong><p>{brief}</p>
        </li>)}</ol>
      </section>
      <section id="services" data-practice-services aria-labelledby="services-title">
        <Kicker index={6} />
        <h2 id="services-title" className={styles.servicesHeading} data-practice-heading data-reel="title">ONE PRACTICE.<br />MANY MATERIALS.</h2>
        <div className={styles.serviceList} data-services>
          {services.map(([label, text, example, slug]) => <details key={slug} data-reel="line">
            <summary data-cursor="VIEW"><span>{label}</span><span>{text}</span></summary>
            <Link href={"/work/" + slug}>{example} <span aria-hidden="true">↗</span></Link>
          </details>)}
        </div>
        <p className={styles.availability}><span className="availability-chip"><i aria-hidden="true" />ASK FOR CURRENT DATES</span><time dateTime="2026-12-13">UPDATED 13 DEC 2026</time></p>
      </section>
      <section id="your-idea" className={styles.closing} data-chapter>
        <Kicker index={7} />
        <Title lines={["GOT A BRAND THAT", "NEEDS A PULSE?"]} />
        <div className={styles.actions}><Link href="/getintouch">GET IN TOUCH <span aria-hidden="true">↗</span></Link><Link href="/work">SEE THE WORK <span aria-hidden="true">↗</span></Link></div>
      </section>
    </article>
    </Reel>
  </div>;
}

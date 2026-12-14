"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ROLE_LINE, site } from "@/lib/config";
import { decode, reducedMotion } from "@/lib/motion";
import { Scramble } from "./scramble";
import styles from "./contact-configurator.module.css";

const disciplines = ["AI CREATION", "UI/UX", "WEBSITE", "BRAND IDENTITY", "FILM & REELS", "SOMETHING ELSE"] as const;
const timings = ["ASAP", "IN 1–3 MONTHS", "JUST EXPLORING"] as const;

export function ContactConfigurator() {
  const root = useRef<HTMLElement>(null);
  const address = useRef<HTMLAnchorElement>(null);
  const [discipline, setDiscipline] = useState<string>("");
  const [timing, setTiming] = useState<string>("");
  const [copyStatus, setCopyStatus] = useState("");
  const copyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const hoverDecodes = useRef(new Map<HTMLElement, () => void>());
  const subject = [discipline || "A new idea", timing].filter(Boolean).join(" / ");
  const body = `Hi ${site.name},\n\nI'd like to talk about ${discipline ? discipline.toLowerCase() : "a new project"}.${timing ? `\nTiming: ${timing.toLowerCase()}.` : ""}\n\nThe idea:\n\n`;
  const mailto = `mailto:${site.contactEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  useEffect(() => {
    const decodes = hoverDecodes.current;
    return () => { clearTimeout(copyTimer.current); decodes.forEach(cancel => cancel()); };
  }, []);

  function scrambleLabel(element: HTMLElement) {
    const label = element.querySelector<HTMLElement>("[data-scramble-label]");
    if (!label) return;
    hoverDecodes.current.get(label)?.();
    hoverDecodes.current.set(label, decode(label, label.dataset.scrambleLabel || "", 180));
  }

  useLayoutEffect(() => {
    if (!root.current || reducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo("[data-contact-line]", { opacity: 0, y: 35, rotateX: 7 }, { opacity: 1, y: 0, rotateX: 0, duration: 0.46, stagger: 0.055, ease: "expo.out", clearProps: "transform,opacity" });
      gsap.fromTo("[data-contact-body]", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.38, delay: 0.12, stagger: 0.055, ease: "power3.out", clearProps: "transform,opacity" });
    }, root);
    return () => ctx.revert();
  }, []);

  useLayoutEffect(() => {
    const brief = root.current?.querySelector("[data-contact-subject]");
    if (!brief || reducedMotion()) return;
    const animation = gsap.fromTo(brief, { y: 4, opacity: 0.5 }, { y: 0, opacity: 1, duration: 0.24, ease: "power2.out", clearProps: "transform,opacity" });
    return () => { animation.revert(); };
  }, [discipline, timing]);

  async function copyAddress() {
    clearTimeout(copyTimer.current);
    try {
      await navigator.clipboard.writeText(site.contactEmail);
      setCopyStatus("ADDRESS COPIED");
    } catch {
      if (address.current) {
        const range = document.createRange();
        range.selectNodeContents(address.current);
        const selection = window.getSelection();
        selection?.removeAllRanges();
        selection?.addRange(range);
      }
      setCopyStatus("ADDRESS SELECTED — COPY TO CLIPBOARD");
    }
    copyTimer.current = setTimeout(() => setCopyStatus(""), 4000);
  }

  return <section ref={root} className={styles.contact} aria-labelledby="contact-title" data-reading="contact">
    <div className={styles.eyebrow} data-contact-eyebrow><span>TAREK EMAD / CAIRO</span><span>LET&apos;S TALK</span></div>
    <p className={styles.roleLine} data-contact-role>{ROLE_LINE}</p>
    <h1 id="contact-title" className={styles.heading}><span data-contact-line><Scramble text="GOT A BRAND THAT" delay={100} /></span><span data-contact-line><Scramble text="NEEDS A PULSE?" delay={180} /></span></h1>
    <div className={styles.lower} data-contact-lower>
      <div className={styles.configurator} data-contact-configurator data-contact-body>
        <fieldset className={styles.group} data-contact-group>
          <legend>01 / WHAT ARE WE MAKING</legend>
          <div className={styles.chips} data-contact-chips>{disciplines.map(value => <label key={value} className={styles.chip} data-contact-chip data-selected={discipline === value} onMouseEnter={event => scrambleLabel(event.currentTarget)} onFocusCapture={event => scrambleLabel(event.currentTarget)}><input type="radio" name="discipline" value={value} aria-label={value} checked={discipline === value} onChange={() => setDiscipline(value)} /><span className={styles.chipMark} aria-hidden="true">{discipline === value ? "✓" : "+"}</span><span data-scramble-label={value} aria-hidden="true">{value}</span></label>)}</div>
        </fieldset>
        <fieldset className={styles.group} data-contact-group>
          <legend>02 / WHEN</legend>
          <div className={styles.chips} data-contact-chips>{timings.map(value => <label key={value} className={styles.chip} data-contact-chip data-selected={timing === value} onMouseEnter={event => scrambleLabel(event.currentTarget)} onFocusCapture={event => scrambleLabel(event.currentTarget)}><input type="radio" name="timing" value={value} aria-label={value} checked={timing === value} onChange={() => setTiming(value)} /><span className={styles.chipMark} aria-hidden="true">{timing === value ? "✓" : "+"}</span><span data-scramble-label={value} aria-hidden="true">{value}</span></label>)}</div>
        </fieldset>
        <div className={styles.brief} data-contact-brief aria-live="polite" aria-atomic="true"><span>YOUR SUBJECT</span><p data-contact-subject>{subject}</p></div>
      </div>
      <div className={styles.emailArea} data-contact-email-area data-contact-body>
        <a href={site.instagram} target="_blank" rel="noreferrer" className={styles.primaryContact} data-contact-primary><span>START A</span><span>CONVERSATION <i aria-hidden="true">↗</i></span><small>INSTAGRAM / @tarq____01</small></a>
        <div className={styles.emailPreview} data-contact-email-preview>
          <span className={styles.emailLabel} data-contact-email-label>EMAIL PREVIEW / ADDRESS AWAITING CONFIRMATION</span>
          <a ref={address} href={mailto} className={styles.email} data-contact-address aria-label={`Preview email to ${site.contactEmail}; address awaiting confirmation`} onMouseEnter={event => scrambleLabel(event.currentTarget)} onFocus={event => scrambleLabel(event.currentTarget)}><span data-scramble-label={site.contactEmail} aria-hidden="true">{site.contactEmail}</span></a>
          <div className={styles.actions} data-contact-actions><a href={mailto} data-testid="write-me">PREVIEW EMAIL <span aria-hidden="true">↗</span></a><button type="button" onClick={copyAddress}>COPY ADDRESS <span aria-hidden="true">+</span></button></div>
          <p className={styles.copyStatus} data-contact-copy-status role="status">{copyStatus || ""}</p>
        </div>
      </div>
    </div>
    <p className={styles.availability} data-contact-availability><span className="availability-chip"><i aria-hidden="true" />ASK FOR CURRENT DATES</span><span>PROJECTS / CAMPAIGNS / COLLABORATIONS</span><time dateTime="2026-12-13">UPDATED 13 DEC 2026</time></p>
  </section>;
}

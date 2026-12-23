"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ROLE_LINE, site } from "@/lib/config";
import styles from "./contact-configurator.module.css";

const choices = [
  { name: "discipline", title: "01 / PROJECT TYPE", options: ["AI CREATION", "UI/UX", "WEBSITE", "BRAND IDENTITY", "FILM & REELS", "SOMETHING ELSE"] },
  { name: "timing", title: "02 / WHEN (OPTIONAL)", options: ["ASAP", "IN 1–3 MONTHS", "JUST EXPLORING"] },
] as const;

function makeDraft(type: string, timing: string, fields?: FormData) {
  const read = (key: string) => String(fields?.get(key) ?? "").trim();
  const subject = [type || "A new idea", timing].filter(Boolean).join(" / ");
  const body = [
    "Hi Tarek,", "",
    "I'd like to talk about " + (type ? type.toLowerCase() : "a new project") + ".",
    ...(timing ? ["Timing: " + timing.toLowerCase() + "."] : []),
    ...(read("budget") ? ["Budget: " + read("budget")] : []),
    "", read("message") || "The idea:", "", read("name"), read("email"),
  ].join("\r\n");
  return {
    subject, body,
    href: "mailto:" + site.contactEmail + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body),
  };
}

export function ContactConfigurator() {
  const address = useRef<HTMLAnchorElement>(null);
  const messageCopy = useRef<HTMLTextAreaElement>(null);
  const [selected, setSelected] = useState({ discipline: "", timing: "" });
  const [copyStatus, setCopyStatus] = useState("");
  const [manualCopy, setManualCopy] = useState("");
  const copyTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const draft = makeDraft(selected.discipline, selected.timing);

  useEffect(() => () => clearTimeout(copyTimer.current), []);
  useEffect(() => {
    if (manualCopy) {
      messageCopy.current?.focus();
      messageCopy.current?.select();
    }
  }, [manualCopy]);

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

  function compose(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    for (const key of ["name", "message"]) {
      if (!String(fields.get(key)).trim()) {
        const input = form.elements.namedItem(key) as HTMLInputElement | HTMLTextAreaElement;
        input.setCustomValidity(key === "name" ? "Enter your name." : "Write a short message.");
        input.reportValidity();
        return;
      }
    }
    const mail = makeDraft(String(fields.get("discipline") || ""), String(fields.get("timing") || ""), fields);
    // A reviewable copy also works if the device has no mail handler.
    setManualCopy("To: " + site.contactEmail + "\nSubject: " + mail.subject + "\n\n" + mail.body);
    window.location.href = mail.href;
  }

  return <section id="contact-scroll" className={styles.contact} aria-labelledby="contact-title" data-reading="contact">
    <div className={styles.header}>
      <div>
        <div className={styles.eyebrow} data-contact-eyebrow>TAREK EMAD / CAIRO</div>
        <p className={styles.roleLine} data-contact-role>{ROLE_LINE}</p>
        <h1 id="contact-title" className={styles.heading} aria-label="GOT A BRAND THAT NEEDS A PULSE?"><span data-contact-line>GOT A BRAND THAT</span><span data-contact-line>NEEDS A PULSE?</span></h1>
      </div>
      <div className={styles.signal} aria-hidden="true">{Array.from({length: 25}, (_, i) => <i key={i} style={{ height: (10 + 81 * Math.pow(Math.cos(i * .39), 2) * Math.sin(i * Math.PI / 24)) + "%", animationDelay: -i * .112 + "s" }} />)}</div>
    </div>
    <a className={styles.cue} href="#contact-name">WRITE A BRIEF <span aria-hidden="true">↓</span></a>
    <form className={styles.lower} data-contact-lower method="post" action={"mailto:" + site.contactEmail} encType="text/plain" onSubmit={compose} onInput={event => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) event.target.setCustomValidity("");
      if (manualCopy) setManualCopy("");
    }} aria-label="Project brief" aria-describedby="contact-method">
      <div className={styles.configurator} data-contact-configurator data-contact-body>
        {choices.map(({ name, title, options }) => <fieldset key={name} className={styles.group} data-contact-group>
          <legend>{title}</legend>
          <div className={styles.chips} data-contact-chips>{options.map(value => <label key={value} className={styles.chip} data-contact-chip data-selected={selected[name] === value}>
            <input type="radio" name={name} value={value} required={name === "discipline"} aria-label={value} checked={selected[name] === value} onChange={() => setSelected(current => ({ ...current, [name]: value }))} />
            <span className={styles.chipMark} aria-hidden="true">{selected[name] === value ? "✓" : "+"}</span><span data-scramble-label={value} aria-hidden="true">{value}</span>
          </label>)}</div>
        </fieldset>)}
        <div className={styles.brief} data-contact-brief aria-live="polite" aria-atomic="true"><span>YOUR SUBJECT</span><p key={draft.subject} data-contact-subject>{draft.subject}</p></div>
      </div>
      <div className={styles.fields} data-contact-body>
        <label className={styles.field} data-contact-field>NAME<input id="contact-name" name="name" required autoComplete="name" maxLength={100} dir="auto" /></label>
        <label className={styles.field} data-contact-field>EMAIL<input name="email" type="email" required autoComplete="email" maxLength={254} /></label>
        <label className={styles.field} data-contact-field>BUDGET (OPTIONAL)<input name="budget" placeholder="Amount and currency, or still deciding" maxLength={90} dir="auto" /></label>
        <label className={styles.field} data-contact-field>MESSAGE<textarea name="message" rows={3} required maxLength={1000} placeholder="What do you want to make?" dir="auto" /></label>
        <p id="contact-method" className={styles.method}>Opens a draft to {site.contactEmail} in your email app. Review it there and send it yourself.</p>
        <button type="submit" className={styles.compose}>OPEN EMAIL DRAFT <span aria-hidden="true">↗</span></button>
        {manualCopy && <label className={styles.field} data-contact-field>NO EMAIL APP? COPY YOUR DRAFT<textarea ref={messageCopy} readOnly rows={6} value={manualCopy} onFocus={e => e.currentTarget.select()} /></label>}
      </div>
    </form>
    <div className={styles.emailArea} data-contact-email-area data-contact-body>
      <div className={styles.emailPreview} data-contact-email-preview>
        <span className={styles.emailLabel} data-contact-email-label>DIRECT EMAIL</span>
        <a ref={address} href={"mailto:" + site.contactEmail} className={styles.email} data-contact-address aria-label={"Email " + site.contactEmail}>{site.contactEmail}</a>
        <div className={styles.actions} data-contact-actions><a href={draft.href} data-testid="write-me">WRITE EMAIL <span aria-hidden="true">↗</span></a><button type="button" onClick={copyAddress}>COPY ADDRESS <span aria-hidden="true">+</span></button></div>
        <p className={styles.copyStatus} data-contact-copy-status role="status">{copyStatus}</p>
      </div>
      <a href={site.instagram} target="_blank" rel="noreferrer" className={styles.primaryContact} data-contact-primary>START A CONVERSATION <i aria-hidden="true">↗</i><small>INSTAGRAM / @tarq____01</small></a>
    </div>
    <p className={styles.availability} data-contact-availability><span className="availability-chip"><i aria-hidden="true" />ASK FOR CURRENT DATES</span><span>PROJECTS / CAMPAIGNS / COLLABORATIONS</span><time dateTime="2026-12-13">UPDATED 13 DEC 2026</time></p>
  </section>;
}

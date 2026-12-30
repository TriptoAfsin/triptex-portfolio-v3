"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Icon } from "@/components/site/icons";
import { checkNote, readNote, TOPICS, type ContactField, type ContactNote } from "@/lib/contact";

type Wrong = Partial<Record<ContactField, string>>;

const mailto = (email: string, n: ContactNote) =>
  `mailto:${email}?subject=${encodeURIComponent(`About ${n.topic}`)}&body=${encodeURIComponent(`${n.text}\n\n${n.name}`)}`;

/** The tick or exclamation mark beside a result. */
const Badge = ({ ok }: { ok: boolean }) => (
  <span className="ct-badge" aria-hidden="true"><svg viewBox="0 0 24 24"><path pathLength={1} d={ok ? "m6.5 12.5 3.8 3.8 7.2-8.3" : "M12 6.5v6.6"} />{!ok && <path d="M12 17.2v.01" />}</svg></span>
);

/** A short letter with gaps. Sending never blocks the page, and a failed note stays where it was typed. */
export function ContactForm({ email }: { email: string }) {
  const [state, setState] = useState<"idle" | "sending" | "failed" | "sent">("idle");
  const [note, setNote] = useState<ContactNote>({ topic: TOPICS[0], name: "", email: "", text: "" });
  const [wrong, setWrong] = useState<Wrong>({});
  const form = useRef<HTMLFormElement>(null), done = useRef<HTMLDivElement>(null);
  useEffect(() => { if (state === "sent") done.current?.focus({ preventScroll: true }); }, [state]);

  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "sending") return;
    const data = new FormData(e.currentTarget), n = readNote(data), found = checkNote(n);
    setWrong(found); setNote(n);
    const first = (["name", "text", "email"] as const).find(k => found[k]);
    if (first) { form.current?.querySelector<HTMLElement>(`[name=${first}]`)?.focus(); return; }
    setState("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", body: data, headers: { Accept: "application/json" }, signal: AbortSignal.timeout(12_000) });
      setState(res.ok ? "sent" : "failed");
    } catch { setState("failed"); }
  }

  if (state === "sent") return (
    <div className="ct-note ct-sent" ref={done} tabIndex={-1} role="status">
      <Badge ok />
      <div><b>Got it, {note.name.split(/\s+/)[0]}.</b>
      <p>Your note is with me. I&apos;ll write back to {note.email}, usually within a day.</p>
      <button type="button" onClick={() => { setNote({ topic: TOPICS[0], name: "", email: "", text: "" }); setState("idle"); }}>Write another</button></div>
    </div>
  );

  const flag = (k: ContactField) => ({
    name: k, "aria-invalid": Boolean(wrong[k]), "aria-describedby": wrong[k] ? `ct-${k}` : undefined,
    onInput: () => { if (wrong[k]) setWrong(w => ({ ...w, [k]: undefined })); },
  });
  const errors = (["name", "text", "email"] as const).filter(k => wrong[k]);
  return (
    <form ref={form} className="ct-form" action="/api/contact" method="post" onSubmit={send} noValidate>
      <div className="letter">
        Hi Tripto, I&apos;m <span className="gap"><input {...flag("name")} aria-label="Your name" placeholder="your name" autoComplete="name" defaultValue={note.name} />.</span>
        {" "}I&apos;d like to talk about <span className="gap"><select name="topic" aria-label="Topic" defaultValue={note.topic}>{TOPICS.map(t => <option key={t}>{t}</option>)}</select><Icon id="i-chev" /></span>
        {" "}<textarea {...flag("text")} rows={1} aria-label="Your message" placeholder="Here's the short version..." defaultValue={note.text} />
        {" "}You can write back to me at <span className="gap"><input {...flag("email")} type="email" aria-label="Your email" placeholder="your email" autoComplete="email" defaultValue={note.email} />.</span>
      </div>
      <input className="ct-hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {errors.map(k => <p className="ct-err" id={`ct-${k}`} key={k}>{wrong[k]}</p>)}
      {state === "failed" && <div className="ct-note ct-fail" role="alert"><Badge ok={false} /><div><b>That didn&apos;t go through, sorry.</b><p>Your note is still here. Try again, or <a href={mailto(email, note)}>send it by email</a>.</p></div></div>}
      <button className="chip pri ct-send" aria-disabled={state === "sending"} aria-busy={state === "sending"}>{state === "sending" ? "Sending" : "Send the note"}</button>
      <p className="ct-ai">I use software, including AI, to help me sort notes. I read every one myself.</p>
    </form>
  );
}

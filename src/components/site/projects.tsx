"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import type { Project } from "@/data/site";
import { Icon } from "./icons";
import { closeDialog, onCancelAnimated } from "./close-dialog";

const OpenProject = createContext<(key: string) => void>(() => {});

function AppIcon({ p, size, className }: { p: Project; size: number; className?: string }) {
  return p.icon ? <Image className={className} src={p.icon} alt="" width={size} height={size} sizes={`${size}px`} /> : <Icon id="i-layers" />;
}

/** Holds the one project dialog and its lightbox, so any section inside can open a project by key. */
export function ProjectDialogs({ projects, children }: { projects: Project[]; children: React.ReactNode }) {
  const dlg = useRef<HTMLDialogElement>(null);
  const box = useRef<HTMLDialogElement>(null);
  const swipe = useRef<number | null>(null);
  const [p, setP] = useState<Project | null>(null);
  const [n, setN] = useState(0);
  const shot = p?.shots[n];

  function open(key: string) {
    const next = projects.find(x => x.key === key); if (!next) return;
    setP(next); setN(0);
    dlg.current?.showModal();
  }
  const step = (by: number) => { if (p?.shots.length) setN(i => (i + by + p.shots.length) % p.shots.length); };

  return (
    <OpenProject.Provider value={open}>
      {children}

      <dialog ref={dlg} className="wk prj" aria-labelledby="prj-title" onClose={e => { if (e.target === dlg.current) setP(null); }} onCancel={onCancelAnimated} onClick={e => { if (e.target === dlg.current) closeDialog(dlg.current); }}>
        {p && (
          <>
            <div className="wk-h">
              {p.icon && <AppIcon p={p} size={42} className="wi" />}
              <div><h3 id="prj-title">{p.name}</h3><p>{p.kind}</p></div>
              <span className="bdg" aria-label={`${p.stars} stars on GitHub`}><Icon id="i-star" fill />{p.stars}</span>
              <button className="wk-x" type="button" aria-label="Close project" onClick={() => closeDialog(dlg.current)}><Icon id="i-x" /></button>
            </div>
            <div className="wk-b" tabIndex={0} role="group" aria-label={`About ${p.name}`}>
              {shot && (
                <button className="shot" type="button" aria-label={`Open full screen: ${shot.alt}`} onClick={() => box.current?.showModal()}>
                  <Image key={shot.src} src={shot.src} alt={`${p.name}: ${shot.alt}`} width={shot.w} height={shot.h} sizes="(max-width: 860px) 94vw, 820px" />
                  <span><Icon id="i-expand" />View full screen</span>
                </button>
              )}
              {p.shots.length > 1 && (
                <div className="th" role="group" aria-label="Screenshots">
                  {p.shots.map((s, i) => <button key={s.src} type="button" aria-pressed={i === n} aria-label={s.alt} onClick={() => setN(i)}><Image src={s.src} alt="" width={184} height={120} sizes="92px" /></button>)}
                </div>
              )}
              <div className="ab">
                <p>{p.text}</p>
                <div>
                  {p.site && <a className="chip pri" href={p.site} target="_blank" rel="noopener"><Icon id="i-globe" />Visit site</a>}
                  <a className={`chip${p.site ? "" : " pri"}`} href={p.url} target="_blank" rel="noopener"><Icon id="i-gh" fill />GitHub</a>
                </div>
              </div>
              <ul className="fe">{p.features.map(f => <li key={f}><Icon id="i-check" /><span>{f}</span></li>)}</ul>
              <div className="tags">{p.stack.map(t => <span className="tag" key={t}>{t}</span>)}</div>
            </div>
          </>
        )}
      </dialog>

      <dialog ref={box} className="lb" aria-label="Screenshot, full screen" onCancel={onCancelAnimated}
        onClick={e => { if (!(e.target as Element).closest("button, img")) closeDialog(box.current); }}
        onKeyDown={e => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
        {p && shot && (
          <>
            <header><span>{p.name}: {shot.alt}</span><button className="b" type="button" aria-label="Close full screen" onClick={() => closeDialog(box.current)}><Icon id="i-x" /></button></header>
            <figure onPointerDown={e => { swipe.current = e.pointerType === "touch" && e.isPrimary ? e.clientX : null; }}
              onPointerCancel={() => { swipe.current = null; }}
              onPointerUp={e => { const from = swipe.current; swipe.current = null; if (from !== null && Math.abs(e.clientX - from) > 48) step(e.clientX < from ? 1 : -1); }}>
              <Image key={shot.src} src={shot.src} alt={`${p.name}: ${shot.alt}`} width={shot.w} height={shot.h} sizes="100vw" draggable={false} />
            </figure>
            <footer>
              {p.shots.length > 1 && <button className="b" type="button" aria-label="Previous screenshot" onClick={() => step(-1)}><Icon id="i-left" /></button>}
              <span aria-live="polite">{n + 1} of {p.shots.length}</span>
              {p.shots.length > 1 && <button className="b" type="button" aria-label="Next screenshot" onClick={() => step(1)}><Icon id="i-right" /></button>}
            </footer>
          </>
        )}
      </dialog>
    </OpenProject.Provider>
  );
}

/** Small cards: icon, name, what it is, stars. Everything else is in the dialog. */
export function ProjectCards({ projects }: { projects: Project[] }) {
  const open = useContext(OpenProject);
  return (
    <ul className="pc">
      {projects.map(p => (
        <li key={p.key}>
          <button type="button" aria-haspopup="dialog" onClick={() => open(p.key)}>
            <span className="ai2"><AppIcon p={p} size={44} /></span>
            <span className="nm"><b>{p.name}</b><small>{p.short}</small></span>
            <span className="n"><Icon id="i-star" fill />{p.stars}<span className="sr-only"> stars</span></span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/** App dock in the Rust tile; each icon opens its project. */
export function Dock({ apps }: { apps: Project[] }) {
  const open = useContext(OpenProject);
  const [up, setUp] = useState(-1);
  const [over, setOver] = useState(false);
  // a small wave along the dock every few seconds; it settles as soon as the mouse is over it
  useEffect(() => {
    if (over || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setTimeout(() => setUp(x => x + 1 < apps.length ? x + 1 : -1), up < 0 ? 4200 : 150);
    return () => clearTimeout(id);
  }, [up, over, apps.length]);
  return (
    <div className="dk" onPointerEnter={() => { setOver(true); setUp(-1); }} onPointerLeave={() => setOver(false)}>
      {apps.map((p, i) => (
        <button key={p.key} type="button" aria-haspopup="dialog" aria-label={`Open ${p.name}`} data-tip={p.name} className={i === up ? "up" : undefined} onClick={() => open(p.key)}><AppIcon p={p} size={42} /></button>
      ))}
    </div>
  );
}

import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/data/site";
import { Icon } from "./icons";
import { Dock } from "./projects";
import { Chat, Dial, Layers, Notes, PlayTile, Tiles } from "./tile-motion";

const css = (v: Record<string, string | number>) => v as React.CSSProperties;

// The file grid: 72 squares that fade in 12 scattered groups, so the browser animates 12 layers and not 72.
const KEPT = [23, 48];
const FADES = Array.from({ length: 12 }, (_, g) => Array.from({ length: 72 }, (_, i) => i).filter(i => !KEPT.includes(i) && Math.floor((i * 37) % 72 / 6) === g));

/** Tech logo on a small plate. Single-colour marks are masked so they follow the theme, or take `tint`. */
function Logo({ file, name, mono = false, tint }: { file: string; name: string; mono?: boolean; tint?: string }) {
  return (
    <span className="lg" title={name}>
      {mono ? <i className="mk" role="img" aria-label={name} style={css({ "--m": `url(/tech/${file}.svg)`, ...(tint ? { color: tint } : {}) })} />
        : <Image src={`/tech/${file}.svg`} alt={name} width={20} height={20} unoptimized />}
    </span>
  );
}

const LAYERS: { name: string; icon: React.ReactNode; logos: React.ComponentProps<typeof Logo>[] }[] = [
  { name: "Frontend", icon: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M9 20h6M12 16v4" /></>,
    logos: [{ file: "next", name: "Next.js", mono: true }, { file: "react", name: "React" }, { file: "typescript-icon", name: "TypeScript" }] },
  { name: "Backend", icon: <path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" />,
    logos: [{ file: "bun", name: "Bun" }, { file: "go", name: "Go" }, { file: "rust", name: "Rust", mono: true, tint: "#e07a4b" }, { file: "python", name: "Python" }] },
  { name: "AI", icon: <path d="M11 4c.8 4.6 2.4 6.2 7 7-4.6.8-6.2 2.4-7 7-.8-4.6-2.4-6.2-7-7 4.6-.8 6.2-2.4 7-7ZM19 15.5c.3 1.7.8 2.2 2.5 2.5-1.7.3-2.2.8-2.5 2.5-.3-1.7-.8-2.2-2.5-2.5 1.7-.3 2.2-.8 2.5-2.5Z" />,
    logos: [{ file: "claude", name: "Claude" }, { file: "openai", name: "OpenAI", mono: true }, { file: "mcp", name: "Model Context Protocol", mono: true }] },
  { name: "Database", icon: <><ellipse cx="12" cy="6" rx="8" ry="3" /><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" /></>,
    logos: [{ file: "postgresql", name: "PostgreSQL" }, { file: "redis", name: "Redis" }] },
];

const NOTEBOT = ["nb-notes.svg", "nb-lab.svg", "nb-syllabus.svg", "nb-qbank.svg", "nb-results.svg", "nb-gpt.webp"];

const NOTES = [
  { logo: <Logo file="forms" name="Google Forms" mono tint="#8b6cd9" />, title: "New request", text: "A form comes in" },
  { logo: <Logo file="n8n" name="n8n" mono tint="#ea4b71" />, title: "Sorted", text: "n8n finds the owner" },
  { logo: <Logo file="slack-icon" name="Slack" />, title: "Team notified", text: "Posted in Slack" },
];

const REVIEW = [
  ["Password saved in the code", "Moved to a secret store"],
  ["Admin page open to anyone", "Sign-in and roles required"],
  ["Four copies of one function", "One copy, with a test"],
];

const DOCK = ["plugged", "kitab", "porter", "turbo", "dev"];

/** Eight tiles in mixed sizes, each with its own picture. */
export function WhatIDo({ projects }: { projects: Project[] }) {
  const apps = DOCK.flatMap(k => projects.find(p => p.key === k) ?? []);
  return (
    <Tiles>
      <PlayTile className="bt w fo" lean>
        <div className="bv">
          <div className="gr">
            <i className="rg" aria-hidden="true" /><i className="rg" aria-hidden="true" />
            <Image className="np" src="/projects/nb-phone.webp" alt="NoteBot on a phone, with notes, lab reports and question banks" width={420} height={909} sizes="164px" />
            {NOTEBOT.map((f, k) => <Image key={f} className={`po p${k}`} style={css({ "--k": k })} src={`/tech/${f}`} alt="" width={58} height={58} unoptimized />)}
          </div>
        </div>
        <div className="tx"><h3>Founder</h3><p>I started BUTEX NoteBot in 2018. Eight years on, I still build it and run it.</p><p className="fig"><b data-count="4.7">4.7M+</b> requests served</p></div>
      </PlayTile>

      <article className="bt ai"><div className="bv"><Chat /></div><div className="tx"><h3>AI-native software</h3><p>Products that people enjoy and their agents can call.</p></div></article>

      <article className="bt ru">
        <div className="bv"><Dock apps={apps} /><span className="rb"><i className="mk" style={css({ "--m": "url(/tech/rust.svg)" })} aria-hidden="true" />Built with Rust</span></div>
        <div className="tx"><h3>Desktop apps in Rust</h3><p>Small, fast tools for Windows, macOS and Linux. All open source.</p></div>
      </article>

      <PlayTile className="bt w fs">
        <Layers layers={LAYERS.map(l => ({
          name: l.name,
          plate: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{l.icon}</svg>,
          logos: l.logos.map(x => <Logo key={x.name} {...x} />),
        }))} />
        <div className="tx"><h3>Full-stack</h3><p>From the first screen to the last query, with AI in between.</p></div>
      </PlayTile>

      <article className="bt pe">
        <div className="bv"><div className="fg" aria-hidden="true"><div>
          {Array.from({ length: 72 }, (_, i) => <i key={i} className={KEPT.includes(i) ? "on" : undefined} />)}
          {FADES.map((cells, g) => <span key={g} style={css({ "--g": g })}>{cells.map(i => <span key={i} style={{ gridArea: `${Math.floor(i / 18) + 1} / ${i % 18 + 1}` }} />)}</span>)}
        </div><p><span>2,043 files</span><b>58 files</b></p></div></div>
        <div className="tx"><h3>Product engineering</h3><p>Scope it, cut it, ship it. One rewrite took 2,043 files down to 58.</p></div>
      </article>

      <article className="bt"><div className="bv"><Dial><span><b>2.1M</b>requests last year</span></Dial></div><div className="tx"><h3>Built to scale</h3><p>NoteBot runs around the clock, and I&apos;m the one on call.</p></div></article>

      <article className="bt au">
        <div className="bv"><Notes items={NOTES.map(x => <Fragment key={x.title}>{x.logo}<span><b>{x.title}</b>{x.text}</span></Fragment>)} /></div>
        <div className="tx"><h3>Automation</h3><p>Bots and workflows that take repetitive work off a team.</p></div>
      </article>

      <article className="bt w3 co">
        <div className="bv">
          <div className="df" aria-hidden="true">
            <p className="dh"><Icon id="i-search" /><span>Review of a vibe-coded app</span></p>
            {REVIEW.map(([bad, good], k) => <p className="dl" key={bad} style={css({ "--k": k })}><s>{bad}</s><span><Icon id="i-check" />{good}</span></p>)}
          </div>
        </div>
        <div className="tx"><h3>Consulting</h3><p>Advice on product, architecture and security. I also clean up vibe-coded apps, so the slop is gone before your users find it.</p><Link className="chip pri cta" href="/#contact">Tell me about your app<Icon id="i-right" /></Link></div>
      </article>
    </Tiles>
  );
}

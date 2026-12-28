"use client";

import { useEffect, useRef, useState } from "react";
import { Icon } from "./icons";

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Mouse only. A finger "enters" and "leaves" in one tap and also while scrolling, so touch is handled as a click instead. */
const mouse = (run: (e: PointerEvent) => void) => (e: Event) => { if ((e as PointerEvent).pointerType === "mouse") run(e as PointerEvent); };

/** The tile grid. Handles taps for tiles that have no script of their own: Founder pops, files ripple, a review line lights up. */
export function Tiles({ children }: { children: React.ReactNode }) {
  const flash = (el: Element, ms: number) => { el.classList.add("tap"); setTimeout(() => el.classList.remove("tap"), ms); };
  const onClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const at = e.target as Element, card = at.closest(".bt");
    if (!card || at.closest("a, button")) return;
    if (card.matches(".fo")) flash(card, 900);
    const line = at.closest("p.dl"); if (line) flash(line, 1400);
    if (card.matches(".pe") && !reduced()) {
      card.querySelectorAll(".fg i").forEach(c => {
        const r = c.getBoundingClientRect(), far = Math.hypot(r.x + r.width / 2 - e.clientX, r.y + r.height / 2 - e.clientY);
        c.animate([{ opacity: 0 }, { opacity: .95, offset: .25 }, { opacity: 0 }], { duration: 800, delay: far * 2.6, easing: "ease-out", pseudoElement: "::after" });
      });
    }
  };
  return <div className="bn" onClick={onClick}>{children}</div>;
}

/** True while the card is on screen and the tab is visible, so loops only run when someone can see them. */
function watch(card: Element, change: (seen: boolean) => void) {
  let inView = false;
  const sync = () => change(inView && !document.hidden);
  const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); });
  io.observe(card); document.addEventListener("visibilitychange", sync);
  return () => { io.disconnect(); document.removeEventListener("visibilitychange", sync); };
}

/**
 * A tile whose picture plays once when it scrolls into view. Until the script runs, and for reduced motion,
 * the finished picture is shown. `lean` lets it drift with the mouse. A `[data-count]` inside counts up.
 */
export function PlayTile({ className, lean = false, children }: { className: string; lean?: boolean; children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current; if (!el || reduced()) return;
    let raf = 0;
    const play = () => {
      el.classList.add("play");
      const num = el.querySelector<HTMLElement>("[data-count]"); if (!num) return;
      const to = Number(num.dataset.count), from = performance.now();
      const frame = (t: number) => {
        const k = Math.min(1, Math.max(0, (t - from) / 1300));
        num.textContent = `${(to * (1 - (1 - k) ** 4)).toFixed(1)}M+`;
        if (k < 1) raf = requestAnimationFrame(frame);
      };
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); play(); } }, { threshold: .35 });
    el.classList.add("mv"); io.observe(el);
    // -1 to 1 on each axis, read by the CSS
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", ((e.clientX - r.left) / r.width * 2 - 1).toFixed(3));
      el.style.setProperty("--my", ((e.clientY - r.top) / r.height * 2 - 1).toFixed(3));
    };
    const rest = () => { el.style.removeProperty("--mx"); el.style.removeProperty("--my"); };
    if (lean) { el.addEventListener("pointermove", move); el.addEventListener("pointerleave", rest); }
    return () => { cancelAnimationFrame(raf); io.disconnect(); el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", rest); el.classList.remove("mv", "play"); };
  }, [lean]);
  return <article ref={ref} className={className}>{children}</article>;
}

const CHATS = [
  ["What's overdue this week?", "list_tasks", "Three things. Two are yours."],
  ["Book a room for Sunday", "create_booking", "Done. Sunday at 10."],
  ["Sum up this contract", "read_document", "Here are the five key points."],
  ["Refund the last order", "issue_refund", "Ready. Shall I send it?"],
];

/** How long each step stays before the next: nothing, question, tool call, answer. */
const STEPS = [420, 800, 900, 3600];

/** Question, tool call, answer, one after the other. Hovering or tapping the card fades to the next example. */
export function Chat() {
  const [i, setI] = useState(0);
  const [step, setStep] = useState(3);
  const [seen, setSeen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const card = ref.current?.closest(".bt"); if (!card) return;
    // passing over with the mouse only moves on a finished example; a tap always does
    const enter = mouse(() => setStep(s => s === 3 ? 0 : s)), next = () => setStep(0);
    card.addEventListener("pointerenter", enter); card.addEventListener("click", next);
    const stop = watch(card, setSeen);
    return () => { card.removeEventListener("pointerenter", enter); card.removeEventListener("click", next); stop(); };
  }, []);
  useEffect(() => {
    if (step === 3 && (!seen || reduced())) return;
    const id = setTimeout(() => { if (step === 0) setI(x => (x + 1) % CHATS.length); setStep((step + 1) % 4); }, STEPS[step]);
    return () => clearTimeout(id);
  }, [step, seen]);
  const [q, tool, a] = CHATS[i];
  const cls = (n: number) => step >= n ? "nd" : "nd off";
  return (
    <div className="ch" ref={ref} aria-hidden="true">
      <span className={cls(1)}>{q}</span>
      <span className={cls(2)}><Icon id="i-zap" />{tool}</span>
      <span className={cls(3)}>{a}</span>
    </div>
  );
}

/** The four layers. They light in turn. Pointing at one holds it lit until the pointer leaves; tapping one holds it for 4s. */
export function Layers({ layers }: { layers: { name: string; plate: React.ReactNode; logos: React.ReactNode }[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState(-1);
  const [held, setHeld] = useState(false);
  const [run, setRun] = useState(false);
  useEffect(() => {
    const card = ref.current?.closest(".bt"); if (!card || reduced()) return;
    return watch(card, setRun);
  }, []);
  useEffect(() => {
    if (!run || held) return;
    const id = setTimeout(() => setAt(x => (x + 1) % layers.length), at < 0 ? 1300 : 1900);
    return () => clearTimeout(id);
  }, [run, held, at, layers.length]);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  const hold = (k: number) => (e: React.PointerEvent) => { if (e.pointerType === "mouse") { setAt(k); setHeld(true); } };
  const tap = (k: number) => () => {
    setAt(k); if (matchMedia("(hover: hover)").matches) return;
    setHeld(true); clearTimeout(timer.current); timer.current = window.setTimeout(() => setHeld(false), 4000);
  };
  const on = (k: number) => k === at ? "on" : undefined;
  return (
    <div className={`bv${at >= 0 ? " lit" : ""}`} ref={ref} onPointerLeave={e => { if (e.pointerType === "mouse") setHeld(false); }}>
      <div className="iso" aria-hidden="true">
        {layers.map((l, k) => <i key={l.name} className={on(k)} style={{ ["--k" as string]: k }} onPointerEnter={hold(k)} onClick={tap(k)}>{l.plate}</i>)}
      </div>
      <ul className="lr">{layers.map((l, k) => <li key={l.name} className={on(k)} style={{ ["--k" as string]: k }} onPointerEnter={hold(k)} onClick={tap(k)}><b className="sr-only">{l.name}</b><span>{l.logos}</span></li>)}</ul>
    </div>
  );
}

/** Ring of ticks with a light that sweeps round it. Over the card, the light eases to the pointer and follows it; a tap calls it over for a moment. Drawn on a canvas: as elements, the browser restyled every tick on every frame. */
export function Dial({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current, card = el?.closest<HTMLElement>(".bt"); if (!el || !card) return;
    const cv = el.querySelector("canvas")!, c = cv.getContext("2d")!;
    let rest = "", lit = "";
    const draw = () => {
      c.clearRect(0, 0, 146, 146); c.lineWidth = 1.8; c.lineCap = "round";
      for (let i = 0; i < 60; i++) {
        const a = i * Math.PI / 30, x = Math.sin(a), y = -Math.cos(a), off = Math.abs((i * 6 - at) % 360 + 540) % 360 - 180, glow = Math.max(0, 1 - Math.abs(off) / (off < 0 ? 130 : 72));
        c.beginPath(); c.moveTo(73 + x * 60, 73 + y * 60); c.lineTo(73 + x * 71.5, 73 + y * 71.5);
        c.strokeStyle = rest; c.globalAlpha = .75; c.stroke();
        if (glow) { c.strokeStyle = lit; c.globalAlpha = glow; c.stroke(); }
      }
    };
    const setup = () => {
      const css = getComputedStyle(el), scale = Math.min(3, devicePixelRatio * el.getBoundingClientRect().width / el.offsetWidth || 1);
      cv.width = cv.height = Math.round(146 * scale); c.setTransform(scale, 0, 0, scale, 0, 0);
      rest = css.getPropertyValue("--h2"); lit = css.getPropertyValue("--viz"); draw();
    };
    let at = 120, speed = 0, target: number | null = null, raf = 0, last = 0;
    const still = reduced();
    const frame = (t: number) => {
      const dt = Math.min(.05, (t - last) / 1000); last = t;
      // speed itself is eased, so the light slows into the pointer and picks up again after it
      const want = target === null ? 60 : (((target - at) % 360 + 540) % 360 - 180) * 5;
      speed += (want - speed) * Math.min(1, dt * 7);
      at += speed * dt;
      draw();
      raf = requestAnimationFrame(frame);
    };
    let timer = 0;
    const aim = (e: MouseEvent) => {
      const r = el.getBoundingClientRect();
      target = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180 / Math.PI + 90;
    };
    const move = mouse(aim), leave = mouse(() => { target = null; });
    const tap = (e: Event) => { if (matchMedia("(hover: hover)").matches) return; aim(e as MouseEvent); clearTimeout(timer); timer = window.setTimeout(() => { target = null; }, 1800); };
    setup();
    const theme = new MutationObserver(setup); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    addEventListener("resize", setup);
    const stop = still ? () => {} : watch(card, seen => { cancelAnimationFrame(raf); if (seen) { last = performance.now(); raf = requestAnimationFrame(frame); } });
    card.addEventListener("pointermove", move); card.addEventListener("pointerleave", leave); card.addEventListener("click", tap);
    return () => { cancelAnimationFrame(raf); clearTimeout(timer); stop(); theme.disconnect(); removeEventListener("resize", setup); card.removeEventListener("click", tap); card.removeEventListener("pointermove", move); card.removeEventListener("pointerleave", leave); };
  }, []);
  return (
    <div className="dial" ref={ref}>
      <canvas aria-hidden="true" />
      {children}
    </div>
  );
}

/** A stack of notifications. The front one moves to the back every 3s; hovering the card spreads them out, and a tap opens or closes them. */
export function Notes({ items }: { items: React.ReactNode[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [front, setFront] = useState(0);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const card = ref.current?.closest(".bt"); if (!card) return;
    const on = mouse(() => setOpen(true)), off = mouse(() => setOpen(false));
    const tap = () => { if (!matchMedia("(hover: hover)").matches) setOpen(x => !x); };
    card.addEventListener("pointerenter", on); card.addEventListener("pointerleave", off); card.addEventListener("click", tap);
    return () => { card.removeEventListener("click", tap); card.removeEventListener("pointerenter", on); card.removeEventListener("pointerleave", off); };
  }, []);
  useEffect(() => {
    if (open || reduced()) return;
    const id = setInterval(() => { if (!document.hidden) setFront(x => (x + 1) % items.length); }, 3000);
    return () => clearInterval(id);
  }, [open, items.length]);
  return (
    <div className={`ns${open ? " open" : ""}`} ref={ref} aria-hidden="true">
      {items.map((x, i) => <div className="nt" key={i} data-at={(i - front + items.length) % items.length}>{x}</div>)}
    </div>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { Rain } from "@/components/site/rain";

/** Behind the hero text: the token rain on phones, the tide scene where there is room and a graphics chip for it. */
export function HeroArt() {
  const box = useRef<HTMLDivElement>(null);
  const [kind, setKind] = useState<"rain" | "tide" | null>(null);

  useEffect(() => {
    const wide = matchMedia("(min-width: 760px)");
    const pick = () => setKind(wide.matches ? "tide" : "rain");
    pick(); wide.addEventListener("change", pick);
    return () => wide.removeEventListener("change", pick);
  }, []);

  useEffect(() => {
    if (kind !== "tide") return;
    let stop: (() => void) | null = null, gone = false;
    const rain = () => setKind("rain");
    import("@/components/site/tide").then(({ tide }) => {
      if (gone || !box.current) return;
      stop = tide(box.current, rain); if (!stop) rain();
    }).catch(rain);
    return () => { gone = true; stop?.(); };
  }, [kind]);

  // the empty box is there from the start: the hero entrance is timed by child order
  return kind === "rain" ? <Rain /> : <div className="tide" ref={box} aria-hidden="true" />;
}

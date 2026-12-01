"use client";

import { useEffect, useRef, useState } from "react";
import type { DongGui } from "./du-lieu";

// SVG gripDrawing từ bản thiết kế favourite/dung-dia.html.
function TayDua() {
  return <svg className="yt-chopstick-hand" viewBox="0 0 180 190">
    <g fill="#dca982" stroke="#9f7055" strokeWidth="1.4"><path d="M177 10L139 9Q119 16 115 36L98 57Q91 66 100 73L116 67L107 84Q101 96 112 100L129 86Q144 85 152 67L176 54Z" /><path d="M144 28q-20 1-27 21l-18 27q-3 8 5 10q6 2 11-8l16-20" /><path d="M151 39q-18 8-23 28l-10 22q-3 8 5 11q7 1 10-8l11-20" /></g>
    <path d="M171 7l9 1v52l-15-2Z" fill="var(--yt-accent)" />
    <g stroke="#b7874d" strokeWidth="5" strokeLinecap="round"><path className="yt-chop-one" d="M121 43L32 170" /><path className="yt-chop-two" d="M143 53L45 170" /></g>
    <g stroke="#f4d6a0" strokeWidth="1.5" strokeLinecap="round"><path d="M120 44L32 170" /><path d="M142 54L45 170" /></g>
    <path d="M138 39q-14-9-23 2l-10 14q-5 9 3 12q7 2 12-7l10-8" fill="#e8b78e" stroke="#9f7055" strokeWidth="1.4" />
  </svg>;
}

export function useDuaGap() {
  const layer = useRef<HTMLDivElement>(null);
  const mau = useRef<HTMLDivElement>(null);
  const flights = useRef(new Map<symbol, { animation: Animation; node: HTMLElement }>());
  const [pending, setPending] = useState<{ key: symbol; dong: DongGui }[]>([]);
  useEffect(() => {
    const active = flights.current;
    const media = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const clear = () => { active.forEach(({ animation, node }) => { animation.cancel(); node.remove(); }); active.clear(); };
    const change = () => { if (media?.matches) { clear(); setPending([]); } };
    media?.addEventListener("change", change);
    return () => { media?.removeEventListener("change", change); clear(); };
  }, []);
  function bay(source: HTMLElement, dong: DongGui) {
    const target = layer.current?.parentElement?.querySelector("[data-plate-target]");
    // Trình duyệt thiếu Web Animations (kể cả jsdom) đổi ngay; không đặt timer chờ test.
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches || !source.animate || !target || !layer.current || !mau.current) return;
    const key = Symbol();
    const node = document.createElement("div"); node.className = "yt-food-flight";
    const food = source.querySelector("[data-food-image]")?.cloneNode(true) as HTMLElement | undefined;
    if (food) { food.className = "yt-held-food"; node.append(food); }
    node.append(mau.current.firstElementChild!.cloneNode(true)); layer.current.append(node);
    const s = source.getBoundingClientRect(), t = target.getBoundingClientRect();
    const x = s.x + s.width / 2, y = s.y + s.height / 2, tx = t.x + t.width / 2, ty = t.y + t.height / 2;
    const animation = node.animate([
      { transform: `translate(${x}px,${y}px) rotate(-9deg)` },
      { transform: `translate(${x}px,${y - 16}px) rotate(-5deg)`, offset: .15 },
      { transform: `translate(${(x + tx) / 2}px,${Math.min(y, ty) - 65}px) rotate(5deg)`, offset: .48 },
      { transform: `translate(${tx}px,${ty - 12}px)`, offset: .78 },
      { transform: `translate(${tx}px,${ty}px)` },
    ], { duration: 940, easing: "ease-in-out", fill: "forwards" });
    flights.current.set(key, { animation, node });
    setPending((cu) => [...cu, { key, dong }]);
    void animation.finished.then(() => {
      if (!flights.current.has(key)) return;
      setPending((cu) => cu.filter((p) => p.key !== key));
      node.classList.add("yt-released");
      const release = node.animate([{ opacity: 1 }, { opacity: 0, translate: "25px -38px" }], { duration: 220, fill: "forwards" });
      flights.current.set(key, { animation: release, node });
      return release.finished;
    }).catch(() => { if (flights.current.has(key)) setPending((cu) => cu.filter((p) => p.key !== key)); })
      .finally(() => { flights.current.delete(key); node.remove(); });
  }
  return { bay, dangBay: pending.map((p) => p.dong), layer: <div ref={layer} className="yt-flight-layer" aria-hidden="true"><div hidden ref={mau}><TayDua /></div></div> };
}

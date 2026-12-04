"use client";

import { useEffect, useRef } from "react";

/**
 * How far down the page the reader is, drawn as a thin green stem along the top edge
 * that grows as they scroll, strung with granules, with a leaf on a seed at its tip.
 * Transform only, updated once a frame; hidden when motion is reduced.
 */
export function ScrollProgress() {
  const fill = useRef<HTMLDivElement>(null);
  const head = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let frame = 0;
    const draw = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      if (fill.current) fill.current.style.transform = `scaleX(${p})`;
      if (head.current) {
        head.current.style.transform = `translate3d(${(p * innerWidth).toFixed(1)}px,0,0)`;
        head.current.style.opacity = p > 0.004 ? "1" : "0";
      }
    };
    const ask = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };
    draw();
    addEventListener("scroll", ask, { passive: true });
    addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", ask);
      removeEventListener("resize", ask);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] motion-reduce:hidden">
      <div
        ref={fill}
        className="absolute inset-0 origin-left will-change-transform"
        style={{
          transform: "scaleX(0)",
          backgroundColor: "#1d5141",
          backgroundImage: "radial-gradient(circle at 50% 50%, #f6dcb0 0 0.8px, transparent 1.2px), linear-gradient(90deg, #0a241d, #1d5141 60%, #3f7a52)",
          backgroundSize: "9px 3px, 100% 100%",
        }}
      />
      <div ref={head} className="absolute left-0 top-0 opacity-0 transition-opacity duration-300 will-change-transform">
        <svg width="16" height="14" viewBox="0 0 16 14" className="-translate-x-[6px] -translate-y-[1px]">
          <path d="M6 3 C7 0.5 10.5 -0.2 14 0.6 C12.8 3.6 10 5 6 3 Z" fill="#3f7a52" />
          <circle cx="6" cy="2.5" r="2.6" fill="#f6dcb0" stroke="#b52336" strokeWidth="0.9" />
        </svg>
      </div>
    </div>
  );
}

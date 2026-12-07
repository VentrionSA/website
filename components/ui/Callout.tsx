"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { MARK_PATH, MARK_VIEWBOX } from "@/components/brand/logo-paths";
import { BlindEmboss, SpineStrip } from "@/components/brand/Emblem";

/**
 * The Ventrion seal: the star in green enamel, sunk into a pearl medallion inside a fine, still pearl
 * ring. `id` names the star's gradient.
 */
function Seal({ id, compact }: { id: string; compact: boolean }) {
  return (
    <span aria-hidden="true" className={`vcard-seal-wrap ${compact ? "h-11 w-11 sm:h-12 sm:w-12" : "h-[3.25rem] w-[3.25rem] sm:h-14 sm:w-14"}`}>
      <span className="vcard-halo" />
      <span className="vcard-seal">
        <svg viewBox={MARK_VIEWBOX} className="vcard-star">
          <defs>
            <linearGradient id={`${id}-enamel`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#2f6a56" />
              <stop offset="0.45" stopColor="#184335" />
              <stop offset="1" stopColor="#0c271f" />
            </linearGradient>
          </defs>
          <path d={MARK_PATH} fillRule="evenodd" fill={`url(#${id}-enamel)`} />
        </svg>
      </span>
    </span>
  );
}

/**
 * The site's call-out card: buttery cream with a pearl lacquer sheen, lit from the top left under a
 * fine metallic edge; a slow band of light sweeps across it, and the Ventrion seal sits at its head. With `spine`, the Ventrion spine (ivory stars on a strip of Ventrion Red) runs down its left edge
 * (`id` names the spine's star and the seal's gradient, and must be unique on the page).
 * `size="compact"` sets the seal beside a single line and is the quietest; `align="center"` centres the
 * seal and copy.
 */
export function Callout({
  id,
  as: Tag = "aside",
  size = "default",
  align = "start",
  spine = true,
  emboss = true,
  className = "",
  children,
}: {
  id: string;
  as?: "aside" | "div";
  size?: "default" | "compact";
  align?: "start" | "center";
  spine?: boolean;
  /** the Ventrion logo blind-embossed into the card in place of the enamel seal */
  emboss?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const compact = size === "compact";
  const center = align === "center";
  const card = useRef<HTMLElement | null>(null);

  // the sheen moves only while the card is on screen
  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const seen = new IntersectionObserver(([entry]) => el.toggleAttribute("data-live", entry.isIntersecting), { rootMargin: "120px 0px" });
    seen.observe(el);
    return () => seen.disconnect();
  }, []);
  const pad = compact
    ? `py-5 pr-6 sm:py-6 sm:pr-9 ${spine ? "pl-10 sm:pl-14" : "pl-6 sm:pl-8"}`
    : `py-9 pr-6 sm:py-12 sm:pr-12 ${spine ? "pl-11 sm:pl-[4.5rem]" : "pl-6 sm:pl-12"}`;

  return (
    <Tag
      ref={(el: HTMLElement | null) => {
        card.current = el;
      }}
      className={`vcard ${compact ? "vcard-compact" : ""} ${spine ? "vcard-spined" : ""} ${pad} ${center ? "text-center" : ""} ${className}`}>
      <span aria-hidden="true" className="vcard-light">
        <span className="vcard-sheen" />
      </span>
      {spine ? (
        <span aria-hidden="true" className="vcard-spine">
          <SpineStrip id={id} className="inset-x-0 text-paper" />
        </span>
      ) : null}
      {compact ? (
        <div className={`relative flex items-center gap-5 sm:gap-6 ${center ? "justify-center" : "text-left"}`}>
          {emboss ? <BlindEmboss className="h-12 w-auto shrink-0 text-[#f5eee0] sm:h-14" /> : <Seal id={id} compact />}
          <div className={center ? "min-w-0" : "min-w-0 flex-1"}>{children}</div>
        </div>
      ) : (
        <div className="relative">
          <div className={`flex items-center gap-4 ${center ? "justify-center" : ""}`}>
            {center ? <span aria-hidden="true" className="vcard-rule-in h-px w-12 sm:w-20" /> : null}
            {emboss ? <BlindEmboss className="h-16 w-auto text-[#f5eee0] sm:h-[4.5rem]" /> : <Seal id={id} compact={false} />}
            <span aria-hidden="true" className={`vcard-rule h-px ${center ? "w-12 sm:w-20" : "flex-1"}`} />
          </div>
          {children}
        </div>
      )}
    </Tag>
  );
}

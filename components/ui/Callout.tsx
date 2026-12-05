import type { ReactNode } from "react";
import { LogoMark } from "@/components/brand/Logo";
import { SpineStrip } from "@/components/brand/Emblem";

/**
 * The site's call-out box: a white frost on the page inside a fine green border, the Ventrion spine
 * in burgundy running down its left edge, a soft burgundy glow and the Ventrion star at its head.
 * `id` names the spine's star and must be unique on the page.
 */
export function Callout({ id, as: Tag = "aside", className = "", children }: { id: string; as?: "aside" | "div"; className?: string; children: ReactNode }) {
  return (
    <Tag className={`callout relative overflow-hidden border border-mark/15 bg-white/50 py-8 pl-10 pr-6 sm:py-11 sm:pl-16 sm:pr-12 ${className}`}>
      <SpineStrip id={id} className="left-0 w-4 text-burgundy sm:w-5" />
      <span aria-hidden="true" className="callout-glow pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-[radial-gradient(closest-side,rgba(181,35,54,0.14),transparent)]" />
      <LogoMark className="callout-star h-9 w-auto text-mark" />
      {children}
    </Tag>
  );
}

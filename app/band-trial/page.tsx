import { PendantSeal } from "@/components/brand/PendantSeal";
import { SafeConduct } from "@/components/brand/SafeConduct";
import { ConsulRegister } from "@/components/brand/ConsulRegister";
import { ConsulsGate } from "@/components/brand/ConsulsGate";
import { Ornament } from "@/components/ui/Ornament";

/** TEMPORARY trial page: the four candidates for the hero's band, each in the band's real geometry. */
const CANDIDATES = [
  { slot: "1-pendant", node: <PendantSeal /> },
  { slot: "2-safeconduct", node: <SafeConduct /> },
  { slot: "3-register", node: <ConsulRegister /> },
  { slot: "4-gate", node: <ConsulsGate /> },
];

export default function BandTrial() {
  return (
    <main className="bg-ink">
      {CANDIDATES.map((c) => (
        <section key={c.slot} className="border-b border-mark/10">
          {/* the countries band, as it really sits above */}
          <div className="relative z-10 flex shrink-0 justify-center px-[var(--gutter)] pb-[clamp(1.3rem,3.4svh,2.4rem)] pt-[clamp(1.1rem,3svh,2rem)]">
            <p className="flex items-center gap-[clamp(0.85rem,3.8vw,4rem)] font-text text-[clamp(11.5px,3.55vw,15px)] font-medium uppercase leading-none tracking-[0.16em] text-ivory">
              <span className="-mr-[0.145em] whitespace-nowrap">Middle East</span>
              <span aria-hidden="true" className="h-[1.15em] w-px bg-mark/45" />
              <span className="-mr-[0.145em] whitespace-nowrap">Asia</span>
              <span aria-hidden="true" className="h-[1.15em] w-px bg-mark/45" />
              <span className="-mr-[0.145em] whitespace-nowrap">Central Asia</span>
            </p>
          </div>
          {/* the band itself: 12rem of the page's own ivory */}
          <div data-slot={c.slot} className="h-[12rem] w-full">{c.node}</div>
          {/* About us begins: its 16px of padding, then the section break */}
          <div className="pt-[clamp(1rem,3.7vw,3.4rem)]">
            <Ornament />
            <p className="mt-[clamp(1rem,3.7vw,3.4rem)] text-center font-text text-[11px] uppercase tracking-[0.18em] text-grey">— 01 About us</p>
          </div>
          <p className="py-6 text-center font-text text-[10px] uppercase tracking-[0.2em] text-burgundy">{c.slot}</p>
        </section>
      ))}
    </main>
  );
}

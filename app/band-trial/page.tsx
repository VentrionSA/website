import { SplitTally2 } from "@/components/brand/SplitTally2";
import { CounterSeal } from "@/components/brand/CounterSeal";
import { CounterpartCut2 } from "@/components/brand/CounterpartCut2";

const CANDIDATES = [
  { slot: "A-tally", label: "A — the split tally, rebuilt", node: <SplitTally2 /> },
  { slot: "B-seal", label: "B — the counter-seal", node: <CounterSeal /> },
  { slot: "C-cut", label: "C — the counterpart cut, rebuilt", node: <CounterpartCut2 /> },
];

export default function BandTrial() {
  return (
    <main className="bg-ink pt-24 pb-24">
      {CANDIDATES.map((c) => (
        <section key={c.slot} className="mb-16">
          <p className="px-6 pb-2 font-sans text-[11px] uppercase tracking-[0.15em] text-grey">{c.label}</p>
          <div className="relative h-[12rem] overflow-hidden" data-slot={c.slot}>
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[12rem] select-none [mask-image:linear-gradient(to_bottom,transparent_0,transparent_28%,#000_41%,#000_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0,transparent_28%,#000_41%,#000_100%)]">
              {c.node}
            </div>
          </div>
        </section>
      ))}
    </main>
  );
}

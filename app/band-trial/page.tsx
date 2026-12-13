import { ConsulRegister } from "@/components/brand/ConsulRegister";
import { ConsulLeaf } from "@/components/brand/ConsulLeaf";
import { SplitTally } from "@/components/brand/SplitTally";
import { CounterpartCut } from "@/components/brand/CounterpartCut";

const CANDIDATES = [
  { slot: "0-register", label: "0 — the register, as it ships now", node: <ConsulRegister /> },
  { slot: "1-leaf", label: "1 — the consul's leaf", node: <ConsulLeaf /> },
  { slot: "2-tally", label: "2 — the split tally", node: <SplitTally /> },
  { slot: "3-cut", label: "3 — the counterpart cut", node: <CounterpartCut /> },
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

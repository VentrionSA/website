/* Preview only — candidates for the hero's foot band, each standing in the band's real geometry (12rem of
   the page's own ivory, the real top mask) so they can be judged as they will be seen. Delete once chosen. */

import { BandArch } from "@/components/brand/BandArch";
import { BandArcade } from "@/components/brand/BandArcade";
import { BandLamp } from "@/components/brand/BandLamp";
import { BandSeat } from "@/components/brand/BandSeat";
import { BandStamp } from "@/components/brand/BandStamp";

const BAND = "relative h-[12rem] w-full overflow-hidden bg-ink";
const MASK =
  "pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[12rem] select-none [mask-image:linear-gradient(to_bottom,transparent_0,transparent_28%,#000_41%,#000_100%)] [-webkit-mask-image:linear-gradient(to_bottom,transparent_0,transparent_28%,#000_41%,#000_100%)]";

const CANDIDATES: { id: string; label: string; node: React.ReactNode }[] = [
  { id: "arch", label: "A place kept.", node: <BandArch /> },
  { id: "arcade", label: "The arcade.", node: <BandArcade /> },
  { id: "lamp", label: "The lamp.", node: <BandLamp /> },
  { id: "seat", label: "The seat.", node: <BandSeat /> },
  { id: "stamp", label: "The blind stamp.", node: <BandStamp /> },
];

export default function BandTrial() {
  return (
    <main className="bg-ink">
      {CANDIDATES.map((c) => (
        <section key={c.id} id={c.id} data-band={c.id} className="border-b border-line">
          <p className="px-4 pb-1 pt-6 text-[10px] uppercase tracking-[0.18em] text-grey">{c.label}</p>
          <div className={BAND}>
            <div aria-hidden="true" className={MASK}>
              {c.node}
            </div>
          </div>
        </section>
      ))}
    </main>
  );
}

import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import earth from "@/assets/images/reach/earth-sunrise.jpg";

/** A quiet, full-bleed pause between the network and the mission. */
export function Counterpart() {
  return (
    <section aria-labelledby="counterpart-title" className="relative isolate flex min-h-[68svh] items-center justify-center overflow-hidden bg-ink py-[clamp(5rem,10vw,9rem)] sm:min-h-[76svh]">
      <Image
        src={earth}
        alt="The curve of the Earth at sunrise, seen from space."
        fill
        quality={88}
        placeholder="blur"
        sizes="100vw"
        className="-z-20 object-cover object-[50%_66%]"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(180deg,rgba(8,17,14,0.24)_0%,rgba(8,17,14,0.08)_45%,rgba(8,17,14,0.3)_100%)]" />
      <Reveal className="shell relative text-center">
        <h2 id="counterpart-title" className="mx-auto max-w-[19ch] text-balance font-serif text-[clamp(2.35rem,5.4vw,5rem)] font-medium leading-[1.04] tracking-[-0.02em] text-paper">
          The shortest path to a <em className="text-burgundy">serious</em> counterpart.
        </h2>
      </Reveal>
    </section>
  );
}

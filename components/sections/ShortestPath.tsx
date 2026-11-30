import Image from "next/image";
import { Reveal } from "@/components/ui/Reveal";
import earth from "@/assets/images/reach/earth-sunrise.jpg";

/**
 * A full-bleed pause between "Our reach" and "Mission, Vision & Values": the curve of the
 * Earth at first light, seen from space, and the promise of the network set over the dark
 * sky above it.
 */
export function ShortestPath() {
  return (
    <section
      aria-labelledby="shortest-path-title"
      className="relative isolate flex min-h-[72svh] items-start justify-center overflow-hidden bg-[#0d0b07] sm:min-h-[80svh]"
    >
      <Image
        src={earth}
        alt="The curve of the Earth seen from space, lit by the rising sun."
        fill
        quality={86}
        placeholder="blur"
        sizes="100vw"
        className="-z-10 object-cover object-[50%_72%]"
      />
      <Reveal className="shell relative pt-[clamp(5rem,13svh,9rem)] text-center">
        <h2
          id="shortest-path-title"
          className="mx-auto max-w-[19ch] text-balance font-serif text-[clamp(2.4rem,5.4vw,5rem)] font-medium leading-[1.04] tracking-[-0.015em] text-paper"
        >
          The shortest path to a <em className="text-burgundy">serious</em> counterpart.
        </h2>
      </Reveal>
    </section>
  );
}

import Image, { type StaticImageData } from "next/image";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Ornament } from "@/components/ui/Ornament";
import { Emphasis } from "@/components/ui/Emphasis";
import plantDusk from "@/assets/images/industries/chemical-plant-dusk.jpg";
import refineryNight from "@/assets/images/industries/chemical-refinery-night.jpg";
import spreading from "@/assets/images/industries/fertilizer-spreading.jpg";
import terminalPortrait from "@/assets/images/industries/chemical-terminal-night-portrait.jpg";
import tractorPortrait from "@/assets/images/industries/fertilizer-tractor-portrait.jpg";

type Picture = { image: StaticImageData; alt: string; position: string };
/** Each industry's photograph on wider screens, and a portrait one of its own on phones. */
/** Under the heading: where Ventrion's network stands in its two industries. */
const INDUSTRIES_CLAIM =
  "Our network stands at the top of the industrial chemical and agricultural fertilizer sectors. We engage selectively, hold every mandate to an exacting standard and complete due diligence on each counterparty before we facilitate any trade.";

const INDUSTRIES: { name: string; wide: Picture; phone: Picture }[] = [
  {
    name: "Industrial *Chemical*",
    wide: { image: refineryNight, alt: "A chemical plant lit up at dusk beneath storm clouds, its stack and pipework glowing.", position: "40% 50%" },
    phone: { image: terminalPortrait, alt: "A terminal seen at night across a wide stretch of dark water that carries its lights.", position: "50% 30%" },
  },
  {
    name: "Agricultural *Fertilizer*",
    wide: { image: spreading, alt: "Farm workers spreading by hand across a flooded green field.", position: "50% 100%" },
    phone: { image: tractorPortrait, alt: "A tractor spraying long green rows of crops, the rows leading the eye to it.", position: "50% 25%" },
  },
];

/**
 * "Our industries": the heading set in a night photograph of a bulk terminal over a soft pool of shade,
 * its pretitle and key words in damson (lilac),
 * then the industries, each named in the display serif straight on its photograph over a pool of shade,
 * the key word in damson italic. On phones the industries
 * run edge to edge, each on a portrait photograph of its own. Images are served at full quality.
 */
export function Industries() {
  return (
    <section id="industries" aria-labelledby="industries-title" className="relative isolate overflow-clip bg-ink py-[clamp(3.5rem,7vw,6rem)]">
      <div className="shell mb-[clamp(2.5rem,5vw,4rem)]">
        <Ornament />
      </div>
      <Reveal className="relative isolate" y={24}>
        <Image src={plantDusk} alt="A chemical plant lit at dusk: stairways, columns and pipework against a deep blue sky." sizes="100vw" quality={100} placeholder="blur" className="h-[24rem] w-full object-cover object-[50%_40%] sm:object-[50%_26%] sm:h-[clamp(24rem,38vw,34rem)]" />
        <div className="absolute inset-0 flex items-center justify-center p-5">
          {/* no box: the words sit on the photograph, over a soft pool of shade that fades to nothing */}
          <div className="relative isolate px-8 py-8 text-center [text-shadow:0_1px_14px_rgba(5,12,10,0.55)] sm:px-14 sm:py-11">
            <span aria-hidden="true" className="pointer-events-none absolute -inset-x-[18%] -inset-y-[45%] -z-10 bg-[radial-gradient(closest-side,rgba(5,12,10,0.78),rgba(5,12,10,0.58)_45%,rgba(5,12,10,0.24)_75%,transparent)]" />
            <Eyebrow align="center" className="!text-champagne lg:!text-[19px] lg:!tracking-[0.32em]">Our industries</Eyebrow>
            <SplitHeading id="industries-title" className="display-md mt-5 max-w-[20ch] text-balance text-paper sm:mt-6 lg:mt-7 lg:max-w-[24ch] lg:!text-[clamp(4.4rem,6vw,6.4rem)]">
              Where we <em className="text-grey-tint">create opportunities.</em>
            </SplitHeading>
          </div>
        </div>
      </Reveal>

      {/* the claim: where the network stands in these two industries */}
      <Reveal className="shell" y={16}>
        <p className="mx-auto mt-[clamp(2.25rem,4.5vw,3.5rem)] max-w-[44rem] text-balance text-center font-serif text-[clamp(1.35rem,2.1vw,1.8rem)] font-medium leading-[1.3] text-ivory">
          {INDUSTRIES_CLAIM}
        </p>
      </Reveal>

      {/* on phones the industries run edge to edge, each on its own portrait photograph */}
      <div className="mt-[clamp(2rem,4vw,3rem)] sm:shell">
        <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          {INDUSTRIES.map((industry, n) => (
            <li key={industry.name} className="group relative aspect-[4/3] overflow-hidden sm:aspect-[16/10]">
              <span className="absolute inset-0 sm:hidden">
                <Image src={industry.phone.image} alt={industry.phone.alt} fill sizes="100vw" quality={100} placeholder="blur" className="object-cover" style={{ objectPosition: industry.phone.position }} />
              </span>
              <span className="absolute inset-0 hidden sm:block">
                <Image
                  src={industry.wide.image}
                  alt={industry.wide.alt}
                  fill
                  sizes="50vw"
                  quality={100}
                  placeholder="blur"
                  className="object-cover transition-transform duration-[1600ms] ease-premium group-hover:scale-[1.035]"
                  style={{ objectPosition: industry.wide.position }}
                />
              </span>
              {/* no box: the name sits on the photograph over a soft pool of shade, as the section's heading does */}
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-[radial-gradient(120%_85%_at_22%_100%,rgba(5,12,10,0.82),rgba(5,12,10,0.55)_42%,rgba(5,12,10,0.18)_72%,transparent)]" />
              <div className="absolute inset-x-5 bottom-5 [text-shadow:0_1px_14px_rgba(5,12,10,0.6)] sm:inset-x-8 sm:bottom-7">
                <p aria-hidden="true" className="flex items-center gap-3 font-text text-[11px] font-medium uppercase tracking-[0.22em] text-burgundy sm:text-[12px]">
                  <span className="h-px w-7 bg-burgundy sm:w-9" />
                  <span className="tabular-nums text-paper">0{n + 1}</span>
                </p>
                <h3 className="mt-1.5 text-balance font-serif text-[clamp(1.6rem,2.6vw,2.6rem)] font-medium uppercase leading-[1.08] tracking-[0.04em] text-paper max-sm:whitespace-nowrap max-sm:text-[min(1.6rem,calc((100vw-2.75rem)/13.8))] sm:mt-2">
                  <Emphasis text={industry.name} className="text-burgundy" />
                </h3>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

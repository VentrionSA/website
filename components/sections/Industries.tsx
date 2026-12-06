import Image, { type StaticImageData } from "next/image";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Reveal } from "@/components/ui/Reveal";
import { Emphasis } from "@/components/ui/Emphasis";
import sulfurPiles from "@/assets/images/industries/sulfur-piles-night.jpg";
import refineryNight from "@/assets/images/industries/chemical-refinery-night.jpg";
import spreading from "@/assets/images/industries/fertilizer-spreading.jpg";

const INDUSTRIES: { name: string; image: StaticImageData; alt: string; position: string }[] = [
  { name: "Industrial *Chemical*", image: refineryNight, alt: "A chemical plant lit up at dusk beneath storm clouds, its stack and pipework glowing.", position: "40% 50%" },
  { name: "Agricultural *Fertilizer*", image: spreading, alt: "Farm workers broadcasting fertilizer by hand across a green rice field.", position: "60% 50%" },
];

/**
 * "Our industries": the heading set in a night photograph of a bulk terminal over a soft pool of shade, then the
 * industries, each named over its photograph on milk glass (both in globals.css), set as the rest of the
 * site's headings: the display serif in green, the key word in burgundy italic.
 * Images are served at full quality.
 */
export function Industries() {
  return (
    <section id="industries" aria-labelledby="industries-title" className="relative isolate overflow-clip bg-ink py-[clamp(3.5rem,7vw,6rem)]">
      <Reveal className="relative isolate" y={24}>
        <Image src={sulfurPiles} alt="Lit stockpiles and conveyors at a bulk terminal at night, reflected in the water." sizes="100vw" quality={100} placeholder="blur" className="h-auto min-h-[24rem] w-full object-cover sm:min-h-0" />
        <div className="absolute inset-0 flex items-center justify-center p-5">
          {/* no box: the words sit on the photograph, over a soft pool of shade that fades to nothing */}
          <div className="relative isolate px-8 py-8 text-center [text-shadow:0_1px_14px_rgba(5,12,10,0.55)] sm:px-14 sm:py-11">
            <span aria-hidden="true" className="pointer-events-none absolute -inset-x-[18%] -inset-y-[45%] -z-10 bg-[radial-gradient(closest-side,rgba(5,12,10,0.78),rgba(5,12,10,0.58)_45%,rgba(5,12,10,0.24)_75%,transparent)]" />
            <Eyebrow align="center" className="!text-paper/85">Our industries</Eyebrow>
            <SplitHeading id="industries-title" className="display-md mt-5 max-w-[20ch] text-balance text-paper sm:mt-6">
              Where we <em className="text-paper">create opportunities.</em>
            </SplitHeading>
          </div>
        </div>
      </Reveal>

      <div className="shell mt-[clamp(2rem,4vw,3rem)]">
        <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          {INDUSTRIES.map((industry, n) => (
            <li key={industry.name} className="group relative aspect-[4/3] overflow-hidden">
              <Image
                src={industry.image}
                alt={industry.alt}
                fill
                sizes="(min-width: 640px) 50vw, 100vw"
                quality={100}
                placeholder="blur"
                className="object-cover transition-transform duration-[1600ms] ease-premium group-hover:scale-[1.035]"
                style={{ objectPosition: industry.position }}
              />
              <div className="glass-milk absolute inset-x-3 bottom-3 px-5 pb-4 pt-3.5 sm:inset-x-auto sm:bottom-6 sm:left-6 sm:max-w-[calc(100%-3rem)] sm:px-8 sm:pb-6 sm:pt-5">
                <p aria-hidden="true" className="flex items-center gap-3 font-text text-[11px] font-medium uppercase tracking-[0.22em] text-burgundy sm:text-[12px]">
                  <span className="h-px w-7 bg-burgundy sm:w-9" />
                  <span className="tabular-nums">0{n + 1}</span>
                </p>
                <h3 className="mt-1.5 text-balance font-serif text-[clamp(1.7rem,2.9vw,2.9rem)] font-medium leading-[1.06] tracking-[-0.006em] text-ivory sm:mt-2">
                  <Emphasis text={industry.name} />
                </h3>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

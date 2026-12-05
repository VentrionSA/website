import Image, { type StaticImageData } from "next/image";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Reveal } from "@/components/ui/Reveal";
import portsMolecules from "@/assets/images/industries/ports-molecules.jpg";
import sulfur from "@/assets/images/industries/mineral-sulfur.webp";
import warehouse from "@/assets/images/industries/fertilizer-warehouse.webp";
import openPit from "@/assets/images/industries/mining-open-pit.webp";

const INDUSTRIES: { name: string; image: StaticImageData; alt: string; position: string }[] = [
  { name: "Industrial Chemical", image: sulfur, alt: "Raw yellow sulphur crystals in close-up.", position: "50% 50%" },
  { name: "Agricultural Fertilizer", image: warehouse, alt: "A forklift carrying stacked white sacks of fertilizer through a warehouse.", position: "60% 50%" },
  { name: "Precious Metals & Mining", image: openPit, alt: "An open-pit mine seen from above, its terraced benches curving away.", position: "45% 50%" },
];

/**
 * "Our industries": the port-and-molecule picture shown whole (never cropped, so both halves read on
 * any screen), then the three industries, each name on a shaded glass panel over its photograph.
 * Images are served at full quality.
 */
export function Industries() {
  return (
    <section id="industries" aria-labelledby="industries-title" className="relative isolate overflow-clip bg-ink py-[clamp(3.5rem,7vw,6rem)]">
      <div className="shell flex flex-col items-center text-center">
        <Eyebrow align="center">Our industries</Eyebrow>
        <SplitHeading id="industries-title" className="display-md mt-8 max-w-[20ch] text-balance text-ivory">
          Where we <em className="text-burgundy">create opportunities.</em>
        </SplitHeading>
      </div>

      <Reveal className="mt-[clamp(2.5rem,5vw,4rem)] ml-[var(--spine-w,0px)]" y={24}>
        <Image src={portsMolecules} alt="A container port at sunrise beside a magnified molecular structure." sizes="100vw" quality={100} placeholder="blur" className="h-auto w-full" />
      </Reveal>

      <div className="shell mt-[clamp(2rem,4vw,3rem)]">
        <ul className="grid gap-4 sm:grid-cols-3 sm:gap-5">
          {INDUSTRIES.map((industry) => (
            <li key={industry.name} className="relative aspect-[4/3] overflow-hidden sm:aspect-[3/4] lg:aspect-[4/5]">
              <Image src={industry.image} alt={industry.alt} fill sizes="(min-width: 640px) 33vw, 100vw" quality={100} placeholder="blur" className="object-cover" style={{ objectPosition: industry.position }} />
              <div className="absolute inset-x-3 bottom-3 bg-[#0b231c]/55 px-5 py-4 backdrop-blur-[3px] sm:inset-x-4 sm:bottom-4">
                <h3 className="font-serif text-[1.5rem] font-medium leading-tight text-paper sm:text-[1.6rem]">{industry.name}</h3>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

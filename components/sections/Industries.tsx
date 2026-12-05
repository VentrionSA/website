import Image, { type StaticImageData } from "next/image";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { SplitHeading } from "@/components/ui/SplitHeading";
import { Reveal } from "@/components/ui/Reveal";
import sulfurPiles from "@/assets/images/industries/sulfur-piles-night.jpg";
import { CroppedCorners } from "@/components/brand/Emblem";
import refineryNight from "@/assets/images/industries/chemical-refinery-night.jpg";
import spreading from "@/assets/images/industries/fertilizer-spreading.jpg";

const INDUSTRIES: { name: string; image: StaticImageData; alt: string; position: string }[] = [
  { name: "Industrial Chemical", image: refineryNight, alt: "A chemical plant lit up at dusk beneath storm clouds, its stack and pipework glowing.", position: "40% 50%" },
  { name: "Agricultural Fertilizer", image: spreading, alt: "Farm workers broadcasting fertilizer by hand across a green rice field.", position: "60% 50%" },
];

/**
 * "Our industries": the heading set in a night photograph of a bulk terminal on a shaded panel, then the industries, each name on a shaded glass panel over its photograph.
 * Images are served at full quality.
 */
export function Industries() {
  return (
    <section id="industries" aria-labelledby="industries-title" className="relative isolate overflow-clip bg-ink py-[clamp(3.5rem,7vw,6rem)]">
      <CroppedCorners className="text-mark/[0.12]" />
      <Reveal className="relative isolate" y={24}>
        <Image src={sulfurPiles} alt="Lit stockpiles and conveyors at a bulk terminal at night, reflected in the water." sizes="100vw" quality={100} placeholder="blur" className="h-auto min-h-[24rem] w-full object-cover sm:min-h-0" />
        {/* the heading in the picture, on a shaded glass panel so it reads over the sky */}
        <div className="absolute inset-0 flex items-center justify-center p-5">
          <div className="bg-[#0b231c]/55 px-8 py-7 text-center backdrop-blur-[3px] sm:px-12 sm:py-9">
            <Eyebrow align="center" className="!text-[#f6dcb0]">Our industries</Eyebrow>
            <SplitHeading id="industries-title" className="display-md mt-6 max-w-[20ch] text-balance text-paper">
              Where we <em className="text-[#f6dcb0]">create opportunities.</em>
            </SplitHeading>
          </div>
        </div>
      </Reveal>

      <div className="shell mt-[clamp(2rem,4vw,3rem)]">
        <ul className="grid gap-4 sm:grid-cols-2 sm:gap-5">
          {INDUSTRIES.map((industry) => (
            <li key={industry.name} className="relative aspect-[4/3] overflow-hidden sm:aspect-[4/3]">
              <Image src={industry.image} alt={industry.alt} fill sizes="(min-width: 640px) 50vw, 100vw" quality={100} placeholder="blur" className="object-cover" style={{ objectPosition: industry.position }} />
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

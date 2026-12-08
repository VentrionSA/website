import Image, { type StaticImageData } from "next/image";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { PhotoPrinciple } from "./principles/PhotoPrinciple";
import { Ornament } from "@/components/ui/Ornament";
import { Emphasis } from "@/components/ui/Emphasis";
import plantDusk from "@/assets/images/industries/chemical-plant-dusk.jpg";
import refineryNight from "@/assets/images/industries/chemical-refinery-night.jpg";
import spreading from "@/assets/images/industries/fertilizer-spreading.jpg";
import terminalPortrait from "@/assets/images/industries/chemical-terminal-night-portrait.jpg";
import tractorPortrait from "@/assets/images/industries/fertilizer-tractor-portrait.jpg";

type Picture = { image: StaticImageData; alt: string; position: string };
/** Each industry's photograph on wider screens, and a portrait one of its own on phones. */
/** Under the heading: where Ventrion's network stands in its two industries, "Millions" in Ventrion Red and "tons" in Ventrion Green. */
const INDUSTRIES_CLAIM = (
  <>
    Our network stands at the top of the industrial chemical and agricultural fertilizer sectors. They have been a part of what makes our world grow and develop.{" "}
    <em className="font-semibold text-burgundy">Millions</em> of <em className="font-semibold text-ivory">tons</em> were moved through their hands, but the true effect of our network is immeasurable.
  </>
);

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
 * "Our industries": set as the commitments are, the photograph fading into the page with the heading and the claim in green beside it,
 * "create opportunities." in wine,
 * then the industries, each named in the display serif straight on its photograph over a pool of shade,
 * the key word in ivory italic. On phones the industries
 * run edge to edge, each on a portrait photograph of its own. Images are served at full quality.
 */
export function Industries() {
  return (
    <section id="industries" aria-labelledby="industries-title" className="relative isolate overflow-clip bg-ink py-[clamp(3.5rem,7vw,6rem)]">
      <div className="shell mb-[clamp(2.5rem,5vw,4rem)]">
        <Ornament />
      </div>
      {/* the heading set as the commitments are: the photograph fading into the page, the words in green beside it */}
      <PhotoPrinciple
        as="div"
        titleAs="h2"
        titleId="industries-title"
        before={<Eyebrow className="mb-7 max-sm:items-start max-sm:text-left">Our industries</Eyebrow>}
        principle={{ title: "Where we *create opportunities.*", body: [] }}
        lead={INDUSTRIES_CLAIM}
        image={plantDusk}
        side="right"
        position="50% 40%"
        alt="A chemical plant lit at dusk: stairways, columns and pipework against a deep blue sky."
        overlap={false}
      />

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
              <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-[radial-gradient(120%_85%_at_22%_100%,rgba(5,12,10,0.88),rgba(5,12,10,0.64)_42%,rgba(5,12,10,0.26)_72%,transparent)]" />
              <div className="absolute inset-x-5 bottom-5 [text-shadow:0_1px_14px_rgba(5,12,10,0.6)] sm:inset-x-8 sm:bottom-7">
                <p aria-hidden="true" className="flex items-center gap-3 font-text text-[11px] font-medium uppercase tracking-[0.22em] text-burgundy sm:text-[12px]">
                  <span className="h-px w-7 bg-burgundy sm:w-9" />
                  <span className="tabular-nums text-paper">0{n + 1}</span>
                </p>
                <h3 className="mt-1.5 text-balance font-serif text-[clamp(1.6rem,2.6vw,2.6rem)] font-medium uppercase leading-[1.08] tracking-[0.04em] text-paper max-sm:whitespace-nowrap max-sm:text-[min(1.6rem,calc((100vw-2.75rem)/13.8))] sm:mt-2">
                  <Emphasis text={industry.name} className="text-paper" />
                </h3>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

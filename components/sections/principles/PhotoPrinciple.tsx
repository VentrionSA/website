import Image, { type StaticImageData } from "next/image";
import type { ReactNode } from "react";
import type { Principle } from "@/lib/content";
import { Reveal } from "@/components/ui/Reveal";
import { Emphasis } from "@/components/ui/Emphasis";
import { Drift } from "@/components/ui/Drift";

/** The principles' titles: large, solid, set in the display serif. */
export const PRINCIPLE_TITLE =
  "max-w-[14ch] text-balance font-serif text-[clamp(2.75rem,5.2vw,5.75rem)] font-medium leading-[1.02] tracking-[-0.01em] text-ivory";
/** The same face for a heading a full sentence long (the quality commitment): a step smaller on a wider measure, so it
 *  settles in about four lines instead of seven. */
export const PRINCIPLE_TITLE_LONG =
  "max-w-[22ch] text-balance font-serif text-[clamp(2.15rem,3.7vw,4.1rem)] font-medium leading-[1.06] tracking-[-0.01em] text-ivory";

/**
 * A principle set over a photograph, used as the band's background.
 *
 * From 1280px up the photograph runs the full width of the band, and the page colour
 * reaches in from the copy's side so the words sit on ivory while the picture opens out
 * on the other side. Where the copy stands on the right (the relationships and the due
 * diligence) its column is held narrow enough that its left edge falls at 66% of the window
 * at any width, inside the page colour's wedge, so its words keep clear of the picture: the
 * wedge is measured on the photograph, which runs edge to edge, while the copy is measured
 * on the shell, which stops at 1680px, so a plain percentage drifts off it as the screen widens.
 * Below that the photograph sits above the copy, edge to edge, and the
 * title rises over its faded lower edge. The picture drifts gently as the page scrolls;
 * the title stays fully solid.
 */
export function PhotoPrinciple({
  principle,
  image,
  side,
  position,
  alt,
  overlap = true,
  sizes = "100vw",
  children,
  as: Wrapper = "li",
  titleAs: Title = "h3",
  titleId,
  before,
  leads,
}: {
  /** The wrapper: a list item inside the commitments' list, or a plain block where it stands alone. */
  as?: "li" | "div";
  /** The title's element: h3 inside a section, h2 where it heads a section of its own. */
  titleAs?: "h2" | "h3";
  titleId?: string;
  /** Set above the title, e.g. the section's eyebrow. */
  before?: ReactNode;
  /** A lead of more than one paragraph, each set as the lead is (Our industries). */
  leads?: string[];
  principle: Pick<Principle, "title" | "lead" | "body" | "closing">;
  /** Anything that follows the principle's own words (the due diligence adds its standards). */
  children?: ReactNode;
  image: StaticImageData;
  /** The image's sizes hint; a very wide photograph cropped to the band needs more than 100vw. */
  sizes?: string;
  /** Where the photograph opens out; the copy takes the other side. */
  side: "left" | "right";
  /** object-position of the photograph, keeping its subject on its own side. */
  position: string;
  alt: string;
  /** Below 1280px the title rises over the photograph's faded lower edge; a photograph that
   *  stays dark there (the boardroom) sets the copy beneath it instead. */
  overlap?: boolean;
}) {
  const photoRight = side === "right";
  const leadParagraphs = leads ?? (principle.lead ? [principle.lead] : []);
  const hasLead = leadParagraphs.length > 0;

  return (
    <Wrapper className="relative isolate xl:flex xl:min-h-[min(88svh,52vw)] xl:items-center">
      {/* The photograph: a block above the copy, then from 1280px the band's background. Its edges
          fade out by a mask on the photograph itself (photo-fade), not by a layer of page colour laid
          over it: Safari can leave a hairline of the moving picture showing past such a layer. */}
      <div className="photo-fade relative aspect-[4/3] overflow-hidden sm:aspect-[16/9] xl:absolute xl:inset-0 xl:-z-10 xl:aspect-auto">
        <Drift className="absolute inset-x-0 -inset-y-[7%]" distance={6} scale={1.06}>
          <Image src={image} alt={alt} fill sizes={sizes} quality={82} placeholder="blur" className="object-cover" style={{ objectPosition: position }} />
        </Drift>
        {/* 1280px up: the page colour reaches in from the copy's side */}
        <div
          aria-hidden="true"
          className={`absolute inset-0 hidden xl:block ${
            photoRight
              ? "bg-[linear-gradient(90deg,var(--color-ink)_0%,var(--color-ink)_26%,color-mix(in_srgb,var(--color-ink)_86%,transparent)_36%,color-mix(in_srgb,var(--color-ink)_45%,transparent)_48%,transparent_64%)]"
              : "bg-[linear-gradient(270deg,var(--color-ink)_0%,var(--color-ink)_26%,color-mix(in_srgb,var(--color-ink)_86%,transparent)_36%,color-mix(in_srgb,var(--color-ink)_45%,transparent)_48%,transparent_64%)]"
          }`}
        />
      </div>

      {/* The copy */}
      <div className={`relative w-full xl:mt-0 ${overlap ? "-mt-24 sm:-mt-28" : "mt-2 sm:mt-4"}`}>
        <div className="shell">
          <Reveal
            stagger={0.1}
            className={`pb-16 sm:max-w-[36rem] sm:pb-20 xl:max-w-none xl:py-24 ${photoRight ? "xl:w-[40%]" : "sm:ml-auto xl:w-[clamp(22rem,calc(50%-16vw),34%)]"}`}
          >
            {before}
            <Title data-reveal id={titleId} className={principle.title.replace(/\*/g, "").length > 60 ? PRINCIPLE_TITLE_LONG : PRINCIPLE_TITLE}>
              <Emphasis text={principle.title} />
            </Title>
            {leadParagraphs.map((paragraph, i) => (
              <p key={paragraph.slice(0, 24)} data-reveal className={`${i === 0 ? "mt-7" : "mt-5"} max-w-[30ch] font-serif text-[1.45rem] leading-snug text-ivory/90 sm:text-[1.6rem]`}>
                <Emphasis text={paragraph} className="text-ivory" />
              </p>
            ))}
            {principle.body.map((paragraph, i) => (
              <p
                key={paragraph.slice(0, 24)}
                data-reveal
                className={`max-w-[34rem] text-[16px] leading-[1.8] text-mist ${i === 0 && !hasLead ? "mt-7" : "mt-5"}`}
              >
                {paragraph}
              </p>
            ))}
            {principle.closing ? (
              <p data-reveal className="mt-6 max-w-[28ch] font-serif text-[1.35rem] italic leading-snug text-ivory sm:text-[1.5rem]">
                {principle.closing}
              </p>
            ) : null}
            {children}
          </Reveal>
        </div>
      </div>
    </Wrapper>
  );
}

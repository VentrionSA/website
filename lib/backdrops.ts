/**
 * Section photography and the hero's slides, all Ventrion's own choices. Industry pictures
 * live in assets/images/industries and are used at their original quality.
 *
 * The hero films live in public/media, H.264 without sound: a 1080p cut for wide screens and
 * a 608×1080 portrait cut for phones (the slice the poster shows there). The plant film is
 * served exactly as supplied.
 */
import type { StaticImageData } from "next/image";
import facadePoster from "@/assets/images/backdrops/hero-facade-poster.jpg";
import dronePoster from "@/assets/images/backdrops/hero-drone-poster.jpg";
import plantPoster from "@/assets/images/backdrops/hero-plant-poster.png";
import glassTowers from "@/assets/images/backdrops/glass-towers.jpg";
import ironGate from "@/assets/images/backdrops/iron-gate.webp";
import refinery from "@/assets/images/industries/chemical-refinery.jpg";
import openPit from "@/assets/images/industries/mining-open-pit.webp";

export type HeroImageSlide = { kind: "image"; src: StaticImageData; position: string; ms: number };
/** `position` anchors the poster and the wide film; the portrait cut is already framed. */
export type HeroVideoSlide = { kind: "video"; poster: StaticImageData; large: string; portrait: string; position: string; ms: number };
export type HeroSlide = HeroImageSlide | HeroVideoSlide;

/** Films alternate with stills, so no two films meet even across the loop. */
const heroSlides: HeroSlide[] = [
  { kind: "video", poster: facadePoster, large: "/media/hero-facade-1080.mp4", portrait: "/media/hero-facade-portrait.mp4", position: "object-center portrait:object-[60%_50%]", ms: 7700 },
  { kind: "image", src: refinery, position: "object-[60%_50%]", ms: 6500 },
  { kind: "video", poster: plantPoster, large: "/media/hero-plant.mp4", portrait: "/media/hero-plant.mp4", position: "object-center portrait:object-[55%_50%]", ms: 9000 },
  { kind: "image", src: glassTowers, position: "object-center", ms: 6500 },
  { kind: "video", poster: dronePoster, large: "/media/hero-drone-1080.mp4", portrait: "/media/hero-drone-portrait.mp4", position: "object-center portrait:object-[60%_50%]", ms: 7800 },
];

export const BACKDROPS = {
  /** An open-pit mine from above, its benches curving away (closing section) */
  closing: openPit,
  /** A wrought-iron gate in a brick gateway, above Mission and Vision */
  gate: ironGate,
  /** The hero slides, in order, each with where its picture is anchored and how long it shows */
  heroSlides,
};

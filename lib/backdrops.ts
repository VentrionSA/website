/**
 * Section photography. The hero image (hero-wake.jpg) is the wake from Ventrion's own
 * hero design, cleaned of its type and set to the page ivory. The others are Ventrion's
 * own choices of photograph. Replace files in assets/images/backdrops at the same paths.
 *
 * The hero films live in public/media, H.264 without sound: a 1080p cut for wide screens and
 * a 608×1080 portrait cut for phones, which is the slice the phone shows of the wide film, so
 * the poster (the wide film's first frame, set at the same position) hands over invisibly.
 * The facade runs 2.0–11.5 s of its source; the drone 4.0–13.6 s of its 4K master, cropped
 * clear of the hotel sign on the right.
 */
import type { StaticImageData } from "next/image";
import hero from "@/assets/images/backdrops/hero-wake.jpg";
import facadePoster from "@/assets/images/backdrops/hero-facade-poster.jpg";
import dronePoster from "@/assets/images/backdrops/hero-drone-poster.jpg";
import gulfSunset from "@/assets/images/backdrops/gulf-sunset.jpg";
import coastBridge from "@/assets/images/backdrops/coast-bridge.jpg";
import glassTowers from "@/assets/images/backdrops/glass-towers.jpg";
import iceWater from "@/assets/images/backdrops/ice-water.jpg";
import ironGate from "@/assets/images/backdrops/iron-gate.webp";

export type HeroImageSlide = { kind: "image"; src: StaticImageData; position: string; ms: number };
/** `position` anchors the poster and the wide film; the portrait cut is already framed. */
export type HeroVideoSlide = { kind: "video"; poster: StaticImageData; large: string; portrait: string; position: string; ms: number };
export type HeroSlide = HeroImageSlide | HeroVideoSlide;

/**
 * Films alternate with stills, so no two films meet even across the loop: the abstract facade
 * opens (moving from the first frame, no place named), Ventrion's own wake leads the stills
 * (its diagonal picks up the facade's), the towers' upward view hands over to the drone's
 * climb, and the coast's blue hands back to the facade.
 */
const heroSlides: HeroSlide[] = [
  { kind: "video", poster: facadePoster, large: "/media/hero-facade-1080.mp4", portrait: "/media/hero-facade-portrait.mp4", position: "object-center portrait:object-[60%_50%]", ms: 7700 },
  { kind: "image", src: hero, position: "object-[74%_50%] md:object-[80%_50%] lg:object-right", ms: 6500 },
  { kind: "image", src: glassTowers, position: "object-center", ms: 6500 },
  { kind: "video", poster: dronePoster, large: "/media/hero-drone-1080.mp4", portrait: "/media/hero-drone-portrait.mp4", position: "object-center portrait:object-[60%_50%]", ms: 7800 },
  { kind: "image", src: coastBridge, position: "object-[36%_50%] md:object-[62%_50%]", ms: 6500 },
];

export const BACKDROPS = {
  /** A ship's wake on misted green water, running to the top right */
  hero,
  /** A Gulf city at sunset across the water, the sky alight above its towers (the roadside
   *  lamp post, barrier and a road sign taken out) */
  reach: gulfSunset,
  /** Pack ice breaking into clear blue water ("We bring the world to them") */
  closing: iceWater,
  /** A wrought-iron gate in a brick gateway, above Mission and Vision */
  gate: ironGate,
  /** The hero slides, in order, each with where its picture is anchored and how long it shows */
  heroSlides,
};

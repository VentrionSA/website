/**
 * Section photography. The hero image (hero-wake.jpg) is the wake from Ventrion's own
 * hero design, cleaned of its type and set to the page ivory. The others are Ventrion's
 * own choices of photograph. Replace files in assets/images/backdrops at the same paths.
 *
 * The hero films live in public/media at two sizes (1080p for wide screens, 720p for
 * phones), H.264 without sound, each with a poster that is its first frame.
 */
import type { StaticImageData } from "next/image";
import hero from "@/assets/images/backdrops/hero-wake.jpg";
import facadePoster from "@/assets/images/backdrops/hero-facade-poster.jpg";
import dronePoster from "@/assets/images/backdrops/hero-drone-poster.jpg";
import gulfSunset from "@/assets/images/backdrops/gulf-sunset.jpg";
import coastBridge from "@/assets/images/backdrops/coast-bridge.jpg";
import glassTowers from "@/assets/images/backdrops/glass-towers.jpg";
import riverEvening from "@/assets/images/backdrops/river-evening.jpg";
import iceWater from "@/assets/images/backdrops/ice-water.jpg";
import ironGate from "@/assets/images/backdrops/iron-gate.webp";

export type HeroImageSlide = { kind: "image"; src: StaticImageData; position: string; ms: number };
export type HeroVideoSlide = { kind: "video"; poster: StaticImageData; large: string; small: string; position: string; ms: number };
export type HeroSlide = HeroImageSlide | HeroVideoSlide;

const heroSlides: HeroSlide[] = [
  { kind: "video", poster: facadePoster, large: "/media/hero-facade-1080.mp4", small: "/media/hero-facade-720.mp4", position: "object-[60%_50%]", ms: 11000 },
  { kind: "image", src: hero, position: "object-[74%_50%] md:object-[80%_50%] lg:object-right", ms: 6500 },
  { kind: "video", poster: dronePoster, large: "/media/hero-drone-1080.mp4", small: "/media/hero-drone-720.mp4", position: "object-center", ms: 11000 },
  { kind: "image", src: glassTowers, position: "object-center", ms: 6500 },
  { kind: "image", src: coastBridge, position: "object-[62%_50%]", ms: 6500 },
  { kind: "image", src: riverEvening, position: "object-[30%_50%]", ms: 6500 },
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

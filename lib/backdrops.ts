/**
 * Section photography and the hero's slides, all Ventrion's own choices. Industry pictures
 * live in assets/images/industries and are used at their original quality.
 *
 * The hero films live in public/media, H.264 without sound: the facade and the city as 1080p cuts for
 * wide screens only. The warehouse was cropped to its top 70% (1430x1400) to lose the empty foreground floor;
 * at that aspect the phone stage shows its full height, so a vertical `position` no longer moves it.
 */
import type { StaticImageData } from "next/image";
import dronePoster from "@/assets/images/backdrops/hero-drone-poster.jpg";
import glassTowers from "@/assets/images/backdrops/glass-towers.jpg";
import ironGate from "@/assets/images/backdrops/iron-gate.webp";
import iceWater from "@/assets/images/backdrops/ice-water.jpg";
import petra from "@/assets/images/backdrops/contact-petra-siq.jpg";
import sulfurShip from "@/assets/images/backdrops/hero-sulfur-ship.jpg";
import waterTower from "@/assets/images/backdrops/hero-water-tower.jpg";
import vesselHighway from "@/assets/images/backdrops/hero-vessel-highway.webp";
import warehouse from "@/assets/images/backdrops/hero-warehouse.webp";

/** `only` limits a slide to phones (below 768 px) or to wider screens. */
type Only = { only?: "phone" | "desktop" };
/** `position` frames the picture on phones, where it fills the screen; wider screens show it across their full width. */
export type HeroImageSlide = { kind: "image"; src: StaticImageData; position: string; ms: number } & Only;
/** A film and its poster (the film's first frame). */
export type HeroVideoSlide = { kind: "video"; poster: StaticImageData; film: string; position: string; ms: number } & Only;
export type HeroSlide = HeroImageSlide | HeroVideoSlide;

/**
 * The owner's order. Wide screens: the Khobar water tower, the sulphur port, the glass towers and the
 * city film (the building-facade film was dropped at the owner's request). Phones: the sulphur port, the
 * vessel highway (two container ships passing under a road bridge, seen from above), the glass towers and
 * a lit warehouse (no film on phones). On phones each picture fills the screen, framed by its
 * `position`; wider screens show it across their full width (see Hero.tsx).
 */
const heroSlides: HeroSlide[] = [
  { kind: "image", src: waterTower, position: "object-[50%_45%]", ms: 5000, only: "desktop" },
  { kind: "image", src: sulfurShip, position: "object-[62%_50%]", ms: 5000 },
  { kind: "image", src: vesselHighway, position: "object-center", ms: 5000, only: "phone" },
  { kind: "image", src: glassTowers, position: "object-center", ms: 5000 },
  { kind: "video", poster: dronePoster, film: "/media/hero-drone-1080.mp4", position: "object-center", ms: 6000, only: "desktop" },
  { kind: "image", src: warehouse, position: "object-center", ms: 5000, only: "phone" },
];

export const BACKDROPS = {
  /** Pack ice breaking into clear blue water (closing: "We bring the world to them") */
  closing: iceWater,
  /** A wrought-iron gate in a brick gateway, above Mission and Vision */
  gate: ironGate,
  /** The Treasury at Petra glimpsed through the walls of the Siq (behind "Contact us"); a tall photograph */
  contact: petra,
  /** The hero slides, in order, each with how it is framed on phones and how long it shows */
  heroSlides,
};

/**
 * Section photography and the hero's slides, all Ventrion's own choices. Industry pictures
 * live in assets/images/industries and are used at their original quality.
 *
 * The hero films live in public/media (H.264, no sound), each with a poster that is its first frame.
 */
import type { StaticImageData } from "next/image";
import facadePoster from "@/assets/images/backdrops/hero-facade-poster.jpg";
import dronePoster from "@/assets/images/backdrops/hero-drone-poster.jpg";
import plantPoster from "@/assets/images/backdrops/hero-plant-poster.png";
import glassTowers from "@/assets/images/backdrops/glass-towers.jpg";
import ironGate from "@/assets/images/backdrops/iron-gate.webp";
import iceWater from "@/assets/images/backdrops/ice-water.jpg";
import petra from "@/assets/images/backdrops/contact-petra.webp";
import kingdomTower from "@/assets/images/backdrops/hero-kingdom-tower.jpg";
import sulfurShip from "@/assets/images/backdrops/hero-sulfur-ship.jpg";
import tanks from "@/assets/images/backdrops/hero-tanks.jpg";
import waterTower from "@/assets/images/backdrops/hero-water-tower.jpg";

/** `only` limits a slide to phones (below 768 px) or to wider screens. */
type Only = { only?: "phone" | "desktop" };
export type HeroImageSlide = { kind: "image"; src: StaticImageData; ms: number } & Only;
/** A film and its poster (the film's first frame). */
export type HeroVideoSlide = { kind: "video"; poster: StaticImageData; film: string; ms: number } & Only;
export type HeroSlide = HeroImageSlide | HeroVideoSlide;

const facade = { kind: "video", poster: facadePoster, film: "/media/hero-facade-1080.mp4", ms: 7700 } as const;

/**
 * The owner's order: first the Kingdom Centre on phones (the facade film on wide screens), then the
 * sulphur port, the tank farm and the Khobar water tower everywhere; the earlier slides follow.
 * Every picture is shown whole (see Hero.tsx), never cropped.
 */
const heroSlides: HeroSlide[] = [
  { kind: "image", src: kingdomTower, ms: 6500, only: "phone" },
  { ...facade, only: "desktop" },
  { kind: "image", src: sulfurShip, ms: 6500 },
  { kind: "image", src: tanks, ms: 6500 },
  { kind: "image", src: waterTower, ms: 6500 },
  { ...facade, only: "phone" },
  { kind: "video", poster: plantPoster, film: "/media/hero-plant.mp4", ms: 9000 },
  { kind: "image", src: glassTowers, ms: 6500 },
  { kind: "video", poster: dronePoster, film: "/media/hero-drone-1080.mp4", ms: 7800 },
];

export const BACKDROPS = {
  /** Pack ice breaking into clear blue water (closing: "We bring the world to them") */
  closing: iceWater,
  /** A wrought-iron gate in a brick gateway, above Mission and Vision */
  gate: ironGate,
  /** The Treasury at Petra, carved into the rose-red cliff (behind "Contact us") */
  contact: petra,
  /** The hero slides, in order, each with how long it shows */
  heroSlides,
};

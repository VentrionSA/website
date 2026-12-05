/**
 * Section photography and the hero's slides, all Ventrion's own choices. Industry pictures
 * live in assets/images/industries and are used at their original quality.
 *
 * The hero films live in public/media, H.264 without sound: a 1080p cut for wide screens and, for
 * the facade and the drone, a 608×1080 portrait cut for phones held upright (the slice the poster
 * shows there). The plant film is served exactly as supplied.
 */
import type { StaticImageData } from "next/image";
import facadePoster from "@/assets/images/backdrops/hero-facade-poster.jpg";
import dronePoster from "@/assets/images/backdrops/hero-drone-poster.jpg";
import plantPoster from "@/assets/images/backdrops/hero-plant-poster.png";
import glassTowers from "@/assets/images/backdrops/glass-towers.jpg";
import ironGate from "@/assets/images/backdrops/iron-gate.webp";
import iceWater from "@/assets/images/backdrops/ice-water.jpg";
import petra from "@/assets/images/backdrops/contact-petra-siq.jpg";
import kingdomTower from "@/assets/images/backdrops/hero-kingdom-centre.webp";
import sulfurShip from "@/assets/images/backdrops/hero-sulfur-ship.jpg";
import tanks from "@/assets/images/backdrops/hero-tanks.jpg";
import waterTower from "@/assets/images/backdrops/hero-water-tower.jpg";

/** `only` limits a slide to phones (below 768 px) or to wider screens. */
type Only = { only?: "phone" | "desktop" };
/** `position` frames the picture on phones, where it fills the screen; wider screens show it whole. */
export type HeroImageSlide = { kind: "image"; src: StaticImageData; position: string; ms: number } & Only;
/** A film and its poster (the film's first frame); `portrait` is a cut already framed for phones held upright. */
export type HeroVideoSlide = { kind: "video"; poster: StaticImageData; film: string; portrait?: string; position: string; ms: number } & Only;
export type HeroSlide = HeroImageSlide | HeroVideoSlide;

const facade = { kind: "video", poster: facadePoster, film: "/media/hero-facade-1080.mp4", portrait: "/media/hero-facade-portrait.mp4", position: "object-[60%_50%]", ms: 6000 } as const;

/**
 * The owner's order: first the Kingdom Centre on phones (the facade film on wide screens), then the
 * sulphur port, the tank farm and the Khobar water tower everywhere; the earlier slides follow.
 * On phones each picture fills the screen, framed by its `position`; wider screens show it whole
 * (see Hero.tsx).
 */
const heroSlides: HeroSlide[] = [
  { kind: "image", src: kingdomTower, position: "object-center", ms: 5000, only: "phone" },
  { ...facade, only: "desktop" },
  { kind: "image", src: sulfurShip, position: "object-[62%_50%]", ms: 5000 },
  { kind: "image", src: tanks, position: "object-center", ms: 5000 },
  { kind: "image", src: waterTower, position: "object-[50%_45%]", ms: 5000 },
  { ...facade, only: "phone" },
  { kind: "video", poster: plantPoster, film: "/media/hero-plant.mp4", position: "object-[55%_50%]", ms: 7000 },
  { kind: "image", src: glassTowers, position: "object-center", ms: 5000 },
  { kind: "video", poster: dronePoster, film: "/media/hero-drone-1080.mp4", portrait: "/media/hero-drone-portrait.mp4", position: "object-[60%_50%]", ms: 6000 },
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

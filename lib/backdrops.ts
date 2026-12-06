/**
 * Section photography and the hero's slides, all Ventrion's own choices. Industry pictures
 * live in assets/images/industries and are used at their original quality.
 *
 * The hero films live in public/media, H.264 without sound: the facade and the drone as 1080p cuts for
 * wide screens only; the plant film, served exactly as supplied, is the one film on phones.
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
import sulfurYard from "@/assets/images/backdrops/hero-sulfur-yard-aerial.jpg";
import containerBridge from "@/assets/images/backdrops/hero-container-bridge.jpg";
import warehouse from "@/assets/images/backdrops/hero-warehouse.webp";

/** `only` limits a slide to phones (below 768 px) or to wider screens. */
type Only = { only?: "phone" | "desktop" };
/** `position` frames the picture on phones, where it fills the screen; wider screens show it across their full width. */
export type HeroImageSlide = { kind: "image"; src: StaticImageData; position: string; ms: number } & Only;
/** A film and its poster (the film's first frame). */
export type HeroVideoSlide = { kind: "video"; poster: StaticImageData; film: string; position: string; ms: number } & Only;
export type HeroSlide = HeroImageSlide | HeroVideoSlide;

/**
 * The owner's order. Wide screens: the facade film, the sulphur port, the Khobar water tower, the plant
 * film, the glass towers and the drone film. Phones: the Kingdom Centre, the sulphur port, the tank
 * farm, the sulphur yard from above, a container ship under a bridge, the plant film (the one film on
 * phones), the glass towers and a lit warehouse. On phones each picture fills the screen, framed by its
 * `position`; wider screens show it across their full width (see Hero.tsx).
 */
const heroSlides: HeroSlide[] = [
  { kind: "image", src: kingdomTower, position: "object-center", ms: 5000, only: "phone" },
  { kind: "video", poster: facadePoster, film: "/media/hero-facade-1080.mp4", position: "object-center", ms: 6000, only: "desktop" },
  { kind: "image", src: sulfurShip, position: "object-[62%_50%]", ms: 5000 },
  { kind: "image", src: tanks, position: "object-center", ms: 5000, only: "phone" },
  { kind: "image", src: waterTower, position: "object-[50%_45%]", ms: 5000, only: "desktop" },
  { kind: "image", src: sulfurYard, position: "object-center", ms: 5000, only: "phone" },
  { kind: "image", src: containerBridge, position: "object-center", ms: 5000, only: "phone" },
  { kind: "video", poster: plantPoster, film: "/media/hero-plant.mp4", position: "object-[55%_50%]", ms: 7000 },
  { kind: "image", src: glassTowers, position: "object-center", ms: 5000 },
  { kind: "video", poster: dronePoster, film: "/media/hero-drone-1080.mp4", position: "object-center", ms: 6000, only: "desktop" },
  { kind: "image", src: warehouse, position: "object-[50%_55%]", ms: 5000, only: "phone" },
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

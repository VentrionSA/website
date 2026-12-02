/**
 * Section photography. The hero image (hero-wake.jpg) is the wake from Ventrion's own
 * hero design, cleaned of its type and set to the page ivory. The others are Ventrion's
 * own choices of photograph. Replace files in assets/images/backdrops at the same paths.
 */
import hero from "@/assets/images/backdrops/hero-wake.jpg";
import gulfSunset from "@/assets/images/backdrops/gulf-sunset.jpg";
import jetBoarding from "@/assets/images/backdrops/jet-boarding.jpg";
import coastBridge from "@/assets/images/backdrops/coast-bridge.jpg";
import glassTowers from "@/assets/images/backdrops/glass-towers.jpg";
import riverEvening from "@/assets/images/backdrops/river-evening.jpg";
import iceWater from "@/assets/images/backdrops/ice-water.jpg";
import ironGate from "@/assets/images/backdrops/iron-gate.webp";

export const BACKDROPS = {
  /** A ship's wake on misted green water, running to the top right */
  hero,
  /** A Gulf city at sunset across the water, the sky alight above its towers (the roadside
   *  lamp post, barrier and a road sign taken out) */
  reach: gulfSunset,
  /** Walking out to a private jet together ("Speak with Ventrion directly") */
  contact: jetBoarding,
  /** Pack ice breaking into clear blue water ("We bring the world to them") */
  closing: iceWater,
  /** A wrought-iron gate in a brick gateway, above Mission and Vision */
  gate: ironGate,
  /** The hero slides, in order, each with where its picture is anchored */
  heroSlides: [
    { src: coastBridge, position: "object-[62%_50%]" },
    { src: glassTowers, position: "object-center" },
    { src: riverEvening, position: "object-[30%_50%]" },
    { src: hero, position: "object-[74%_50%] md:object-[80%_50%] lg:object-right" },
  ],
};

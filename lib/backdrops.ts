/**
 * Section photography. The hero image (hero-wake.jpg) is the wake from Ventrion's own
 * hero design, cleaned of its type and set to the page ivory. The others are Ventrion's
 * own choices of photograph. Replace files in assets/images/backdrops at the same paths.
 */
import hero from "@/assets/images/backdrops/hero-wake.jpg";
import gulfSunset from "@/assets/images/backdrops/gulf-sunset.jpg";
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
  /** Pack ice breaking into clear blue water ("We bring the world to them") */
  closing: iceWater,
  /** A wrought-iron gate in a brick gateway, above Mission and Vision */
  gate: ironGate,
  /** The hero slides, in order; `src` entries are images, `video` entries are MP4 backgrounds */
  heroSlides: [
    { src: coastBridge, position: "object-[62%_50%]" },
    { video: "https://pub-0d530fac6991458aa6853f424f9dee74.r2.dev/Home_Form_Video.mp4", position: "object-center" },
    { src: glassTowers, position: "object-center" },
    { video: "https://pub-0d530fac6991458aa6853f424f9dee74.r2.dev/drone-view-of-billionaires-row-group-of-luxury-r-2025-12-17-13-32-21-utc.mp4", position: "object-center" },
    { src: riverEvening, position: "object-[30%_50%]" },
    { src: hero, position: "object-[74%_50%] md:object-[80%_50%] lg:object-right" },
  ],
};

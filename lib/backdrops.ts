/**
 * Section photography. The hero image (hero-wake.jpg) is the wake from Ventrion's own
 * hero design, cleaned of its type and set to the page ivory. The others are Ventrion's
 * own choices of photograph. Replace files in assets/images/backdrops at the same paths.
 */
import hero from "@/assets/images/backdrops/hero-wake.jpg";
import gulfSunset from "@/assets/images/backdrops/gulf-sunset.jpg";
import jetBoarding from "@/assets/images/backdrops/jet-boarding.jpg";
import worldFlags from "@/assets/images/backdrops/world-flags.jpg";

export const BACKDROPS = {
  /** A ship's wake on misted green water, running to the top right */
  hero,
  /** A Gulf city at sunset across the water, the sky alight above its towers (the roadside
   *  lamp post, barrier and a road sign taken out) */
  reach: gulfSunset,
  /** Walking out to a private jet together ("Speak with Ventrion directly") */
  contact: jetBoarding,
  /** A gilded figure before the flags of many nations ("We bring the world to them") */
  closing: worldFlags,
};

import { Hero } from "@/components/sections/Hero";
import { Introduction } from "@/components/sections/Introduction";
import { Network } from "@/components/sections/Network";
import { ShortestPath } from "@/components/sections/ShortestPath";
import { MissionVision } from "@/components/sections/MissionVision";
import { WayWeWork } from "@/components/sections/principles/WayWeWork";
import { Values } from "@/components/sections/Values";
import { Closing } from "@/components/sections/Closing";
import { Contact } from "@/components/sections/Contact";
import { Preloader } from "@/components/layout/Preloader";

export default function HomePage() {
  return (
    <main id="main">
      <Preloader />
      <noscript>
        <style>{"#preloader{display:none}"}</style>
      </noscript>
      <Hero />
      <Introduction />
      <Network />
      <ShortestPath />
      <MissionVision />
      <WayWeWork />
      <Values />
      <Closing />
      <Contact />
    </main>
  );
}

import { Intro, Gauge } from "@/components/Intro";
import { Hero } from "@/components/Hero";
import { Featured } from "@/components/Featured";
import { Dive } from "@/components/Dive";
import { Gear, Contact, Footer } from "@/components/Abyss";
import { Ocean } from "@/components/Ocean";

export default function Home() {
  return (
    <>
      {/* water layers drawn by the ocean script: background jellyfish, then snow, the trail and the near jellyfish */}
      <canvas id="deep" aria-hidden="true" />
      <canvas id="sea" aria-hidden="true" />
      <div className="vig" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <Intro />
      <svg id="measure" aria-hidden="true">
        <path id="mp" d="M0,0" />
      </svg>
      <Gauge />
      <div className="layer">
        <main>
          <div className="intro-run" id="run">
            <Hero />
          </div>
          <Featured />
          <Dive />
          <Gear />
          <Contact />
        </main>
      </div>
      <Footer />
      <Ocean />
    </>
  );
}

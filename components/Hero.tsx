import Image from "next/image";
import portrait from "@/assets/lovey.jpg";
import { Ext, SoundButton } from "./Ext";
import { site, vars } from "@/lib/content";

export function Hero() {
  return (
    <section className="hero" id="top" data-depth="0">
      <header className="wrap nav">
        <a className="logo" href="#top" aria-label={`${site.nick}, back to top`}>
          {site.nick}
          <i />
        </a>
        <nav className="links" aria-label="Sections">
          <a href="#dive">The dive</a>
          <a href="#gear">Gear</a>
          <Ext href={site.github}>GitHub</Ext>
          <SoundButton className="btn sm" label="Sound off" ariaLabel="Ocean sound" />
          <a className="btn pri sm" href="#contact">
            Hire me
          </a>
        </nav>
      </header>
      <div className="wrap hero-in">
        <p className="zone-tag">
          <b>0 m</b> · sunlight zone · {site.place}
        </p>
        <h1 className="name" aria-label={site.name}>
          <span className="w">Lovepreet</span>
          <span className="w" style={vars({ "--o": "450ms" })}>
            Bhatia
          </span>
        </h1>
        <div className="hero-row">
          <Image className="pic" src={portrait} alt={`Portrait of ${site.name}`} width={520} height={650} preload />
          <div>
            <p className="aka">
              Everyone calls me <b>{site.nick}</b>.
            </p>
            <p className="bio">{site.bio}</p>
          </div>
        </div>
        <div className="cta">
          <a className="btn pri" href="#dive">
            Start the dive
          </a>
          <SoundButton className="btn" label="Turn on ocean sound" />
        </div>
      </div>
      <button className="psst" id="tapBtn" type="button">
        Tap the jellyfish
      </button>
    </section>
  );
}

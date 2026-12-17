import { SoundButton } from "./Ext";
import { depthIndex, site } from "@/lib/content";

/** Full-screen opening: scrolling swims you through the jellyfish's bell and into the page. */
export function Intro() {
  return (
    <div className="intro" id="intro">
      <canvas id="introCv" aria-hidden="true" />
      <p className="i-name" id="iName" aria-hidden="true">
        {site.name}
      </p>
      <p className="i-top">
        <b>{site.nick}</b> portfolio
      </p>
      <div className="i-btns">
        <SoundButton className="ibtn" label="Sound off" />
        <button className="ibtn" id="skipIntro" type="button">
          Skip intro
        </button>
      </div>
      <button className="i-hint" id="diveIn" type="button">
        Scroll to swim in
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M12 4v15M6 13l6 6 6-6"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}

/** Depth readout and section index on the right edge. */
export function Gauge() {
  return (
    <nav className="gauge" aria-label="Depth index">
      <div className="gd" id="gd" aria-hidden="true">
        0 m
      </div>
      <div className="gz" id="gz" aria-hidden="true">
        Sunlight zone
      </div>
      <ol className="gidx" id="gidx">
        {depthIndex.map((d) => (
          <li key={d.href}>
            <a href={d.href} data-go={d.go}>
              {d.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

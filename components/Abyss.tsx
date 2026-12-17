import { Ext } from "./Ext";
import { gear, site, vars } from "@/lib/content";

export function Gear() {
  return (
    <section className="gear wrap" id="gear" aria-labelledby="gear-h" data-depth="3000">
      <div className="sec-head">
        <h2 id="gear-h">
          <span className="ini">D</span>ive gear
        </h2>
        <p>The languages, frameworks and tools I take on every dive.</p>
      </div>
      <div className="racks">
        {gear.map((r) => (
          <div className="rack" key={r.title} style={vars({ "--c": r.c })}>
            <h3>{r.title}</h3>
            <ul className="tags">
              {r.items.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

const ridge1 =
  "M0 196 C110 160 210 178 320 168 S520 128 640 158 S860 184 980 150 S1200 128 1300 158 S1400 178 1440 168";
const ridge2 = "M0 238 C90 206 180 222 262 212 S420 186 520 216 S700 240 820 220 S1010 196 1120 218 S1320 242 1440 222";

/** The seafloor: contact details, with sea fans and glints drawn in by the ocean script. */
export function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-h" data-depth="4000">
      <div className="wrap contact-in">
        <div>
          <p className="zone-tag">
            <b>4,000 m</b> · the abyss
          </p>
          <h2 id="contact-h">
            <span className="ini">S</span>end a signal
          </h2>
          <p className="lead">
            You made it to the seafloor. Nothing this deep but my inbox, and I reply fast. Open to software engineering
            and ML roles.
          </p>
          <div className="mail">
            <span>{site.email}</span>
            <button className="btn sm pri" type="button" data-copy={site.email}>
              Copy email
            </button>
          </div>
          <p className="go">
            <a className="btn sm" href={`mailto:${site.email}`}>
              Write an email
            </a>
            <Ext className="btn sm" href={site.linkedin}>
              LinkedIn
            </Ext>
            <Ext className="btn sm" href={site.github}>
              GitHub
            </Ext>
          </p>
        </div>
        <div id="spot2" aria-hidden="true" />
      </div>
      <svg className="floor" viewBox="0 0 1440 280" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <defs>
          <linearGradient id="rk" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0b1130" />
            <stop offset="1" stopColor="#03050f" />
          </linearGradient>
          <linearGradient id="rk2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#060a1f" />
            <stop offset="1" stopColor="#020309" />
          </linearGradient>
        </defs>
        <path d={`${ridge1} V280 H0Z`} fill="url(#rk)" />
        <path d={ridge1} fill="none" stroke="rgba(180,190,255,.09)" strokeWidth="1.2" />
        <g id="fans" />
        <path d={`${ridge2} V280 H0Z`} fill="url(#rk2)" />
        <path d={ridge2} fill="none" stroke="rgba(180,190,255,.1)" strokeWidth="1.2" />
        <ellipse cx="610" cy="232" rx="70" ry="26" fill="#050817" />
        <ellipse cx="1180" cy="226" rx="54" ry="20" fill="#050817" />
        <g id="glints" />
      </svg>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="foot" data-depth="4200">
      <div className="wrap">
        <p>
          © 2026 {site.name} · {site.place}
        </p>
        <nav aria-label="Elsewhere">
          <Ext href={site.github}>GitHub</Ext>
          <Ext href={site.linkedin}>LinkedIn</Ext>
          <a href="#top">Back to the surface</a>
        </nav>
      </div>
    </footer>
  );
}

import { Art } from "./Art";
import { Ext } from "./Ext";
import { featured, vars } from "@/lib/content";

/** A fanned deck of the five builds worth seeing first. */
export function Featured() {
  return (
    <section className="featured wrap" id="featured" aria-labelledby="feat-h" data-depth="10">
      <div className="sec-head">
        <h2 id="feat-h">
          <span className="ini">F</span>eatured builds
        </h2>
        <p>
          Five things I&apos;d show you first. Each card has a live link, and the full story waits at its stop further
          down the dive.
        </p>
      </div>
      <div className="deck" id="deck">
        {featured.map((f) => (
          <article className="fc" key={f.title} style={vars({ "--c": f.c, "--c2": f.c2, zIndex: f.z })}>
            <div className="art">
              <Art name={f.art} />
            </div>
            <div className="fb">
              <p className="meta">
                <span className="yr" style={vars({ "--c": f.c })}>
                  {f.year}
                </span>
                {f.kind}
              </p>
              <h3>{f.title}</h3>
              <p>{f.blurb}</p>
              <p className="go">
                <Ext className="btn sm pri" href={f.live}>
                  Live
                </Ext>
                <a className="btn sm" href={f.stop}>
                  Its stop
                </a>
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

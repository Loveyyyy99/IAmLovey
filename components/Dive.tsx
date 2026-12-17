import { Ext } from "./Ext";
import { dive, vars, type Stop } from "@/lib/content";

/** The roadmap: a trail down the middle with depth zones and staggered stops. The guide jellyfish swims along it. */
export function Dive() {
  return (
    <section className="route" id="dive" aria-labelledby="dive-h">
      <div className="wrap sec-head">
        <h2 id="dive-h">
          <span className="ini">T</span>he dive so far
        </h2>
        <p>
          Scroll and follow the jellyfish down. Every light on the way is a school, a side quest or something I built,
          from the sunlit surface to the deep water where things make their own light.
        </p>
      </div>
      <ol className="wrap route-grid" id="grid">
        {dive.map((item, i) =>
          item.type === "zone" ? (
            <li className="zone" id={item.id} data-depth={item.depth} key={item.id}>
              <b>{item.name}</b>
              <span>{item.note}</span>
            </li>
          ) : (
            <StopCard stop={item} key={item.id ?? i} />
          ),
        )}
      </ol>
    </section>
  );
}

function StopCard({ stop: s }: { stop: Stop }) {
  return (
    <li id={s.id} className={`stop ${s.side}${s.feat ? " feat" : ""}`} style={vars({ "--c": s.c })}>
      <article className="card">
        <p className="meta">
          <span className="yr">{s.year}</span>
          {s.kind}
        </p>
        <h3>{s.title}</h3>
        {s.body?.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        {s.list && (
          <ul className="list">
            {s.list.map((li, i) => (
              <li key={i}>{li}</li>
            ))}
          </ul>
        )}
        {s.pip && (
          <div className="pip">
            <code>{s.pip}</code>
            <button className="copy" type="button" data-copy={s.pip}>
              Copy
            </button>
          </div>
        )}
        {s.tags && (
          <ul className="tags">
            {s.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}
        {s.links && (
          <p className="go">
            {s.links.map((l) => (
              <Ext key={l.href} className={`btn sm${l.primary ? " pri" : ""}`} href={l.href}>
                {l.label}
              </Ext>
            ))}
          </p>
        )}
      </article>
    </li>
  );
}

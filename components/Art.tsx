/** Line drawings on the featured cards, one per build. */
export type ArtName = "wave" | "steps" | "rings" | "clouds" | "bars";

const ink = "rgba(255,255,255,.8)";

export function Art({ name }: { name: ArtName }) {
  return (
    <svg viewBox="0 0 250 150" aria-hidden="true">
      {name === "wave" && (
        <g fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round">
          <path d="M28 62 q10-24 20 0 t20 0 t20 0 t20 0 t20 0" />
          <path d="M150 50 h70 M150 66 h56 M150 82 h64 M150 98 h40" opacity=".85" />
          <path d="M128 62 l12 0 M134 56 l6 6-6 6" />
        </g>
      )}
      {name === "steps" && (
        <g fill="none" stroke={ink} strokeWidth="2">
          <path d="M50 75 H200" opacity=".5" />
          <circle cx="50" cy="75" r="13" />
          <circle cx="100" cy="75" r="13" />
          <circle cx="150" cy="75" r="13" />
          <circle cx="200" cy="75" r="13" fill="rgba(255,255,255,.85)" />
          <path d="M44 75 l4 5 8-10 M94 75 l4 5 8-10 M144 75 l4 5 8-10" strokeLinecap="round" />
        </g>
      )}
      {name === "rings" && (
        <>
          <g fill="none" stroke={ink} strokeWidth="2">
            <circle cx="125" cy="75" r="18" />
            <circle cx="125" cy="75" r="36" opacity=".6" />
            <circle cx="125" cy="75" r="54" opacity=".3" />
            <path d="M125 15 v20 M125 115 v20 M65 75 h20 M165 75 h20" strokeLinecap="round" />
          </g>
          <g fill="rgba(255,255,255,.9)">
            <circle cx="150" cy="52" r="3.5" />
            <circle cx="98" cy="96" r="3.5" />
            <circle cx="160" cy="98" r="3" />
            <circle cx="92" cy="55" r="2.5" />
          </g>
        </>
      )}
      {name === "clouds" && (
        <g fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M52 92 a16 16 0 0 1 4-31 a22 22 0 0 1 42 4 a14 14 0 0 1 2 27 Z" />
          <path d="M150 92 a16 16 0 0 1 4-31 a22 22 0 0 1 42 4 a14 14 0 0 1 2 27 Z" />
          <path d="M106 70 h36 M136 64 l6 6-6 6 M144 86 h-36 M114 80 l-6 6 6 6" />
        </g>
      )}
      {name === "bars" && (
        <g fill="rgba(255,255,255,.18)" stroke={ink} strokeWidth="2">
          <rect x="58" y="96" width="20" height="28" rx="3" />
          <rect x="88" y="82" width="20" height="42" rx="3" />
          <rect x="118" y="66" width="20" height="58" rx="3" />
          <rect x="148" y="50" width="20" height="74" rx="3" />
          <rect x="178" y="34" width="20" height="90" rx="3" fill={ink} />
        </g>
      )}
    </svg>
  );
}

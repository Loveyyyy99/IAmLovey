import type { ReactNode } from "react";

/** A link that opens in a new tab when it leaves the site, and stays in place for #anchors. */
export function Ext({ href, className, children }: { href: string; className?: string; children: ReactNode }) {
  const external = /^https?:/.test(href);
  return (
    <a className={className} href={href} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
      {children}
    </a>
  );
}

export function SoundButton({ className, label, ariaLabel }: { className: string; label: string; ariaLabel?: string }) {
  return (
    <button className={`${className} snd`} type="button" aria-pressed="false" aria-label={ariaLabel}>
      <span className="bars" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span className="lbl">{label}</span>
    </button>
  );
}

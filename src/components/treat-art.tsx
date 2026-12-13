import type { ReactNode } from "react";
import type { TreatKind } from "@/lib/home-content";

// Simple drawings made for this site. Real photos can replace them later.
const drawings: Record<TreatKind, ReactNode> = {
  cake: (
    <>
      <ellipse cx="100" cy="168" rx="78" ry="10" fill="#dcc7ad" />
      <rect x="36" y="104" width="128" height="62" rx="10" fill="#6b4c3d" />
      <rect x="36" y="130" width="128" height="9" fill="#f6d9d8" />
      <path
        d="M36 114q0-18 18-18h92q18 0 18 18v8q-11 14-21 0-11 16-22 0-10 14-21 0-11 16-22 0-10 14-21 0-11 14-21 0z"
        fill="#4a2c20"
      />
      <rect x="62" y="64" width="76" height="34" rx="8" fill="#f6d9d8" />
      <circle cx="82" cy="60" r="9" fill="#b4474b" />
      <circle cx="118" cy="60" r="9" fill="#b4474b" />
      <circle cx="100" cy="55" r="10" fill="#c65a5d" />
      <path d="M100 45q4-12 14-13" stroke="#6f8a5f" strokeWidth="3" fill="none" />
    </>
  ),
  cupcake: (
    <>
      <path d="M56 106h88l-14 62H70z" fill="#b98b5f" />
      <path
        d="M76 110l6 56M100 110v56M124 110l-6 56"
        stroke="#927557"
        strokeWidth="4"
      />
      <path
        d="M48 108q-6-26 20-30 2-26 32-34 30 8 32 34 26 4 20 30z"
        fill="#f0bfc0"
      />
      <path
        d="M62 92q38 14 76 0M76 72q24 10 48 0"
        stroke="#e09fa2"
        strokeWidth="5"
        fill="none"
      />
      <circle cx="100" cy="42" r="10" fill="#b4474b" />
    </>
  ),
  cookie: (
    <>
      <circle cx="100" cy="106" r="62" fill="#c99a63" />
      <circle cx="100" cy="103" r="56" fill="#d9ad77" />
      <g fill="#4a2c20">
        <circle cx="78" cy="82" r="9" />
        <circle cx="116" cy="74" r="7" />
        <circle cx="130" cy="106" r="9" />
        <circle cx="98" cy="108" r="8" />
        <circle cx="72" cy="122" r="7" />
        <circle cx="110" cy="138" r="8" />
      </g>
    </>
  ),
  brownie: (
    <>
      <path d="M40 96l60-30 60 30-60 30z" fill="#6b4c3d" />
      <path d="M40 96v38l60 30v-38z" fill="#4a2c20" />
      <path d="M160 96v38l-60 30v-38z" fill="#321c14" />
      <g fill="#d9ad77">
        <ellipse cx="84" cy="94" rx="9" ry="5" />
        <ellipse cx="116" cy="88" rx="9" ry="5" />
        <ellipse cx="108" cy="108" rx="9" ry="5" />
      </g>
    </>
  ),
  pastry: (
    <>
      <path
        d="M28 132q8-58 72-62 64 4 72 62-14 12-34-6-38-20-76 0-20 18-34 6z"
        fill="#d9a25f"
      />
      <path
        d="M58 88l14 34M86 72l4 42M114 72l-4 42M142 88l-14 34"
        stroke="#b57c3f"
        strokeWidth="6"
        strokeLinecap="round"
      />
    </>
  ),
  bread: (
    <>
      <path
        d="M34 108q-8-40 34-42h64q42 2 34 42l-4 50q0 8-8 8H46q-8 0-8-8z"
        fill="#c08a4e"
      />
      <path
        d="M46 112q-6-30 24-32h60q30 2 24 32l-4 40H50z"
        fill="#e6c391"
      />
      <path
        d="M74 98l14 14M104 94l14 14M82 128l14 14M116 124l12 12"
        stroke="#c08a4e"
        strokeWidth="5"
        strokeLinecap="round"
      />
    </>
  ),
};

type TreatArtProps = { kind: TreatKind; className?: string };

// Decorative: the product name is always written next to it.
export function TreatArt({ kind, className = "" }: TreatArtProps) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className={className}>
      {drawings[kind]}
    </svg>
  );
}

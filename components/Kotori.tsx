// ことり: the site's own mascot, a small round bird who delivers love letters.
// Original SVG (no images, no fonts). Faces right. Works on light and dark backgrounds.

export type KotoriMood = "smile" | "happy" | "sleepy" | "worried" | "surprised";
export type KotoriCarry = "none" | "letter" | "gold-letter" | "feather";

type Props = {
  mood?: KotoriMood;
  carry?: KotoriCarry;
  // Wings flap (CSS, stops when the phone asks for less motion)
  flying?: boolean;
  className?: string;
  // Spoken label. Without it the bird is decoration and hidden from screen readers.
  label?: string;
  // Mirror so the bird faces left (for two birds facing each other)
  flip?: boolean;
};

const INK = "#2B1630";

function Eye({ mood }: { mood: KotoriMood }) {
  switch (mood) {
    case "happy":
      return <path d="M71 51 Q76 44.5 81 51" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />;
    case "sleepy":
      return <path d="M71 50 Q76 54 81 50" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />;
    case "worried":
      return (
        <g>
          <circle cx="76" cy="51" r="3.8" fill={INK} />
          <circle cx="77.3" cy="49.6" r="1.2" fill="#fff" />
          <path d="M70.5 44.5 Q75 41.5 80.5 43" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case "surprised":
      return (
        <g>
          <circle cx="76" cy="50" r="5" fill={INK} />
          <circle cx="77.8" cy="48.2" r="1.6" fill="#fff" />
        </g>
      );
    default:
      return (
        <g>
          <circle cx="76" cy="50" r="4.2" fill={INK} />
          <circle cx="77.5" cy="48.5" r="1.3" fill="#fff" />
        </g>
      );
  }
}

function Carried({ carry }: { carry: KotoriCarry }) {
  if (carry === "letter" || carry === "gold-letter") {
    const gold = carry === "gold-letter";
    return (
      <g transform="rotate(8 104 64)">
        <rect x="92" y="56" width="24" height="16" rx="2" fill={gold ? "#F3D58E" : "#FFF8F5"} stroke={gold ? "#C99545" : "#E7B9C6"} strokeWidth="1.2" />
        <path d="M92.6 56.6 L104 65.5 L115.4 56.6" fill="none" stroke={gold ? "#C99545" : "#E7B9C6"} strokeWidth="1.2" />
        <circle cx="104" cy="64.5" r="3.2" fill="#D6305A" />
      </g>
    );
  }
  if (carry === "feather") {
    return (
      <g transform="rotate(-18 106 62)">
        <path d="M96 66 C100 52 112 46 118 48 C116 56 108 66 96 66 Z" fill="#FFF4EE" stroke="#E2B86B" strokeWidth="1.2" />
        <path d="M96 66 C104 60 110 54 118 48" fill="none" stroke="#E2B86B" strokeWidth="1.2" strokeLinecap="round" />
      </g>
    );
  }
  return null;
}

export default function Kotori({ mood = "smile", carry = "none", flying = false, className, label, flip = false }: Props) {
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true as const };
  return (
    <svg viewBox="0 0 120 100" className={className} focusable="false" {...a11y}>
      <g transform={flip ? "translate(120 0) scale(-1 1)" : undefined}>
        {/* Tail */}
        <path d="M26 60 L6 48 L12 62 L4 72 L28 68 Z" fill="#E98AA6" />
        {/* Feet (hidden while flying) */}
        {!flying && (
          <path d="M54 88 L51 96 M64 88 L64 96" stroke="#C99545" strokeWidth="2.6" strokeLinecap="round" />
        )}
        {/* Body and belly */}
        <ellipse cx="58" cy="58" rx="36" ry="32" fill="#F9C9D6" />
        <ellipse cx="66" cy="68" rx="22" ry="18" fill="#FFF4EE" />
        {/* Gold crest */}
        <path d="M53 28 C49 18 55 14 58 22 C60 13 69 15 63 28 Z" fill="#E2B86B" />
        {/* Wing */}
        <g className={flying ? "kotori-wing" : undefined} style={{ transformOrigin: "52px 52px" }}>
          <path d="M38 56 C42 43 62 43 67 57 C63 70 48 74 37 68 Z" fill="#F2A3BA" />
          <path d="M44 62 C50 60 56 61 61 64" fill="none" stroke="#E98AA6" strokeWidth="1.6" strokeLinecap="round" />
        </g>
        {/* Face */}
        <ellipse cx="81" cy="61" rx="5" ry="3.2" fill="#F78BA8" opacity="0.6" />
        <Eye mood={mood} />
        <path d="M90 52 L101 56.5 L90 61 Z" fill="#E2B86B" />
        <Carried carry={carry} />
      </g>
    </svg>
  );
}

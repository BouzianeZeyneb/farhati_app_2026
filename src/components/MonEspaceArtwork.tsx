import React from "react";

/* Soft Blush & Sage Floral Corner Spray matching Mon Espace mockups */
export function MonEspaceFloralCorner({
  position = "top-left",
  className = "",
}: {
  position?: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  className?: string;
}) {
  const transformMap = {
    "top-left": "",
    "top-right": "scale(-1, 1)",
    "bottom-left": "scale(1, -1)",
    "bottom-right": "scale(-1, -1)",
  };
  const anchorClass = {
    "top-left": "top-0 start-0",
    "top-right": "top-0 end-0",
    "bottom-left": "bottom-0 start-0",
    "bottom-right": "bottom-0 end-0",
  }[position];

  return (
    <svg
      viewBox="0 0 140 120"
      aria-hidden="true"
      className={`absolute pointer-events-none select-none ${anchorClass} ${className}`}
      style={{ transform: transformMap[position] }}
    >
      <g fill="#7A9175" opacity="0.82">
        <ellipse cx="44" cy="18" rx="15" ry="5.5" transform="rotate(-16 44 18)" />
        <ellipse cx="74" cy="14" rx="13" ry="4.8" transform="rotate(10 74 14)" fill="#96AC90" />
        <ellipse cx="16" cy="48" rx="14" ry="5.2" transform="rotate(-68 16 48)" />
        <ellipse cx="48" cy="42" rx="14" ry="5" transform="rotate(26 48 42)" fill="#8CA387" />
        <ellipse cx="22" cy="76" rx="12" ry="4.5" transform="rotate(-48 22 76)" fill="#9FB59B" />
      </g>

      <path
        d="M8 10 Q38 24 64 14 M10 12 Q24 44 18 72"
        fill="none"
        stroke="#C9A35A"
        strokeWidth="1.1"
        opacity="0.72"
      />
      <circle cx="62" cy="20" r="2.6" fill="#DFC37E" opacity="0.9" />
      <circle cx="28" cy="64" r="2.3" fill="#DFC37E" opacity="0.85" />

      {/* Main Blush-Ivory Rose */}
      <g transform="translate(26, 26)">
        <circle cx="0" cy="0" r="16" fill="#FCECE7" stroke="#E5C0B8" strokeWidth="0.9" />
        <circle cx="-2" cy="1" r="10.5" fill="#F5D3CC" />
        <path
          d="M-6 -2 C-2 -8, 7 -6, 6 1 C5 7, -4 7, -6 1"
          fill="#E8B6AE"
          opacity="0.85"
        />
        <circle cx="0" cy="0" r="3.2" fill="#FFF7F4" />
      </g>

      {/* Secondary Roses */}
      <g transform="translate(54, 26)">
        <circle cx="0" cy="0" r="9.5" fill="#FFF5F1" stroke="#E5C0B8" strokeWidth="0.8" />
        <circle cx="0" cy="0" r="5" fill="#F2CAC2" />
      </g>
      <g transform="translate(22, 54)">
        <circle cx="0" cy="0" r="9" fill="#FDEFE9" stroke="#E5C0B8" strokeWidth="0.8" />
        <circle cx="0" cy="0" r="4.5" fill="#EBBFB7" />
      </g>
    </svg>
  );
}

/* Ornate Sage Padlock with Watercolor-Inspired Blush Roses for Mon Espace Lock */
export function MonEspaceFloralLockSVG({
  className = "w-28 h-24",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 180 132"
      className={`select-none ${className}`}
      role="img"
      aria-label="Cadenas privé entouré de roses poudrées"
    >
      <defs>
        <radialGradient id="meLockGlow" cx="50%" cy="55%" r="50%">
          <stop offset="0%" stopColor="#FFFDFC" stopOpacity="0.95" />
          <stop offset="68%" stopColor="#FADEE1" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FADEE1" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="meLockBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#7A9175" />
          <stop offset="100%" stopColor="#334A34" />
        </linearGradient>
        <linearGradient id="meLockShackle" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E9D9B5" />
          <stop offset="50%" stopColor="#C9A35A" />
          <stop offset="100%" stopColor="#9E7934" />
        </linearGradient>
      </defs>

      <ellipse cx="90" cy="70" rx="76" ry="52" fill="url(#meLockGlow)" />

      {/* Fine sage olive stems flanking the padlock */}
      <path
        d="M54 96 C38 82, 28 66, 24 48 M126 96 C142 82, 152 66, 156 48"
        fill="none"
        stroke="#7A9175"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.78"
      />
      <g fill="#9BB095" opacity="0.86">
        <ellipse cx="36" cy="74" rx="11" ry="4" transform="rotate(-38 36 74)" />
        <ellipse cx="28" cy="58" rx="9.5" ry="3.6" transform="rotate(-55 28 58)" fill="#7A9175" />
        <ellipse cx="44" cy="90" rx="10" ry="3.8" transform="rotate(-14 44 90)" fill="#B5C7AF" />
        <ellipse cx="144" cy="74" rx="11" ry="4" transform="rotate(38 144 74)" />
        <ellipse cx="152" cy="58" rx="9.5" ry="3.6" transform="rotate(55 152 58)" fill="#7A9175" />
        <ellipse cx="136" cy="90" rx="10" ry="3.8" transform="rotate(14 136 90)" fill="#B5C7AF" />
      </g>

      {/* Delicate champagne sparkles */}
      <path d="M46 32 L47.5 36.5 L52 38 L47.5 39.5 L46 44 L44.5 39.5 L40 38 L44.5 36.5 Z" fill="#C9A35A" opacity="0.85" />
      <path d="M134 28 L135.2 31.8 L139 33 L135.2 34.2 L134 38 L132.8 34.2 L129 33 L132.8 31.8 Z" fill="#C9A35A" opacity="0.85" />

      {/* Padlock Shackle */}
      <path
        d="M68 58 V41 C68 25, 112 25, 112 41 V58"
        fill="none"
        stroke="url(#meLockShackle)"
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <path
        d="M68 58 V41 C68 25, 112 25, 112 41 V58"
        fill="none"
        stroke="#FFFDF9"
        strokeWidth="1.2"
        opacity="0.55"
      />

      {/* Padlock Body */}
      <rect
        x="56"
        y="55"
        width="68"
        height="54"
        rx="16"
        fill="url(#meLockBody)"
        stroke="#273B28"
        strokeWidth="1"
      />
      <rect
        x="61"
        y="60"
        width="58"
        height="44"
        rx="12"
        fill="none"
        stroke="#C9A35A"
        strokeWidth="0.9"
        strokeOpacity="0.45"
      />

      {/* Keyhole */}
      <circle cx="90" cy="78" r="5" fill="#FFFDF9" opacity="0.9" />
      <path d="M88 82 L92 82 L93 92 L87 92 Z" fill="#FFFDF9" opacity="0.9" />

      {/* Refined layered blush & ivory rosebuds */}
      <g transform="translate(50, 96)">
        <path d="M-11 2 C-12 -8, 12 -8, 11 2 C10 11, -10 11, -11 2 Z" fill="#FCECE7" stroke="#E0B6B9" strokeWidth="0.8" />
        <path d="M-6 1 C-5 -5, 6 -4, 6 2 C4 7, -5 6, -6 1 Z" fill="#F2C8CE" />
        <path d="M-2.5 1 C-1 -2, 3 -1.5, 2.5 1.5 C1 3.5, -2 3, -2.5 1 Z" fill="#DF9BA5" />
      </g>
      <g transform="translate(130, 96)">
        <path d="M-11 2 C-12 -8, 12 -8, 11 2 C10 11, -10 11, -11 2 Z" fill="#FFF6F3" stroke="#E0B6B9" strokeWidth="0.8" />
        <path d="M-6 1 C-5 -5, 6 -4, 6 2 C4 7, -5 6, -6 1 Z" fill="#F4D3D7" />
        <path d="M-2.5 1 C-1 -2, 3 -1.5, 2.5 1.5 C1 3.5, -2 3, -2.5 1 Z" fill="#DF9BA5" />
      </g>
    </svg>
  );
}

/* Harmonious Framed Mini-Illustrations matching Accueil's Blush & Sage Icons */
export function MonEspaceSectionTileIcon({
  section,
}: {
  section: "journal" | "inspirations" | "preferences" | "notes" | "souvenirs";
}) {
  return (
    <div className="w-11 h-11 rounded-2xl bg-[var(--farhati-sage-soft)]/55 border border-[var(--farhati-sage)]/25 flex items-center justify-center shrink-0">
      {section === "journal" && (
        <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
          <rect x="7" y="6" width="20" height="24" rx="3" fill="#FAF0E4" stroke="#B68F5E" strokeWidth="1.3" />
          <line x1="11" y1="12" x2="23" y2="12" stroke="#C5A680" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="11" y1="17" x2="23" y2="17" stroke="#C5A680" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="11" y1="22" x2="19" y2="22" stroke="#C5A680" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M23 26 L30 14 L32 15.5 L25 27.5 Z" fill="#C9A35A" />
        </svg>
      )}
      {section === "inspirations" && (
        <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
          <rect x="6" y="10" width="24" height="17" rx="4" fill="#FFFDF9" stroke="#7A9175" strokeWidth="1.3" />
          <path d="M13 10 L15 7 H21 L23 10" fill="#DCE4D8" stroke="#7A9175" strokeWidth="1.2" />
          <circle cx="18" cy="18.5" r="4.5" fill="#7A9175" />
          <circle cx="18" cy="18.5" r="2" fill="#FFFDF9" />
          <circle cx="25" cy="14" r="1.4" fill="#E89FA6" />
        </svg>
      )}
      {section === "preferences" && (
        <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
          <path
            d="M18 29 C18 29 7 21.5 7 13.5 C7 9.5 10.2 7 13.5 7 C15.8 7 17.3 8.3 18 9.8 C18.7 8.3 20.2 7 22.5 7 C25.8 7 29 9.5 29 13.5 C29 21.5 18 29 18 29 Z"
            fill="#F1B7BC"
            stroke="#C97E86"
            strokeWidth="1.3"
          />
          <path d="M12.5 12 C11.5 13 11 14.5 11.5 16" stroke="#FFF9F8" strokeWidth="1.3" strokeLinecap="round" fill="none" />
        </svg>
      )}
      {section === "notes" && (
        <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
          <path d="M13 15 V12 C13 8.5 23 8.5 23 12 V15" fill="none" stroke="#C9A35A" strokeWidth="2" strokeLinecap="round" />
          <rect x="9" y="15" width="18" height="14" rx="4" fill="#7A9175" stroke="#4D6349" strokeWidth="1.1" />
          <circle cx="18" cy="21" r="1.8" fill="#2A3828" />
          <path d="M17.2 22.5 H18.8 L19.2 25.5 H16.8 Z" fill="#2A3828" />
        </svg>
      )}
      {section === "souvenirs" && (
        <svg viewBox="0 0 36 36" className="w-7 h-7" aria-hidden="true">
          <rect x="6" y="11" width="24" height="16" rx="4" fill="#F4ECE2" stroke="#9A7E60" strokeWidth="1.3" />
          <path d="M13 11 L15 8 H21 L23 11" fill="#E6D5C1" stroke="#9A7E60" strokeWidth="1.2" />
          <circle cx="18" cy="19" r="5" fill="#4B5849" />
          <circle cx="18" cy="19" r="2.3" fill="#C9A35A" />
          <circle cx="25.5" cy="14.5" r="1.2" fill="#C9A35A" />
        </svg>
      )}
    </div>
  );
}

import React from "react";

/* Crowned calligraphic F logo matching the FARHATI reference image */
export function FarhatiLogo({
  size = "md",
  showTagline = false,
  tagline = "Plan · Organize · Celebrate",
}: {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  tagline?: string;
}) {
  const dims =
    size === "lg"
      ? { box: "w-24 h-24", title: "text-2xl tracking-[0.28em]", sub: "text-xs" }
      : size === "sm"
        ? { box: "w-10 h-10", title: "text-sm tracking-[0.22em]", sub: "text-[10px]" }
        : { box: "w-16 h-16", title: "text-lg tracking-[0.26em]", sub: "text-[11px]" };

  return (
    <div className="inline-flex flex-col items-center select-none">
      <div className={`relative flex items-center justify-center ${dims.box}`}>
        <svg viewBox="0 0 120 120" className="w-full h-full" aria-hidden="true">
          <defs>
            <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#DFC37E" />
              <stop offset="50%" stopColor="#C7A35A" />
              <stop offset="100%" stopColor="#A9853E" />
            </linearGradient>
            <linearGradient id="forestGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#425C43" />
              <stop offset="100%" stopColor="#2B402C" />
            </linearGradient>
          </defs>
          {/* Delicate Gold Crown */}
          <g transform="translate(38, 10)">
            <path
              d="M6 22 L3 9 L14 16 L22 4 L30 16 L41 9 L38 22 Z"
              fill="none"
              stroke="url(#goldGrad)"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <path d="M8 25 H36" stroke="url(#goldGrad)" strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="3" cy="8" r="1.8" fill="url(#goldGrad)" />
            <circle cx="22" cy="3" r="2.2" fill="url(#goldGrad)" />
            <circle cx="41" cy="8" r="1.8" fill="url(#goldGrad)" />
          </g>
          {/* Calligraphic Forest Green F */}
          <path
            d="M41 44 C49 38, 72 36, 86 38 C90 38.5, 88 43, 82 43 C69 43, 59 44, 55 48 L48 70 C57 69, 68 68, 75 68 C78 68, 77 73, 72 73 C64 73, 54 74, 46 75 L39 98 C35 107, 25 109, 21 104 C18 100, 22 95, 27 96 C30 97, 32 95, 34 89 L46 49 C40 50, 34 52, 30 55 C27 57, 24 53, 28 49 C32 45, 36 45, 41 44 Z"
            fill="url(#forestGrad)"
          />
          {/* Small Gold Star Accent */}
          <path
            d="M27 72 L29 76 L33 78 L29 80 L27 84 L25 80 L21 78 L25 76 Z"
            fill="url(#goldGrad)"
          />
        </svg>
      </div>
      <div className="flex flex-col items-center -mt-1">
        <span
          dir="rtl"
          className="text-2xl sm:text-3xl font-bold text-[#334A34] leading-none mb-1"
          style={{ fontFamily: '"Cairo", serif' }}
        >
          فرحتي
        </span>
        <div className="flex items-center gap-1.5">
          <span className="text-[#C7A35A] text-[10px]" aria-hidden="true">✦</span>
          <span className={`font-display font-semibold text-[#334A34] ${dims.title}`}>
            FARHATI
          </span>
          <span className="text-[#C7A35A] text-[10px]" aria-hidden="true">✦</span>
        </div>
      </div>
      {showTagline && (
        <p className={`mt-1 text-[#6B7468] tracking-wide font-medium ${dims.sub}`}>
          {tagline}
        </p>
      )}
    </div>
  );
}

/* White roses & eucalyptus floral spray matching the corners of all reference screens */
export function FloralCorner({
  position = "bottom-left",
  className = "",
}: {
  position?: "top-right" | "top-left" | "bottom-left" | "bottom-right";
  className?: string;
}) {
  const transformClass =
    position === "top-right"
      ? "top-0 right-0 rotate-180"
      : position === "top-left"
        ? "top-0 left-0 -scale-y-100"
        : position === "bottom-right"
          ? "bottom-0 right-0 -scale-x-100"
          : "bottom-0 left-0";

  return (
    <svg
      viewBox="0 0 220 200"
      className={`pointer-events-none select-none ${transformClass} ${className}`}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id="petalIvory" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="65%" stopColor="#F7EFE1" />
          <stop offset="100%" stopColor="#E4D4BA" />
        </radialGradient>
        <linearGradient id="sageLeaf" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#94A98B" />
          <stop offset="100%" stopColor="#4F684E" />
        </linearGradient>
      </defs>
      {/* Eucalyptus & Sage Foliage */}
      <g opacity="0.88">
        <path d="M10 190 Q45 140 80 85" stroke="#5E775D" strokeWidth="2" fill="none" />
        <path d="M25 188 Q80 165 145 162" stroke="#5E775D" strokeWidth="1.8" fill="none" />
        <ellipse cx="42" cy="118" rx="16" ry="8" transform="rotate(-38 42 118)" fill="url(#sageLeaf)" />
        <ellipse cx="66" cy="96" rx="14" ry="7" transform="rotate(-18 66 96)" fill="#A8BA9F" />
        <ellipse cx="86" cy="145" rx="18" ry="8" transform="rotate(22 86 145)" fill="url(#sageLeaf)" />
        <ellipse cx="122" cy="166" rx="15" ry="7" transform="rotate(8 122 166)" fill="#A8BA9F" />
        <ellipse cx="22" cy="148" rx="15" ry="7" transform="rotate(-64 22 148)" fill="#6D866B" />
        <ellipse cx="148" cy="182" rx="14" ry="6" transform="rotate(15 148 182)" fill="#7E967B" />
      </g>
      {/* Tiny Gold Berries */}
      <circle cx="98" cy="116" r="3" fill="#D5B670" />
      <circle cx="107" cy="124" r="2.2" fill="#C7A35A" />
      <circle cx="58" cy="78" r="2.5" fill="#D5B670" />
      {/* Main Ivory Rose 1 */}
      <g transform="translate(52, 152)">
        <circle cx="0" cy="0" r="30" fill="url(#petalIvory)" stroke="#DFCEB2" strokeWidth="1" />
        <path d="M-20 -6 C-12 -24, 16 -24, 20 -4 C24 14, -8 24, -18 8 Z" fill="#FCF8F0" stroke="#DFCEB2" strokeWidth="1" />
        <path d="M-12 -4 C-6 -14, 10 -14, 12 -2 C13 8, -4 14, -10 5 Z" fill="#F4E9D6" stroke="#D7C3A1" strokeWidth="0.9" />
        <path d="M-5 -1 C-2 -7, 6 -7, 7 0 C7 5, -2 7, -5 2 Z" fill="#E9D6B5" />
      </g>
      {/* Secondary Rose 2 */}
      <g transform="translate(22, 178)">
        <circle cx="0" cy="0" r="24" fill="url(#petalIvory)" stroke="#DFCEB2" strokeWidth="1" />
        <path d="M-14 -4 C-8 -18, 12 -18, 15 -2 C17 10, -6 16, -13 6 Z" fill="#FCF8F0" stroke="#DFCEB2" strokeWidth="0.9" />
        <circle cx="1" cy="0" r="6" fill="#EBDAC0" />
      </g>
      {/* Rosebud 3 */}
      <g transform="translate(96, 174)">
        <circle cx="0" cy="0" r="19" fill="url(#petalIvory)" stroke="#DFCEB2" strokeWidth="1" />
        <path d="M-10 -2 C-5 -12, 9 -12, 11 -1 C12 8, -4 11, -9 4 Z" fill="#FBF6EC" stroke="#D9C6A8" strokeWidth="0.8" />
        <circle cx="1" cy="0" r="4.5" fill="#E6D2B0" />
      </g>
    </svg>
  );
}

/* Elegant Hijab Bride Illustration with Golden Pointed Arch & Hanging Lanterns matching the reference */
export function BrideIllustrationSVG({ className = "w-64 h-72" }: { className?: string }) {
  return (
    <svg viewBox="0 0 280 315" className={className} role="img" aria-label="Illustration de mariée FARHATI en hijab blanc">
      <defs>
        <linearGradient id="haloGold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#E6CE95" />
          <stop offset="50%" stopColor="#C7A35A" />
          <stop offset="100%" stopColor="#DEC07E" />
        </linearGradient>
        <linearGradient id="silkWhite" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="60%" stopColor="#F8F3EA" />
          <stop offset="100%" stopColor="#EAE0CF" />
        </linearGradient>
        <linearGradient id="skinTone" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5DAC7" />
          <stop offset="100%" stopColor="#E5BEA5" />
        </linearGradient>
      </defs>

      {/* Pointed Golden Oriental Arch Frame */}
      <path
        d="M36 285 V128 C36 74, 88 38, 140 16 C192 38, 244 74, 244 128 V285"
        fill="#FDF9F2"
        stroke="url(#haloGold)"
        strokeWidth="2.4"
      />
      <path
        d="M44 285 V132 C44 82, 92 48, 140 27 C188 48, 236 82, 236 132 V285"
        fill="none"
        stroke="url(#haloGold)"
        strokeWidth="0.8"
        opacity="0.55"
      />

      {/* Hanging Golden Lantern Left */}
      <g transform="translate(26, 62)">
        <line x1="12" y1="-34" x2="12" y2="8" stroke="#C7A35A" strokeWidth="1.2" />
        <path d="M6 12 L12 5 L18 12 L16 32 L8 32 Z" fill="#FFF7DF" stroke="#C7A35A" strokeWidth="1.4" />
        <ellipse cx="12" cy="21" rx="3" ry="5" fill="#F2CB78" opacity="0.85" />
        <path d="M8 32 L12 37 L16 32" fill="none" stroke="#C7A35A" strokeWidth="1.2" />
      </g>

      {/* Hanging Golden Lantern Right */}
      <g transform="translate(230, 56)">
        <line x1="12" y1="-38" x2="12" y2="8" stroke="#C7A35A" strokeWidth="1.2" />
        <path d="M5 12 L12 4 L19 12 L17 36 L7 36 Z" fill="#FFF7DF" stroke="#C7A35A" strokeWidth="1.4" />
        <ellipse cx="12" cy="23" rx="3.2" ry="6" fill="#F2CB78" opacity="0.85" />
        <path d="M7 36 L12 42 L17 36" fill="none" stroke="#C7A35A" strokeWidth="1.2" />
      </g>

      {/* Flowing Bridal Gown & Lace Train */}
      <path
        d="M52 285 C65 210, 95 168, 128 162 L162 162 C192 172, 218 220, 228 285 Z"
        fill="url(#silkWhite)"
        stroke="#DFD3C0"
        strokeWidth="1.2"
      />
      <path d="M108 188 Q145 205 178 188" fill="none" stroke="#D8C299" strokeWidth="1.2" opacity="0.7" />
      <path d="M96 220 Q145 242 192 222" fill="none" stroke="#D8C299" strokeWidth="1" opacity="0.5" />

      {/* Draped White Hijab & Gold-Trimmed Veil */}
      <path
        d="M95 110 C95 66, 134 48, 166 64 C188 76, 198 108, 188 158 C180 198, 138 232, 80 250 C68 225, 78 168, 95 110 Z"
        fill="url(#silkWhite)"
        stroke="#D5BA82"
        strokeWidth="1.4"
      />
      {/* Inner Face Profile */}
      <path
        d="M148 76 C168 78, 178 93, 177 109 L182 117 L176 121 C176 127, 173 136, 165 139 C155 142, 146 136, 142 126 C138 112, 138 85, 148 76 Z"
        fill="url(#skinTone)"
      />
      <path d="M164 103 Q169 101 173 103" stroke="#4D3D33" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <path d="M170 126 Q173 127 176 125" stroke="#B67B6E" strokeWidth="1.3" fill="none" strokeLinecap="round" />

      {/* Hijab Front Fold Under Chin */}
      <path
        d="M115 95 C128 72, 165 65, 178 82 C164 78, 148 84, 142 104 C136 122, 145 142, 168 144 C156 158, 130 166, 114 148 C105 136, 108 110, 115 95 Z"
        fill="#FFFFFF"
        stroke="#DDD1BE"
        strokeWidth="1.1"
      />

      {/* Bridal Gold Tiara / Crown */}
      <g transform="translate(124, 48)">
        <path
          d="M4 22 L12 10 L21 17 L28 4 L35 17 L44 10 L48 22 Z"
          fill="url(#haloGold)"
          stroke="#9F7C37"
          strokeWidth="0.9"
        />
        <circle cx="28" cy="4" r="2.2" fill="#FFFDF8" />
        <circle cx="12" cy="10" r="1.6" fill="#FFFDF8" />
        <circle cx="44" cy="10" r="1.6" fill="#FFFDF8" />
      </g>

      {/* White Rose Bridal Bouquet */}
      <g transform="translate(182, 180)">
        <ellipse cx="-16" cy="4" rx="14" ry="7" transform="rotate(-35 -16 4)" fill="#7E977B" />
        <ellipse cx="18" cy="6" rx="14" ry="7" transform="rotate(28 18 6)" fill="#6C8569" />
        <ellipse cx="2" cy="16" rx="13" ry="6" transform="rotate(8 2 16)" fill="#96AE92" />
        <circle cx="-8" cy="-4" r="13" fill="#FFFFFF" stroke="#DFCEB2" strokeWidth="1" />
        <circle cx="10" cy="-2" r="12" fill="#FCF7EE" stroke="#DFCEB2" strokeWidth="1" />
        <circle cx="1" cy="8" r="11" fill="#F8EFE0" stroke="#DFCEB2" strokeWidth="1" />
        <circle cx="-8" cy="-4" r="4.5" fill="#E8D6B5" />
        <circle cx="10" cy="-2" r="4" fill="#E8D6B5" />
        <circle cx="1" cy="8" r="3.8" fill="#E8D6B5" />
      </g>
    </svg>
  );
}

/* Wedding Gown on Mannequin + Gift Boxes inside Gold Ring (Screen 2 Welcome) */
export function WelcomeGownSVG({ className = "w-52 h-52" }: { className?: string }) {
  return (
    <svg viewBox="0 0 260 260" className={className} role="img" aria-label="Robe de mariée et coffrets cadeaux">
      <defs>
        <linearGradient id="gownSilk" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#EDE4D4" />
        </linearGradient>
      </defs>
      <circle cx="130" cy="130" r="102" fill="#FDF9F2" stroke="#C7A35A" strokeWidth="2.2" />
      <circle cx="130" cy="130" r="95" fill="none" stroke="#C7A35A" strokeWidth="0.7" opacity="0.4" />
      {/* Mannequin neck */}
      <rect x="125" y="42" width="10" height="16" rx="3" fill="#C7A35A" />
      <circle cx="130" cy="39" r="5" fill="#D8BD80" />
      {/* Bodice */}
      <path d="M112 62 C112 56, 148 56, 148 62 L142 104 L118 104 Z" fill="#FFFFFF" stroke="#DDD0BC" strokeWidth="1.2" />
      {/* Ballgown Skirt */}
      <path d="M118 104 C92 130, 68 185, 62 214 Q130 228 198 214 C192 185, 168 130, 142 104 Z" fill="url(#gownSilk)" stroke="#DDD0BC" strokeWidth="1.2" />
      <path d="M130 106 L124 218 M130 106 L142 216" stroke="#DFD2BE" strokeWidth="1" opacity="0.6" />
      {/* Ribbon Belt */}
      <rect x="116" y="101" width="28" height="5" rx="2.5" fill="#C7A35A" />
      {/* Gift Boxes Left & Right */}
      <g transform="translate(52, 184)">
        <rect x="0" y="6" width="32" height="24" rx="4" fill="#F8F1E5" stroke="#C7A35A" strokeWidth="1" />
        <rect x="14" y="6" width="4" height="24" fill="#C7A35A" opacity="0.65" />
        <rect x="-2" y="2" width="36" height="6" rx="2" fill="#EFE4D2" stroke="#C7A35A" strokeWidth="0.9" />
      </g>
      <g transform="translate(174, 188)">
        <rect x="0" y="6" width="30" height="22" rx="4" fill="#F8F1E5" stroke="#C7A35A" strokeWidth="1" />
        <rect x="13" y="6" width="4" height="22" fill="#7A9175" opacity="0.65" />
        <rect x="-2" y="2" width="34" height="5" rx="2" fill="#EFE4D2" stroke="#C7A35A" strokeWidth="0.9" />
      </g>
    </svg>
  );
}

/* Domain-authentic custom artwork thumbnails for Trousseau, Inspiration & Planning */
export type ArtworkType =
  | "wedding_dress"
  | "karakou"
  | "caftan"
  | "shoes"
  | "handbag"
  | "jewelry"
  | "makeup"
  | "bouquet"
  | "arch"
  | "cake"
  | "henna"
  | "venue";

export function CategoryArtwork({
  type,
  className = "w-14 h-14",
}: {
  type: ArtworkType;
  className?: string;
}) {
  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-gradient-to-br from-[#FCF8F0] via-[#F4ECE0] to-[#EAE0CE] border border-[#E2D5BE] flex items-center justify-center shrink-0 ${className}`}
    >
      <svg viewBox="0 0 80 80" className="w-[82%] h-[82%]" aria-hidden="true">
        {type === "wedding_dress" && (
          <g>
            <path d="M33 14 L47 14 L44 30 L36 30 Z" fill="#FFFFFF" stroke="#C7A35A" strokeWidth="1.2" />
            <path d="M36 30 C24 42, 16 62, 14 70 Q40 75 66 70 C64 62, 56 42, 44 30 Z" fill="#FFFFFF" stroke="#D5C4A7" strokeWidth="1.3" />
            <path d="M35 30 H45" stroke="#C7A35A" strokeWidth="2.2" />
          </g>
        )}
        {type === "karakou" && (
          <g>
            <path d="M24 18 L34 14 L46 14 L56 18 L52 44 L28 44 Z" fill="#334A34" stroke="#C7A35A" strokeWidth="1.5" />
            <path d="M36 15 V44 M44 15 V44" stroke="#DFC37E" strokeWidth="1.3" strokeDasharray="2 2" />
            <path d="M28 44 L20 70 Q40 74 60 70 L52 44 Z" fill="#FBF7EE" stroke="#C7A35A" strokeWidth="1.3" />
          </g>
        )}
        {type === "caftan" && (
          <g>
            <path d="M26 15 L40 12 L54 15 L60 40 L52 42 L56 70 Q40 74 24 70 L28 42 L20 40 Z" fill="#FAF6EE" stroke="#C7A35A" strokeWidth="1.4" />
            <path d="M40 14 V68" stroke="#C7A35A" strokeWidth="2.2" />
            <rect x="31" y="34" width="18" height="4" rx="2" fill="#C7A35A" />
          </g>
        )}
        {type === "shoes" && (
          <g>
            <path d="M14 54 C24 54, 30 42, 42 28 L49 32 C42 46, 36 58, 56 59 C62 59, 65 63, 60 64 L16 64 Z" fill="#FFFFFF" stroke="#C7A35A" strokeWidth="1.3" />
            <path d="M18 54 V64" stroke="#C7A35A" strokeWidth="2" />
          </g>
        )}
        {type === "handbag" && (
          <g>
            <path d="M28 32 C28 18, 52 18, 52 32" fill="none" stroke="#C7A35A" strokeWidth="2.2" />
            <rect x="18" y="32" width="44" height="32" rx="6" fill="#FFFFFF" stroke="#C7A35A" strokeWidth="1.4" />
            <path d="M18 42 L40 50 L62 42" fill="none" stroke="#D7C3A1" strokeWidth="1.2" />
            <circle cx="40" cy="49" r="3" fill="#C7A35A" />
          </g>
        )}
        {type === "jewelry" && (
          <g>
            <path d="M22 26 C24 52, 56 52, 58 26" fill="none" stroke="#C7A35A" strokeWidth="2.5" />
            <circle cx="29" cy="41" r="2.8" fill="#FFFFFF" stroke="#C7A35A" strokeWidth="1" />
            <circle cx="40" cy="47" r="4.5" fill="#FFFFFF" stroke="#C7A35A" strokeWidth="1.2" />
            <circle cx="51" cy="41" r="2.8" fill="#FFFFFF" stroke="#C7A35A" strokeWidth="1" />
            <circle cx="24" cy="58" r="4" fill="none" stroke="#C7A35A" strokeWidth="1.8" />
            <circle cx="56" cy="58" r="4" fill="none" stroke="#C7A35A" strokeWidth="1.8" />
          </g>
        )}
        {type === "makeup" && (
          <g>
            <rect x="20" y="24" width="18" height="40" rx="4" fill="#E8D6B5" stroke="#B6934D" strokeWidth="1.2" />
            <rect x="24" y="16" width="10" height="8" rx="2" fill="#C7A35A" />
            <rect x="44" y="34" width="16" height="30" rx="3" fill="#FFFFFF" stroke="#C7A35A" strokeWidth="1.2" />
            <circle cx="52" cy="48" r="4.5" fill="#DFC37E" />
          </g>
        )}
        {type === "bouquet" && (
          <g>
            <ellipse cx="26" cy="36" rx="10" ry="6" transform="rotate(-30 26 36)" fill="#7A9175" />
            <ellipse cx="54" cy="36" rx="10" ry="6" transform="rotate(30 54 36)" fill="#7A9175" />
            <path d="M35 46 L40 68 L45 46 Z" fill="#D8C299" />
            <circle cx="32" cy="32" r="10" fill="#FFFFFF" stroke="#DFCEB2" strokeWidth="1.2" />
            <circle cx="48" cy="32" r="10" fill="#FCF7EE" stroke="#DFCEB2" strokeWidth="1.2" />
            <circle cx="40" cy="24" r="10" fill="#FFFFFF" stroke="#DFCEB2" strokeWidth="1.2" />
            <circle cx="40" cy="39" r="9" fill="#FAF2E4" stroke="#DFCEB2" strokeWidth="1.2" />
          </g>
        )}
        {type === "arch" && (
          <g>
            <path d="M18 68 V38 C18 18, 62 18, 62 38 V68" fill="none" stroke="#C7A35A" strokeWidth="2.8" />
            <circle cx="24" cy="28" r="6" fill="#FFFFFF" stroke="#DFCEB2" />
            <circle cx="40" cy="18" r="7" fill="#FFFFFF" stroke="#DFCEB2" />
            <circle cx="56" cy="28" r="6" fill="#FFFFFF" stroke="#DFCEB2" />
            <ellipse cx="30" cy="22" rx="6" ry="3" fill="#7A9175" />
            <ellipse cx="50" cy="22" rx="6" ry="3" fill="#7A9175" />
          </g>
        )}
        {type === "cake" && (
          <g>
            <rect x="20" y="52" width="40" height="14" rx="3" fill="#FFFFFF" stroke="#D5C4A7" strokeWidth="1.2" />
            <rect x="26" y="37" width="28" height="15" rx="3" fill="#FCF8F0" stroke="#D5C4A7" strokeWidth="1.2" />
            <rect x="32" y="23" width="16" height="14" rx="3" fill="#FFFFFF" stroke="#D5C4A7" strokeWidth="1.2" />
            <circle cx="40" cy="18" r="4" fill="#E8D6B5" />
            <circle cx="28" cy="52" r="3" fill="#7A9175" />
            <circle cx="52" cy="37" r="3" fill="#7A9175" />
          </g>
        )}
        {type === "henna" && (
          <g>
            <path d="M32 68 V42 C32 38, 35 38, 35 42 V24 C35 20, 39 20, 39 24 V40 C39 36, 43 36, 43 40 V20 C43 16, 47 16, 47 20 V42 C47 38, 51 38, 51 42 V26 C51 22, 55 22, 55 26 V52 C55 62, 48 68, 32 68 Z" fill="#F2DEC9" stroke="#B68B66" strokeWidth="1.2" />
            <circle cx="43" cy="52" r="5" fill="none" stroke="#8C4A2F" strokeWidth="1.5" />
            <circle cx="43" cy="52" r="1.5" fill="#8C4A2F" />
          </g>
        )}
        {type === "venue" && (
          <g>
            <path d="M16 64 V34 L40 18 L64 34 V64 Z" fill="#FFFFFF" stroke="#C7A35A" strokeWidth="1.4" />
            <path d="M33 64 V46 C33 40, 47 40, 47 46 V64 Z" fill="#DCE4D8" stroke="#7A9175" strokeWidth="1.2" />
            <circle cx="40" cy="29" r="3.5" fill="#C7A35A" />
          </g>
        )}
      </svg>
    </div>
  );
}

/* Family Member Portrait Avatar */
export function FamilyAvatarSVG({
  variant = "bride",
  className = "w-14 h-14",
}: {
  variant?: "bride" | "mom" | "sister" | "aunt";
  className?: string;
}) {
  const bg =
    variant === "bride"
      ? "from-[#FBF7EE] to-[#EDE2CE]"
      : variant === "mom"
        ? "from-[#F7EFE4] to-[#E6D7C3]"
        : variant === "sister"
          ? "from-[#F3F6F1] to-[#DCE4D8]"
          : "from-[#FAF4E8] to-[#E8DEC8]";

  const scarfColor =
    variant === "bride"
      ? "#FFFFFF"
      : variant === "mom"
        ? "#D7C2A2"
        : variant === "sister"
          ? "#E9DFCF"
          : "#C8D5C4";

  return (
    <div
      className={`relative rounded-full bg-gradient-to-br ${bg} border-2 border-[#C7A35A]/60 flex items-center justify-center overflow-hidden shrink-0 ${className}`}
    >
      <svg viewBox="0 0 64 64" className="w-full h-full" aria-hidden="true">
        {/* Shoulders / Hijab Drape */}
        <path d="M12 64 C14 46, 50 46, 52 64 Z" fill={scarfColor} stroke="#C7A35A" strokeWidth="0.8" />
        {/* Hijab Head Wrap */}
        <circle cx="32" cy="30" r="15" fill={scarfColor} stroke="#D5C4A7" strokeWidth="0.8" />
        {/* Face */}
        <ellipse cx="32" cy="31" rx="9.5" ry="11" fill="#F2D3BC" />
        {/* Eyes & gentle smile */}
        <circle cx="28.5" cy="30" r="1.1" fill="#46372E" />
        <circle cx="35.5" cy="30" r="1.1" fill="#46372E" />
        <path d="M29 35 Q32 37.5 35 35" stroke="#B67B6E" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/* Reusable Painterly Cream Rose SVG Node */
function CreamRoseCluster({
  cx,
  cy,
  scale = 1,
  rotate = 0,
}: {
  cx: number;
  cy: number;
  scale?: number;
  rotate?: number;
}) {
  return (
    <g transform={`translate(${cx}, ${cy}) rotate(${rotate}) scale(${scale})`}>
      {/* Outer soft shadow & petals */}
      <circle cx="0" cy="2" r="28" fill="#DFCDB2" opacity="0.4" />
      <path
        d="M-24 -6 C-28 -22, -8 -30, 6 -24 C22 -28, 30 -10, 24 6 C28 22, 10 30, -6 24 C-22 28, -30 12, -24 -6 Z"
        fill="url(#roseOuterGrad)"
        stroke="#DCC7A6"
        strokeWidth="0.9"
      />
      {/* Mid cupped petals */}
      <path
        d="M-18 -8 C-14 -22, 12 -22, 18 -6 C22 10, 4 22, -12 16 C-22 10, -22 -2, -18 -8 Z"
        fill="url(#roseMidGrad)"
        stroke="#D8C09B"
        strokeWidth="0.85"
      />
      <path
        d="M-14 4 C-18 -10, 2 -20, 14 -8 C18 6, 6 18, -8 14 Z"
        fill="#FCF6EB"
        stroke="#D7BE98"
        strokeWidth="0.8"
      />
      {/* Inner spiral heart */}
      <path
        d="M-8 -2 C-6 -11, 8 -11, 10 -1 C11 8, -3 11, -8 4 Z"
        fill="url(#roseCoreGrad)"
        stroke="#CFAF82"
        strokeWidth="0.75"
      />
      <path
        d="M-4 -1 C-2 -6, 5 -5, 5 0 C5 4, -2 5, -4 1 Z"
        fill="#DFBF91"
      />
      <path
        d="M-15 -11 Q-4 -17 9 -12"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.75"
      />
    </g>
  );
}

/* Hanging Moroccan Golden Lantern (Fanoos) */
function HangingLantern({
  x,
  y,
  scale = 1,
  chainTopY = 0,
}: {
  x: number;
  y: number;
  scale?: number;
  chainTopY?: number;
}) {
  return (
    <g>
      <line
        x1={x}
        y1={chainTopY}
        x2={x}
        y2={y}
        stroke="#C8A050"
        strokeWidth={1.1 * Math.max(0.8, scale)}
      />
      <g transform={`translate(${x}, ${y}) scale(${scale})`}>
        {/* Warm Candle Halo */}
        <circle cx="0" cy="34" r="28" fill="url(#lanternWarmGlow)" />
        {/* Top Ring & Dome */}
        <circle cx="0" cy="2" r="2.6" fill="none" stroke="#C8A050" strokeWidth="1.3" />
        <path
          d="M-8 14 C-7 8, -3 5, 0 4 C3 5, 7 8, 8 14 Z"
          fill="url(#goldMetallic)"
          stroke="#9E7932"
          strokeWidth="0.8"
        />
        <rect x="-12" y="14" width="24" height="3" rx="1.2" fill="url(#goldMetallic)" stroke="#9E7932" strokeWidth="0.7" />
        {/* Lantern Glass Body */}
        <path
          d="M-11 17 L11 17 L9 46 L-9 46 Z"
          fill="#FFF4D2"
          fillOpacity="0.88"
          stroke="#B88E3F"
          strokeWidth="1.2"
        />
        {/* Filigree Vertical Bars & Pointed Mullion */}
        <line x1="-4" y1="17" x2="-3.2" y2="46" stroke="#B88E3F" strokeWidth="0.9" />
        <line x1="4" y1="17" x2="3.2" y2="46" stroke="#B88E3F" strokeWidth="0.9" />
        <path
          d="M-3.5 29 C-3.5 23, 0 20, 0 20 C0 20, 3.5 23, 3.5 29 L3 46 L-3 46 Z"
          fill="#FFE8A3"
          opacity="0.75"
        />
        {/* Inner Flame */}
        <ellipse cx="0" cy="32" rx="2.6" ry="5.5" fill="#FFFDF4" />
        <ellipse cx="0" cy="33" rx="1.5" ry="3.5" fill="#F4BC54" />
        {/* Bottom Base & Finial */}
        <path
          d="M-10 46 L10 46 L4 52 L-4 52 Z"
          fill="url(#goldMetallic)"
          stroke="#9E7932"
          strokeWidth="0.8"
        />
        <path d="M0 52 L0 58" stroke="#B88E3F" strokeWidth="1.2" strokeLinecap="round" />
        <circle cx="0" cy="58.5" r="1.4" fill="#C8A050" />
      </g>
    </g>
  );
}

/* Full-canvas Botanical & Bridal Portrait Backdrop faithful to Reference Page 1 (390x844 proportions) */
export function HomePageIllustrationSVG({
  className = "w-full h-full",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 390 844"
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none select-none ${className}`}
      role="img"
      aria-label="Illustration élégante d'une mariée FARHATI entourée de roses blanches et de lanternes dorées"
    >
      <defs>
        <linearGradient id="pageSilkBg" x1="18%" y1="0%" x2="82%" y2="100%">
          <stop offset="0%" stopColor="#FDF8F0" />
          <stop offset="48%" stopColor="#F6EBD9" />
          <stop offset="100%" stopColor="#EAD8C0" />
        </linearGradient>
        <radialGradient id="archHaloGlow" cx="50%" cy="32%" r="48%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
          <stop offset="65%" stopColor="#FBF3E5" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#F5E8D5" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lanternWarmGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#FFDF8E" stopOpacity="0.78" />
          <stop offset="45%" stopColor="#F4C368" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#F4C368" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="goldMetallic" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ECD495" />
          <stop offset="50%" stopColor="#C9A14D" />
          <stop offset="100%" stopColor="#9E7930" />
        </linearGradient>
        <linearGradient id="bridalSilk" x1="30%" y1="0%" x2="72%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="45%" stopColor="#FBF6EE" />
          <stop offset="82%" stopColor="#F3E8D8" />
          <stop offset="100%" stopColor="#E9D9C3" />
        </linearGradient>
        <linearGradient id="bridalVeil" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="58%" stopColor="#F7EFE2" />
          <stop offset="100%" stopColor="#EADBC6" />
        </linearGradient>
        <linearGradient id="brideSkin" x1="0%" y1="0%" x2="90%" y2="100%">
          <stop offset="0%" stopColor="#FDE5D4" />
          <stop offset="65%" stopColor="#F4CEB6" />
          <stop offset="100%" stopColor="#E6B99E" />
        </linearGradient>
        <radialGradient id="cheekBlush" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E69A8D" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#E69A8D" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="roseOuterGrad" cx="42%" cy="38%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="70%" stopColor="#F9EFE0" />
          <stop offset="100%" stopColor="#E8D3B4" />
        </radialGradient>
        <radialGradient id="roseMidGrad" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="65%" stopColor="#F6E9D5" />
          <stop offset="100%" stopColor="#E3C8A4" />
        </radialGradient>
        <radialGradient id="roseCoreGrad" cx="45%" cy="45%" r="55%">
          <stop offset="0%" stopColor="#F9E7CC" />
          <stop offset="70%" stopColor="#E9CBA1" />
          <stop offset="100%" stopColor="#D6AE7C" />
        </radialGradient>
        <linearGradient id="eucalyptusLeaf" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#9AB090" />
          <stop offset="100%" stopColor="#526A4E" />
        </linearGradient>
        <linearGradient id="sageLeafSoft" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#B8C8AF" />
          <stop offset="100%" stopColor="#6D8568" />
        </linearGradient>
      </defs>

      {/* Base Warm Champagne Silk Canvas */}
      <rect width="390" height="844" fill="url(#pageSilkBg)" />
      <ellipse cx="195" cy="270" rx="220" ry="260" fill="url(#archHaloGlow)" />

      {/* Subtle Diagonal Satin Wave Folds */}
      <path
        d="M-20 620 Q150 740 410 660 L410 844 L-20 844 Z"
        fill="#F4E7D4"
        opacity="0.55"
      />
      <path
        d="M-20 690 Q175 790 410 695"
        fill="none"
        stroke="#DFCCB1"
        strokeWidth="1.2"
        opacity="0.7"
      />
      <path
        d="M410 470 Q285 620 135 844"
        fill="none"
        stroke="#E4D3BA"
        strokeWidth="1.1"
        opacity="0.55"
      />

      {/* Golden Pointed Oriental Arch & Vertical Drop Lines */}
      <line x1="22" y1="140" x2="22" y2="420" stroke="#D2AE62" strokeWidth="0.9" opacity="0.6" />
      <line x1="368" y1="140" x2="368" y2="420" stroke="#D2AE62" strokeWidth="0.9" opacity="0.6" />
      <path
        d="M42 420 L42 224 C42 146, 114 96, 195 54 C276 96, 348 146, 348 224 L348 420"
        fill="none"
        stroke="url(#goldMetallic)"
        strokeWidth="2"
      />
      <path
        d="M50 420 L50 228 C50 154, 119 106, 195 65 C271 106, 340 154, 340 228 L340 420"
        fill="none"
        stroke="#D8B973"
        strokeWidth="0.7"
        opacity="0.5"
      />

      {/* Hanging Golden Lanterns (1 Left, 2 Right matching Reference) */}
      <HangingLantern x={38} y={208} scale={0.98} chainTopY={80} />
      <HangingLantern x={368} y={56} scale={0.68} chainTopY={0} />
      <HangingLantern x={346} y={196} scale={1.0} chainTopY={0} />

      {/* White Rose Bridal Bouquet (Right Waist behind Gown Curve) */}
      <g transform="translate(278, 326)">
        <ellipse cx="48" cy="-12" rx="18" ry="7" transform="rotate(-38 48 -12)" fill="url(#eucalyptusLeaf)" />
        <ellipse cx="78" cy="4" rx="16" ry="6.5" transform="rotate(-12 78 4)" fill="url(#sageLeafSoft)" />
        <ellipse cx="90" cy="48" rx="18" ry="7" transform="rotate(24 90 48)" fill="url(#eucalyptusLeaf)" />
        <ellipse cx="64" cy="96" rx="17" ry="6.5" transform="rotate(42 64 96)" fill="url(#eucalyptusLeaf)" />
        <ellipse cx="18" cy="14" rx="15" ry="6" transform="rotate(-55 18 14)" fill="url(#sageLeafSoft)" />
        <CreamRoseCluster cx={46} cy={22} scale={0.78} rotate={-10} />
        <CreamRoseCluster cx={84} cy={34} scale={0.74} rotate={20} />
        <CreamRoseCluster cx={24} cy={52} scale={0.72} rotate={-25} />
        <CreamRoseCluster cx={64} cy={62} scale={0.84} rotate={8} />
        <CreamRoseCluster cx={92} cy={78} scale={0.66} rotate={30} />
        <CreamRoseCluster cx={42} cy={88} scale={0.68} rotate={-14} />
        {/* Tiny baby's breath dots */}
        <circle cx="62" cy="8" r="2.8" fill="#FFFDF8" />
        <circle cx="96" cy="18" r="2.5" fill="#FFFDF8" />
        <circle cx="104" cy="58" r="2.8" fill="#FFFDF8" />
      </g>

      {/* Flowing Bridal Gown Draping Across Center-Lower Canvas */}
      <path
        d="M-14 480 C30 410, 92 346, 138 308 L224 316 C272 344, 344 416, 404 494 L404 715 C315 748, 224 770, 145 765 C75 760, 12 720, -14 685 Z"
        fill="url(#bridalSilk)"
      />
      {/* Subtle Silk Gown Shadow & Highlights */}
      <path
        d="M84 365 C58 430, 30 510, 14 590"
        fill="none"
        stroke="#E4D3BC"
        strokeWidth="1.2"
        opacity="0.7"
      />
      <path
        d="M142 332 C122 396, 108 452, 92 522"
        fill="none"
        stroke="#E6D7C2"
        strokeWidth="1"
        opacity="0.6"
      />
      <path
        d="M236 336 C284 374, 340 434, 386 502"
        fill="none"
        stroke="#E3D2BA"
        strokeWidth="1.2"
        opacity="0.65"
      />
      {/* Delicate Champagne Lace Shoulder Embroidery */}
      <g opacity="0.65" stroke="#D2B581" strokeWidth="0.9" fill="none">
        <path d="M126 322 Q142 332 138 352 Q122 344 126 322 Z" />
        <path d="M146 332 Q164 342 158 362 Q142 354 146 332 Z" />
        <path d="M114 344 Q128 356 122 374 Q108 364 114 344 Z" />
        <circle cx="136" cy="336" r="1.6" fill="#D9BE89" stroke="none" />
        <circle cx="154" cy="346" r="1.5" fill="#D9BE89" stroke="none" />
      </g>

      {/* Bride Hijab & Sweeping Gold-Lace Trimmed Veil */}
      <path
        d="M174 134 C140 156, 98 228, 48 318 C22 365, -2 405, -12 435 L-12 528 C34 468, 86 392, 134 328 C165 288, 198 272, 224 270 C244 268, 250 250, 240 232 C215 190, 200 142, 174 134 Z"
        fill="url(#bridalVeil)"
        stroke="#DFCEB4"
        strokeWidth="1"
      />
      {/* Outer Back Hijab Crown Layer */}
      <path
        d="M148 158 C166 124, 226 112, 268 138 C288 150, 298 168, 298 184 C272 172, 244 172, 226 196 C206 224, 194 260, 172 288 C132 292, 114 234, 148 158 Z"
        fill="url(#bridalSilk)"
        stroke="#DFCEB4"
        strokeWidth="0.9"
      />

      {/* Gold-Embroidered Scalloped Lace Trim Along Left Veil Edge */}
      <path
        d="M180 132 C148 164, 108 232, 62 314 C34 364, 10 406, -8 438"
        fill="none"
        stroke="#D8B978"
        strokeWidth="2.4"
        strokeDasharray="3 4"
        strokeLinecap="round"
        opacity="0.82"
      />
      <path
        d="M174 138 C142 170, 102 238, 56 320 C28 370, 4 412, -12 444"
        fill="none"
        stroke="#C7A052"
        strokeWidth="0.9"
        opacity="0.7"
      />

      {/* Bride's Serene 3/4 Profile Face (Facing Right, Eyes Cast Gently Down) */}
      <path
        d="M236 168 C264 166, 282 178, 286 197 L294 214 C295 217, 292 220, 288 221 L289 227 L286 231 C287 235, 284 239, 280 242 C276 248, 265 253, 248 253 C228 252, 214 236, 216 208 C218 186, 224 170, 236 168 Z"
        fill="url(#brideSkin)"
      />
      {/* Cheek Blush */}
      <ellipse cx="258" cy="218" rx="14" ry="10" fill="url(#cheekBlush)" />
      {/* Gentle Ear Shadow & Soft Jawline */}
      <path
        d="M232 236 C242 250, 264 253, 279 242"
        fill="none"
        stroke="#D9A88F"
        strokeWidth="1.2"
        opacity="0.65"
      />
      {/* Natural Arched Brow */}
      <path
        d="M254 185 Q268 180 280 185"
        fill="none"
        stroke="#463329"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {/* Peaceful Closed/Downcast Eye & Delicate Eyelashes */}
      <path
        d="M257 199 Q266 205 276 200"
        fill="none"
        stroke="#36261E"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path
        d="M259 201 L256 203 M264 203 L262 206 M270 203 L269 206 M275 201 L277 203"
        stroke="#36261E"
        strokeWidth="1"
        strokeLinecap="round"
      />
      {/* Soft Rose-Coral Lips */}
      <path
        d="M276 229 Q282 227 287 229 Q282 233 276 230 Z"
        fill="#C97C70"
      />
      <path
        d="M277 230 Q282 235 286 231"
        fill="none"
        stroke="#B5685C"
        strokeWidth="1.1"
        strokeLinecap="round"
      />

      {/* Inner Silk Hijab Cap & Soft Neck Drape Folds */}
      <path
        d="M174 144 C194 126, 248 124, 286 154 C294 160, 297 167, 296 173 C272 154, 240 162, 224 196 C214 218, 224 246, 268 250 C260 264, 244 276, 226 286 C188 286, 152 252, 154 204 C155 178, 162 156, 174 144 Z"
        fill="#FFFFFF"
        stroke="#E2D3BC"
        strokeWidth="0.9"
      />
      {/* Concentric Hijab Neck Pleats */}
      <path
        d="M168 242 C188 264, 228 266, 264 252 C244 274, 206 284, 172 268 Z"
        fill="#F8F1E6"
        stroke="#DFCEB5"
        strokeWidth="0.85"
      />
      <path
        d="M158 264 C186 288, 228 292, 256 274 C236 296, 194 306, 156 288 Z"
        fill="#F4E9D9"
        stroke="#DCC9AE"
        strokeWidth="0.85"
      />
      <path
        d="M148 286 C178 312, 220 314, 248 296 C224 318, 184 326, 146 308 Z"
        fill="#FAF4EA"
        stroke="#DFCEB5"
        strokeWidth="0.85"
      />

      {/* Ornate Golden Filigree Bridal Tiara / Crown */}
      <g transform="translate(174, 108) rotate(-14)">
        <path
          d="M2 34 C24 28, 56 28, 82 34"
          fill="none"
          stroke="url(#goldMetallic)"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Filigree Spires & Arches */}
        <path
          d="M6 33 L12 18 L20 28 L28 11 L36 25 L43 5 L50 25 L58 12 L65 28 L73 19 L78 33"
          fill="none"
          stroke="url(#goldMetallic)"
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <path
          d="M15 31 Q22 18 28 30 M29 30 Q36 14 43 30 M43 30 Q50 14 57 30 M58 30 Q64 19 71 31"
          fill="none"
          stroke="#DFC484"
          strokeWidth="1.1"
        />
        {/* Tiara Pearls */}
        <circle cx="12" cy="17" r="1.9" fill="#FFFDF8" stroke="#C8A050" strokeWidth="0.7" />
        <circle cx="28" cy="10" r="2.2" fill="#FFFDF8" stroke="#C8A050" strokeWidth="0.7" />
        <circle cx="43" cy="4.5" r="2.6" fill="#FFFDF8" stroke="#C8A050" strokeWidth="0.7" />
        <circle cx="58" cy="11" r="2.2" fill="#FFFDF8" stroke="#C8A050" strokeWidth="0.7" />
        <circle cx="73" cy="18" r="1.9" fill="#FFFDF8" stroke="#C8A050" strokeWidth="0.7" />
      </g>

      {/* Top-Left White Roses & Eucalyptus Corner Spray */}
      <g>
        <path d="M12 18 Q58 68 88 128" fill="none" stroke="#5A7256" strokeWidth="1.8" />
        <path d="M18 14 Q92 24 148 48" fill="none" stroke="#5A7256" strokeWidth="1.6" />
        <ellipse cx="144" cy="42" rx="18" ry="6.5" transform="rotate(-8 144 42)" fill="url(#sageLeafSoft)" />
        <ellipse cx="118" cy="72" rx="16" ry="6" transform="rotate(24 118 72)" fill="url(#eucalyptusLeaf)" />
        <ellipse cx="86" cy="126" rx="17" ry="6.5" transform="rotate(44 86 126)" fill="url(#eucalyptusLeaf)" />
        <ellipse cx="42" cy="134" rx="16" ry="6.5" transform="rotate(68 42 134)" fill="url(#sageLeafSoft)" />
        <ellipse cx="16" cy="154" rx="15" ry="6" transform="rotate(82 16 154)" fill="url(#eucalyptusLeaf)" />
        <ellipse cx="126" cy="20" rx="16" ry="6" transform="rotate(-24 126 20)" fill="url(#eucalyptusLeaf)" />

        <CreamRoseCluster cx={86} cy={22} scale={0.95} rotate={18} />
        <CreamRoseCluster cx={28} cy={46} scale={1.1} rotate={-12} />
        <CreamRoseCluster cx={76} cy={78} scale={0.78} rotate={24} />
        <CreamRoseCluster cx={18} cy={104} scale={0.85} rotate={-28} />
        <CreamRoseCluster cx={108} cy={52} scale={0.48} rotate={10} />
        <circle cx="132" cy="58" r="3" fill="#FFFDF9" />
        <circle cx="64" cy="112" r="2.8" fill="#FFFDF9" />
      </g>

      {/* Bottom-Left White Roses & Eucalyptus Spray */}
      <g>
        <path d="M4 835 Q28 710 42 560" fill="none" stroke="#5A7256" strokeWidth="1.9" />
        <path d="M22 838 Q86 802 140 778" fill="none" stroke="#5A7256" strokeWidth="1.6" />
        <ellipse cx="32" cy="548" rx="17" ry="6.5" transform="rotate(-68 32 548)" fill="url(#eucalyptusLeaf)" />
        <ellipse cx="58" cy="582" rx="16" ry="6" transform="rotate(-40 58 582)" fill="url(#sageLeafSoft)" />
        <ellipse cx="78" cy="634" rx="18" ry="6.5" transform="rotate(-26 78 634)" fill="url(#eucalyptusLeaf)" />
        <ellipse cx="86" cy="698" rx="17" ry="6.5" transform="rotate(-12 86 698)" fill="url(#sageLeafSoft)" />
        <ellipse cx="114" cy="762" rx="19" ry="7" transform="rotate(14 114 762)" fill="url(#eucalyptusLeaf)" />
        <ellipse cx="136" cy="806" rx="18" ry="6.5" transform="rotate(28 136 806)" fill="url(#sageLeafSoft)" />

        <CreamRoseCluster cx={22} cy={612} scale={0.76} rotate={-18} />
        <CreamRoseCluster cx={28} cy={676} scale={0.96} rotate={12} />
        <CreamRoseCluster cx={18} cy={748} scale={1.12} rotate={-10} />
        <CreamRoseCluster cx={68} cy={792} scale={0.9} rotate={22} />
        <CreamRoseCluster cx={14} cy={818} scale={0.92} rotate={8} />
        <CreamRoseCluster cx={52} cy={636} scale={0.44} rotate={16} />
        <circle cx="62" cy="560" r="2.8" fill="#FFFDF9" />
        <circle cx="94" cy="744" r="3" fill="#FFFDF9" />
      </g>

      {/* Bottom-Right White Roses & Eucalyptus Corner Spray */}
      <g>
        <path d="M380 838 Q336 788 278 756" fill="none" stroke="#5A7256" strokeWidth="1.7" />
        <ellipse cx="368" cy="726" rx="17" ry="6.5" transform="rotate(-55 368 726)" fill="url(#eucalyptusLeaf)" />
        <ellipse cx="332" cy="756" rx="16" ry="6" transform="rotate(-28 332 756)" fill="url(#sageLeafSoft)" />
        <ellipse cx="286" cy="788" rx="17" ry="6.5" transform="rotate(-14 286 788)" fill="url(#eucalyptusLeaf)" />
        <ellipse cx="248" cy="818" rx="16" ry="6" transform="rotate(8 248 818)" fill="url(#sageLeafSoft)" />

        <CreamRoseCluster cx={354} cy={788} scale={0.95} rotate={-15} />
        <CreamRoseCluster cx={304} cy={824} scale={0.92} rotate={18} />
        <CreamRoseCluster cx={376} cy={828} scale={0.8} rotate={-25} />
        <CreamRoseCluster cx={312} cy={782} scale={0.5} rotate={12} />
        <circle cx="272" cy="768" r="2.8" fill="#FFFDF9" />
      </g>
    </svg>
  );
}

/* Central Crowned Calligraphic F + فرحتي + FARHATI Lockup matching Reference Page 1 */
export function FarhatiCalligraphyLockup() {
  return (
    <div className="flex flex-col items-center select-none text-center">
      {/* Golden 3-Point Royal Crown */}
      <svg
        viewBox="0 0 80 42"
        className="w-14 h-7 sm:w-16 sm:h-8 drop-shadow-[0_1px_1px_rgba(199,163,90,0.2)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="lockupCrownGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E4C67E" />
            <stop offset="55%" stopColor="#C79F4B" />
            <stop offset="100%" stopColor="#9E792F" />
          </linearGradient>
        </defs>
        <path
          d="M14 31 L10 14 L26 23 L40 6 L54 23 L70 14 L66 31 Z"
          fill="#F9EDD0"
          fillOpacity="0.45"
          stroke="url(#lockupCrownGold)"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        <path
          d="M16 35 Q40 32 64 35"
          fill="none"
          stroke="url(#lockupCrownGold)"
          strokeWidth="2.3"
          strokeLinecap="round"
        />
        <circle cx="10" cy="12.5" r="2.4" fill="url(#lockupCrownGold)" />
        <circle cx="40" cy="4.5" r="2.8" fill="url(#lockupCrownGold)" />
        <circle cx="70" cy="12.5" r="2.4" fill="url(#lockupCrownGold)" />
      </svg>

      {/* Calligraphic Forest Green F with Delicate Gold Diagonal Flourish */}
      <svg
        viewBox="0 0 120 96"
        className="w-24 h-20 sm:w-28 sm:h-22 -mt-1"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="lockupForestF" x1="20%" y1="0%" x2="80%" y2="100%">
            <stop offset="0%" stopColor="#3B5439" />
            <stop offset="100%" stopColor="#263B25" />
          </linearGradient>
        </defs>
        {/* Subtle Gold Swash Crossing Stem */}
        <path
          d="M22 68 C38 62, 58 46, 86 24"
          fill="none"
          stroke="#C8A04E"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.82"
        />
        {/* Graceful Slanted Calligraphic F */}
        <path
          d="M42 15 C56 8, 84 9, 96 6 C94 13, 86 15, 74 15 C64 15, 59 17, 56 23 L49 46 C59 45, 71 43, 80 43 C77 48, 68 50, 56 50 L47 50 L40 73 C35 87, 22 92, 16 84 C12 78, 17 70, 23 73 C25 74, 24 79, 22 81 C26 83, 31 79, 34 70 L49 20 C39 20, 31 25, 29 31 C26 30, 27 21, 42 15 Z"
          fill="url(#lockupForestF)"
        />
      </svg>

      {/* Calligraphic Arabic فرحتي + Golden Curved Accent Beneath */}
      <div className="relative -mt-3 flex flex-col items-center">
        <span
          dir="rtl"
          className="font-arabic-calligraphy text-[44px] sm:text-[50px] leading-[1.05] font-bold text-[#2B432B] tracking-normal"
        >
          فرحتي
        </span>
        <svg
          viewBox="0 0 110 14"
          className="w-24 h-3 -mt-1.5"
          aria-hidden="true"
        >
          <path
            d="M46 9 Q74 11 94 2"
            fill="none"
            stroke="#CFA855"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.88"
          />
        </svg>
      </div>

      {/* Twin-Sparkle Accent + FARHATI Serif Wordmark */}
      <div className="-mt-1 flex items-center justify-center gap-1.5">
        <svg viewBox="0 0 18 14" className="w-3.5 h-3 text-[#2B432B]" aria-hidden="true">
          <path d="M4 4 L6 7 L4 10 L2 7 Z" fill="currentColor" />
          <path d="M11 2 L14 6 L11 10 L8 6 Z" fill="currentColor" />
        </svg>
        <span className="font-display text-[17px] sm:text-[19px] font-semibold tracking-[0.28em] text-[#2F462E]">
          FARHATI
        </span>
      </div>
    </div>
  );
}

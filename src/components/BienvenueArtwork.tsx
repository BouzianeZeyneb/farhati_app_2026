import React from "react";

export function FarhatiHeartLogo() {
  return (
    <div className="flex flex-col items-center text-center select-none">
      <svg viewBox="0 0 72 62" className="h-12 w-14" aria-hidden="true">
        <path d="M36 55 8.5 29C-5 14 14-2 28 9l8 7 8-7C58-2 77 14 63.5 29Z" fill="none" stroke="var(--secondary)" strokeWidth="2.6" strokeLinejoin="round" />
        <path d="M36 16c-6 7-9 12-9 18a9 9 0 0 0 18 0c0-6-3-11-9-18Z" fill="none" stroke="var(--secondary)" strokeWidth="1.8" />
      </svg>
      <span className="font-display text-[29px] sm:text-[32px] leading-none font-medium tracking-[0.2em] text-[var(--dark-green)] mt-1">FARHATI</span>
    </div>
  );
}

/* Golden filigree crown + spaced FARHATI serif logo matching the Bienvenue reference */
export function BienvenueCrownLogo() {
  return (
    <div className="flex flex-col items-center select-none text-center">
      <svg
        viewBox="0 0 110 58"
        className="w-20 h-11 drop-shadow-[0_1px_2px_rgba(180,136,56,0.18)]"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="bienvenueCrownGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E6C984" />
            <stop offset="50%" stopColor="#C49A45" />
            <stop offset="100%" stopColor="#9A7228" />
          </linearGradient>
        </defs>
        {/* Outer & inner royal filigree crown arches */}
        <path
          d="M25 41 L20 20 L36 30 L45 14 L55 24 L65 14 L74 30 L90 20 L85 41 Z"
          fill="#FDF4DF"
          fillOpacity="0.45"
          stroke="url(#bienvenueCrownGold)"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        <path
          d="M34 41 L44 21 L55 9 L66 21 L76 41"
          fill="none"
          stroke="url(#bienvenueCrownGold)"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        {/* Tiny crown pearls & sparkles */}
        <circle cx="20" cy="18" r="2.2" fill="url(#bienvenueCrownGold)" />
        <circle cx="44.5" cy="12.5" r="2" fill="url(#bienvenueCrownGold)" />
        <circle cx="55" cy="7" r="2.8" fill="url(#bienvenueCrownGold)" />
        <circle cx="65.5" cy="12.5" r="2" fill="url(#bienvenueCrownGold)" />
        <circle cx="90" cy="18" r="2.2" fill="url(#bienvenueCrownGold)" />
        <circle cx="55" cy="28" r="2.2" fill="#E8C984" />
        {/* Curved golden base ribbon */}
        <path
          d="M16 49 Q55 39 94 49"
          fill="none"
          stroke="url(#bienvenueCrownGold)"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
      </svg>

      <span className="font-display text-[29px] sm:text-[32px] leading-none font-medium tracking-[0.2em] text-[var(--farhati-forest)] -mt-1">
        FARHATI
      </span>
    </div>
  );
}

/* Reusable blush & cream garden rose for Bienvenue scene */
function BlushRose({
  cx,
  cy,
  scale = 1,
  variant = "blush",
}: {
  cx: number;
  cy: number;
  scale?: number;
  variant?: "blush" | "cream";
}) {
  const outer = variant === "blush" ? "#F7D9DC" : "#FFFBF6";
  const mid = variant === "blush" ? "#F2C5CB" : "#F8EFE4";
  const core = variant === "blush" ? "#E4A4AE" : "#EAD2BA";
  const stroke = variant === "blush" ? "#DDAEB4" : "#DFCBB2";

  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      <circle cx="0" cy="1" r="18" fill={outer} stroke={stroke} strokeWidth="0.8" />
      <path
        d="M-12 -3 C-10 -14, 10 -14, 13 -2 C15 8, 2 14, -9 10 C-15 6, -15 -1, -12 -3 Z"
        fill={mid}
        stroke={stroke}
        strokeWidth="0.7"
      />
      <path
        d="M-7 -1 C-5 -8, 6 -8, 7 0 C8 6, -3 8, -7 3 Z"
        fill={core}
      />
      <path
        d="M-10 -8 Q-2 -13 7 -9"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.75"
      />
    </g>
  );
}

/* Blush gift box with champagne-gold satin ribbon & bow */
function GiftBox({
  x,
  y,
  w,
  h,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
}) {
  const lidH = Math.max(8, Math.round(h * 0.22));
  const ribW = Math.max(5, Math.round(w * 0.12));
  const cx = x + w / 2;

  return (
    <g>
      {/* Box shadow */}
      <ellipse
        cx={cx}
        cy={y + h + 2}
        rx={w * 0.52}
        ry={4}
        fill="#D6B2B6"
        opacity="0.35"
      />
      {/* Box body */}
      <rect
        x={x}
        y={y + lidH * 0.7}
        width={w}
        height={h - lidH * 0.7}
        rx="3"
        fill="url(#blushBoxGrad)"
        stroke="#E8C9CC"
        strokeWidth="0.9"
      />
      {/* Vertical gold ribbon */}
      <rect
        x={cx - ribW / 2}
        y={y + lidH * 0.7}
        width={ribW}
        height={h - lidH * 0.7}
        fill="url(#goldRibbonGrad)"
      />
      {/* Box lid */}
      <rect
        x={x - 2}
        y={y}
        width={w + 4}
        height={lidH}
        rx="2.5"
        fill="#FDF3F3"
        stroke="#E8C9CC"
        strokeWidth="0.9"
      />
      <rect
        x={cx - ribW / 2}
        y={y}
        width={ribW}
        height={lidH}
        fill="url(#goldRibbonGrad)"
      />
      {/* Satin Bow */}
      <path
        d={`M${cx} ${y} C${cx - 12} ${y - 11}, ${cx - 18} ${y - 1}, ${cx - 2} ${y + 1} C${cx + 18} ${y - 1}, ${cx + 12} ${y - 11}, ${cx} ${y} Z`}
        fill="url(#goldRibbonGrad)"
        stroke="#B58B3B"
        strokeWidth="0.6"
      />
      <circle cx={cx} cy={y} r="2.6" fill="#E8C77D" stroke="#B58B3B" strokeWidth="0.6" />
    </g>
  );
}

/* Modest Long-Sleeved Wedding Gown on Mannequin + Blush Gifts + Roses matching Reference */
export function BienvenueGownSceneSVG({
  className = "w-full h-auto",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 380 250"
      className={`pointer-events-none select-none ${className}`}
      role="img"
      aria-label="Robe de mariée modeste sur mannequin entourée de coffrets cadeaux et de roses poudrées"
    >
      <defs>
        <radialGradient id="stageMistGlow" cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="65%" stopColor="#FCEEEF" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#F8DCE0" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="gownSatinGrad" x1="25%" y1="0%" x2="75%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="55%" stopColor="#FBF3F1" />
          <stop offset="100%" stopColor="#EEDAD8" />
        </linearGradient>
        <linearGradient id="blushBoxGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFF7F7" />
          <stop offset="100%" stopColor="#F3D9DC" />
        </linearGradient>
        <linearGradient id="goldRibbonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#EBD08E" />
          <stop offset="50%" stopColor="#CCA24E" />
          <stop offset="100%" stopColor="#A67E30" />
        </linearGradient>
        <linearGradient id="sageBotanical" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#94AA8B" />
          <stop offset="100%" stopColor="#4F684D" />
        </linearGradient>
      </defs>

      {/* Soft Luminous Studio Halo */}
      <ellipse cx="190" cy="122" rx="175" ry="112" fill="url(#stageMistGlow)" />

      {/* Floor Reflection Shadow */}
      <ellipse cx="190" cy="224" rx="164" ry="15" fill="#E6C5C9" opacity="0.45" />

      {/* Left Rose Spray Behind Gifts */}
      <g>
        <ellipse cx="22" cy="118" rx="15" ry="6" transform="rotate(-48 22 118)" fill="url(#sageBotanical)" />
        <ellipse cx="48" cy="108" rx="14" ry="5.5" transform="rotate(-18 48 108)" fill="#7D9476" />
        <ellipse cx="14" cy="144" rx="15" ry="6" transform="rotate(-70 14 144)" fill="#627B5E" />
        <BlushRose cx={24} cy={136} scale={0.78} variant="cream" />
        <BlushRose cx={48} cy={128} scale={0.68} variant="blush" />
        <BlushRose cx={34} cy={156} scale={0.65} variant="cream" />
        <circle cx="60" cy="114" r="2.2" fill="#FFFFFF" />
      </g>

      {/* Right Rose Spray in Tall Vase/Box */}
      <g>
        <ellipse cx="256" cy="76" rx="15" ry="6" transform="rotate(-40 256 76)" fill="url(#sageBotanical)" />
        <ellipse cx="294" cy="64" rx="16" ry="6" transform="rotate(10 294 64)" fill="#7D9476" />
        <ellipse cx="320" cy="84" rx="15" ry="6" transform="rotate(38 320 84)" fill="url(#sageBotanical)" />
        <ellipse cx="248" cy="102" rx="14" ry="5.5" transform="rotate(-65 248 102)" fill="#627B5E" />
        <BlushRose cx={274} cy={84} scale={0.86} variant="cream" />
        <BlushRose cx={304} cy={92} scale={0.8} variant="blush" />
        <BlushRose cx={256} cy={104} scale={0.7} variant="blush" />
        <BlushRose cx={288} cy={112} scale={0.74} variant="cream" />
        <circle cx="268" cy="64" r="2.4" fill="#FFFFFF" />
        <circle cx="316" cy="72" r="2.2" fill="#FFFFFF" />
      </g>

      {/* Left Stacked Gift Boxes */}
      <GiftBox x={56} y={128} w={68} h={84} />
      <GiftBox x={18} y={160} w={64} h={62} />

      {/* Right Stacked Gift Boxes */}
      <GiftBox x={246} y={118} w={74} h={96} />
      <GiftBox x={274} y={162} w={58} h={58} />
      <GiftBox x={312} y={182} w={42} h={42} />

      {/* Floating Delicate Heart Outline Accent (Upper Left of Gown) */}
      <path
        d="M84 82 C81 77, 73 79, 75 85 C77 90, 84 94, 84 94 C84 94, 91 90, 93 85 C95 79, 87 77, 84 82 Z"
        fill="#FFF7F4"
        fillOpacity="0.65"
        stroke="#D4AE6A"
        strokeWidth="1.2"
      />

      {/* Wooden-Finial Dressmaker Mannequin */}
      <g>
        {/* Finial Top & Neck */}
        <path
          d="M187 12 C187 9, 193 9, 193 12 L192 24 L188 24 Z"
          fill="#8E5F34"
        />
        <ellipse cx="190" cy="11" rx="4.5" ry="3.2" fill="#A57242" />
        <rect x="183" y="23" width="14" height="14" rx="3" fill="#EFE0D2" stroke="#D8C2AE" strokeWidth="0.9" />
        <path d="M174 39 Q190 32 206 39 L204 48 L176 48 Z" fill="#F5EAE0" stroke="#DFCBB8" strokeWidth="0.8" />
      </g>

      {/* Modest Long-Sleeved Bridal Ballgown */}
      <g>
        {/* Long Sheer-Lace & Satin Modest Sleeves */}
        <path
          d="M172 44 C162 48, 154 68, 148 96 L154 98 C160 76, 168 62, 173 56 Z"
          fill="#FFFDFC"
          stroke="#E5D0CE"
          strokeWidth="0.9"
        />
        <path
          d="M208 44 C218 48, 226 68, 232 96 L226 98 C220 76, 212 62, 207 56 Z"
          fill="#FFFDFC"
          stroke="#E5D0CE"
          strokeWidth="0.9"
        />
        {/* Modest Bodice with Lace Illusion Neckline */}
        <path
          d="M172 44 Q190 39 208 44 L212 58 L202 96 L178 96 L168 58 Z"
          fill="#FFFFFF"
          stroke="#E5D0CE"
          strokeWidth="1"
        />
        <path
          d="M175 56 Q190 66 205 56"
          fill="none"
          stroke="#E5C9C9"
          strokeWidth="1"
        />
        {/* Fitted Waistband */}
        <rect x="177" y="93" width="26" height="4.5" rx="2" fill="#F7E6E4" stroke="#DEC1BF" strokeWidth="0.8" />
        {/* Sweeping Pleated Ballgown Skirt */}
        <path
          d="M177 97 C146 132, 108 186, 92 216 Q190 236 288 216 C272 186, 234 132, 203 97 Z"
          fill="url(#gownSatinGrad)"
          stroke="#E6D2D0"
          strokeWidth="1"
        />
        {/* Graceful Vertical Satin Skirt Pleats */}
        <path d="M183 98 C166 138, 142 188, 128 220" fill="none" stroke="#E4CECC" strokeWidth="1" opacity="0.7" />
        <path d="M188 98 C181 142, 174 190, 168 224" fill="none" stroke="#E4CECC" strokeWidth="1" opacity="0.7" />
        <path d="M192 98 C199 142, 206 190, 212 224" fill="none" stroke="#E4CECC" strokeWidth="1" opacity="0.7" />
        <path d="M197 98 C214 138, 238 188, 252 220" fill="none" stroke="#E4CECC" strokeWidth="1" opacity="0.7" />
        {/* Delicate Skirt Highlights */}
        <path d="M186 112 C178 152, 172 188, 164 218" fill="none" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.7" />
        <path d="M195 112 C205 152, 216 188, 224 218" fill="none" stroke="#FFFFFF" strokeWidth="1.6" opacity="0.65" />
      </g>
    </svg>
  );
}

/* Soft Blush & White Roses Spray in Bottom-Right Corner matching Reference */
export function BlushBottomRightFloralsSVG({
  className = "",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 160 120"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <ellipse cx="86" cy="96" rx="16" ry="6" transform="rotate(-18 86 96)" fill="#89A082" />
      <ellipse cx="108" cy="72" rx="15" ry="6" transform="rotate(-48 108 72)" fill="#6B8366" />
      <ellipse cx="136" cy="56" rx="16" ry="6" transform="rotate(-70 136 56)" fill="#93A98C" />
      <g transform="translate(116, 98) scale(0.95)">
        <circle cx="0" cy="0" r="20" fill="#FCEEEF" stroke="#E5C8CB" strokeWidth="0.9" />
        <circle cx="-1" cy="0" r="12" fill="#F7DADD" stroke="#E2BFC4" strokeWidth="0.8" />
        <circle cx="0" cy="0" r="5" fill="#E8B6BE" />
      </g>
      <g transform="translate(144, 78) scale(0.85)">
        <circle cx="0" cy="0" r="18" fill="#FFFBF8" stroke="#E6D6C5" strokeWidth="0.9" />
        <circle cx="0" cy="0" r="9" fill="#F6EAE0" />
      </g>
      <g transform="translate(88, 112) scale(0.72)">
        <circle cx="0" cy="0" r="17" fill="#FFF9F8" stroke="#E6CECF" strokeWidth="0.9" />
        <circle cx="0" cy="0" r="7" fill="#F3D6DA" />
      </g>
      <circle cx="96" cy="80" r="2.5" fill="#FFFFFF" />
      <circle cx="122" cy="64" r="2.2" fill="#FFFFFF" />
    </svg>
  );
}

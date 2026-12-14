import React from "react";

/* Botanical olive-sage leaves & mini cream blossoms cradling the profile avatar ring */
export function ProfileAvatarBotanicalFrame({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex items-center justify-center w-full py-0.5">
      {/* Subtle golden swirl line extending right behind avatar */}
      <svg
        viewBox="0 0 390 120"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none select-none absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-28 opacity-75"
      >
        <path
          d="M220 74 Q295 48 390 88"
          fill="none"
          stroke="var(--farhati-champagne)"
          strokeWidth="1"
          strokeOpacity="0.6"
        />
      </svg>

      {/* Left botanical sprig */}
      <svg
        viewBox="0 0 88 96"
        aria-hidden="true"
        className="pointer-events-none select-none absolute left-1/2 -translate-x-[106px] bottom-0 w-20 h-22"
      >
        <path
          d="M78 86 C56 76, 36 54, 24 22"
          fill="none"
          stroke="#6E8264"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <ellipse
          cx="22"
          cy="22"
          rx="8"
          ry="3.2"
          transform="rotate(-55 22 22)"
          fill="#7F9577"
        />
        <ellipse
          cx="34"
          cy="34"
          rx="7.5"
          ry="3.1"
          transform="rotate(-12 34 34)"
          fill="#96AB8C"
        />
        <ellipse
          cx="26"
          cy="48"
          rx="8.5"
          ry="3.4"
          transform="rotate(-68 26 48)"
          fill="#677C5E"
        />
        <ellipse
          cx="44"
          cy="56"
          rx="8"
          ry="3.2"
          transform="rotate(-24 44 56)"
          fill="#8BA182"
        />
        <ellipse
          cx="38"
          cy="72"
          rx="7.5"
          ry="3"
          transform="rotate(-70 38 72)"
          fill="#758B6C"
        />
        {/* Small cream blossoms */}
        <g transform="translate(52, 74)">
          <circle cx="0" cy="0" r="10.5" fill="#FFFBF6" stroke="#E5CFBA" strokeWidth="0.9" />
          <circle cx="0" cy="0" r="5" fill="#F6E5D4" />
        </g>
        <g transform="translate(36, 60)">
          <circle cx="0" cy="0" r="7.5" fill="#FFF7F4" stroke="#E7C8CC" strokeWidth="0.8" />
          <circle cx="0" cy="0" r="3.4" fill="#F3D1D6" />
        </g>
        <circle cx="16" cy="34" r="2.2" fill="#FFFDF9" />
      </svg>

      {/* Right botanical sprig */}
      <svg
        viewBox="0 0 88 96"
        aria-hidden="true"
        className="pointer-events-none select-none absolute left-1/2 translate-x-[26px] bottom-0 w-20 h-22"
      >
        <path
          d="M10 86 C32 76, 52 54, 64 22"
          fill="none"
          stroke="#6E8264"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <ellipse
          cx="66"
          cy="22"
          rx="8"
          ry="3.2"
          transform="rotate(55 66 22)"
          fill="#7F9577"
        />
        <ellipse
          cx="54"
          cy="34"
          rx="7.5"
          ry="3.1"
          transform="rotate(12 54 34)"
          fill="#96AB8C"
        />
        <ellipse
          cx="62"
          cy="48"
          rx="8.5"
          ry="3.4"
          transform="rotate(68 62 48)"
          fill="#677C5E"
        />
        <ellipse
          cx="44"
          cy="56"
          rx="8"
          ry="3.2"
          transform="rotate(24 44 56)"
          fill="#8BA182"
        />
        <ellipse
          cx="50"
          cy="72"
          rx="7.5"
          ry="3"
          transform="rotate(70 50 72)"
          fill="#758B6C"
        />
        <g transform="translate(32, 74)">
          <circle cx="0" cy="0" r="9" fill="#FFFBF6" stroke="#E5CFBA" strokeWidth="0.9" />
          <circle cx="0" cy="0" r="4.2" fill="#F6E5D4" />
        </g>
        <circle cx="72" cy="36" r="2.2" fill="#FFFDF9" />
      </svg>

      {children}
    </div>
  );
}

/* Golden champagne satin bow divider under profile name */
export function RibbonBowDivider({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-2 select-none ${className}`}
    >
      <svg viewBox="0 0 80 4" className="w-16 h-1 overflow-visible">
        <defs>
          <linearGradient id="bowLineL" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#C9A35A" stopOpacity="0" />
            <stop offset="100%" stopColor="#C9A35A" stopOpacity="0.65" />
          </linearGradient>
        </defs>
        <line x1="0" y1="2" x2="80" y2="2" stroke="url(#bowLineL)" strokeWidth="1.2" />
      </svg>

      <span className="w-1 h-1 rotate-45 bg-[var(--farhati-champagne)]/75 shrink-0" />

      <svg viewBox="0 0 36 20" className="w-8 h-4.5 shrink-0">
        <defs>
          <linearGradient id="profileBowGold" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#EBD29B" />
            <stop offset="50%" stopColor="#CFA75A" />
            <stop offset="100%" stopColor="#B6883E" />
          </linearGradient>
        </defs>
        {/* Left & Right bow tails */}
        <path
          d="M17 10 L10 18 L14 17 L18 11 L22 17 L26 18 L19 10 Z"
          fill="url(#profileBowGold)"
          opacity="0.9"
        />
        {/* Left & Right bow loops */}
        <path
          d="M18 9 C11 2, 3 3, 5 9 C7 14, 14 11, 18 9 Z"
          fill="url(#profileBowGold)"
          stroke="#A87E34"
          strokeWidth="0.6"
        />
        <path
          d="M18 9 C25 2, 33 3, 31 9 C29 14, 22 11, 18 9 Z"
          fill="url(#profileBowGold)"
          stroke="#A87E34"
          strokeWidth="0.6"
        />
        {/* Center knot */}
        <circle
          cx="18"
          cy="9"
          r="2.4"
          fill="#F5DFAA"
          stroke="#A87E34"
          strokeWidth="0.6"
        />
      </svg>

      <span className="w-1 h-1 rotate-45 bg-[var(--farhati-champagne)]/75 shrink-0" />

      <svg viewBox="0 0 80 4" className="w-16 h-1 overflow-visible">
        <defs>
          <linearGradient id="bowLineR" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#C9A35A" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#C9A35A" stopOpacity="0" />
          </linearGradient>
        </defs>
        <line x1="0" y1="2" x2="80" y2="2" stroke="url(#bowLineR)" strokeWidth="1.2" />
      </svg>
    </div>
  );
}

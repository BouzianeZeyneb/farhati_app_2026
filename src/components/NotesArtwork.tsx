import React from "react";

/* Thin golden-champagne divider lines flanking a delicate outline heart */
export function HeartDividerFlourish({
  className = "",
}: {
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center gap-2.5 select-none ${className}`}
    >
      <svg viewBox="0 0 90 4" className="w-16 h-1 overflow-visible">
        <defs>
          <linearGradient id="noteLineLeft" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#C9A35A" stopOpacity="0" />
            <stop offset="100%" stopColor="#C9A35A" stopOpacity="0.65" />
          </linearGradient>
        </defs>
        <path d="M0 2 Q45 0.5 90 2" stroke="url(#noteLineLeft)" strokeWidth="1.2" fill="none" />
      </svg>

      <svg viewBox="0 0 20 18" className="w-3.5 h-3.5 shrink-0">
        <path
          d="M10 16.2 C10 16.2 2.2 11.2 2.2 6.1 C2.2 3.5 4.2 1.8 6.5 1.8 C8.1 1.8 9.4 2.7 10 3.9 C10.6 2.7 11.9 1.8 13.5 1.8 C15.8 1.8 17.8 3.5 17.8 6.1 C17.8 11.2 10 16.2 10 16.2 Z"
          fill="none"
          stroke="#A87F72"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
      </svg>

      <svg viewBox="0 0 90 4" className="w-16 h-1 overflow-visible">
        <defs>
          <linearGradient id="noteLineRight" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#C9A35A" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#C9A35A" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 2 Q45 0.5 90 2" stroke="url(#noteLineRight)" strokeWidth="1.2" fill="none" />
      </svg>
    </div>
  );
}

/* Spiral notebook icon with center heart inside soft blush circle */
export function NoteCardSpiralIcon() {
  return (
    <div className="relative w-[54px] h-[54px] rounded-full bg-[var(--farhati-blush-mid)]/70 flex items-center justify-center shrink-0">
      <svg
        viewBox="0 0 40 40"
        className="w-7 h-7"
        aria-hidden="true"
      >
        {/* Notebook body */}
        <rect
          x="10"
          y="9"
          width="20"
          height="24"
          rx="3"
          fill="#FFFDF9"
          stroke="#4F5E4E"
          strokeWidth="1.6"
        />
        {/* Spiral rings on left spine */}
        <path
          d="M8 13.5 H12.5 M8 18 H12.5 M8 22.5 H12.5 M8 27 H12.5"
          stroke="#4F5E4E"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
        {/* Heart in the middle of the notebook */}
        <path
          d="M20.8 25.5 C20.8 25.5 16 22.3 16 19.2 C16 17.6 17.2 16.6 18.6 16.6 C19.5 16.6 20.3 17.1 20.8 17.9 C21.3 17.1 22.1 16.6 23 16.6 C24.4 16.6 25.6 17.6 25.6 19.2 C25.6 22.3 20.8 25.5 20.8 25.5 Z"
          fill="none"
          stroke="#4F5E4E"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
      </svg>

      {/* Small heart accent peeking at bottom-right edge of circle */}
      <svg
        viewBox="0 0 18 16"
        className="w-3.5 h-3.5 absolute -bottom-0.5 right-0"
        aria-hidden="true"
      >
        <path
          d="M9 14.2 C9 14.2 2 9.7 2 5.2 C2 3 3.7 1.6 5.7 1.6 C7.1 1.6 8.3 2.4 9 3.5 C9.7 2.4 10.9 1.6 12.3 1.6 C14.3 1.6 16 3 16 5.2 C16 9.7 9 14.2 9 14.2 Z"
          fill="#FDF4F3"
          stroke="#7E6B63"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

/* Tilted cream spiral notebook surrounded by botanical leaves, sparkles & swirl */
export function NotesEmptyNotebookIllustrationSVG({
  className = "w-52 h-40",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 240 176"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="nbCoverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFDF9" />
          <stop offset="100%" stopColor="#F8E9E4" />
        </linearGradient>
        <linearGradient id="nbLeafGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#94A88B" />
          <stop offset="100%" stopColor="#5D7458" />
        </linearGradient>
      </defs>

      {/* Delicate swirling champagne flourish underneath */}
      <path
        d="M44 134 C54 152, 92 150, 126 134 C150 123, 168 134, 152 146 C140 154, 124 146, 134 134 C146 122, 184 128, 200 116"
        fill="none"
        stroke="#B88E78"
        strokeWidth="1"
        strokeLinecap="round"
        opacity="0.72"
      />

      {/* Left botanical sprig */}
      <g>
        <path
          d="M84 124 Q68 102 48 76"
          fill="none"
          stroke="#6E8468"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <ellipse cx="48" cy="74" rx="7.5" ry="3.2" transform="rotate(-54 48 74)" fill="url(#nbLeafGrad)" />
        <ellipse cx="64" cy="83" rx="7" ry="3" transform="rotate(-12 64 83)" fill="#8CA083" />
        <ellipse cx="56" cy="96" rx="8" ry="3.3" transform="rotate(-68 56 96)" fill="#6C8266" />
        <ellipse cx="75" cy="102" rx="7" ry="3" transform="rotate(-16 75 102)" fill="#9EB094" />
        <ellipse cx="69" cy="115" rx="7" ry="3" transform="rotate(-56 69 115)" fill="#7D9376" />
      </g>

      {/* Right botanical sprig */}
      <g>
        <path
          d="M158 124 Q172 106 184 82"
          fill="none"
          stroke="#6E8468"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <ellipse cx="184" cy="80" rx="7" ry="3" transform="rotate(52 184 80)" fill="url(#nbLeafGrad)" />
        <ellipse cx="170" cy="88" rx="6.5" ry="2.8" transform="rotate(14 170 88)" fill="#8CA083" />
        <ellipse cx="180" cy="102" rx="7.5" ry="3.1" transform="rotate(66 180 102)" fill="#6C8266" />
        <ellipse cx="164" cy="108" rx="6.5" ry="2.8" transform="rotate(20 164 108)" fill="#9EB094" />
      </g>

      {/* 4-point subtle sparkles */}
      <path
        d="M174 40 L176 46 L182 48 L176 50 L174 56 L172 50 L166 48 L172 46 Z"
        fill="none"
        stroke="#C59D8A"
        strokeWidth="0.9"
        opacity="0.7"
      />
      <path
        d="M188 55 L189.2 59 L193 60.2 L189.2 61.4 L188 65.4 L186.8 61.4 L183 60.2 L186.8 59 Z"
        fill="none"
        stroke="#C59D8A"
        strokeWidth="0.85"
        opacity="0.65"
      />
      <path
        d="M44 114 L45.5 119 L50.5 120.5 L45.5 122 L44 127 L42.5 122 L37.5 120.5 L42.5 119 Z"
        fill="none"
        stroke="#C59D8A"
        strokeWidth="0.85"
        opacity="0.65"
      />
      <circle cx="170" cy="70" r="1.4" fill="#C59D8A" opacity="0.55" />
      <circle cx="56" cy="128" r="1.5" fill="#B88E78" opacity="0.55" />

      {/* Tilted spiral notebook */}
      <g transform="translate(120, 82) rotate(-14)">
        {/* Notebook thickness / shadow layers */}
        <rect
          x="-32"
          y="-36"
          width="68"
          height="78"
          rx="7"
          fill="#E5C8BF"
        />
        <rect
          x="-34"
          y="-38"
          width="67"
          height="77"
          rx="7"
          fill="url(#nbCoverGrad)"
          stroke="#BA9283"
          strokeWidth="1.5"
        />

        {/* Spiral wire rings along top */}
        {[-22, -11, 0, 11, 22].map((rx) => (
          <g key={rx} transform={`translate(${rx}, -38)`}>
            <circle cx="0" cy="4.5" r="1.8" fill="#BA9283" />
            <path
              d="M-2 3 C-2 -4.5, 4 -4.5, 4 3"
              fill="none"
              stroke="#8D695D"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </g>
        ))}

        {/* Hand-drawn heart in the center */}
        <path
          d="M0 13 C0 13 -13 4 -13 -4.5 C-13 -9.5 -9 -12.5 -4.8 -12.5 C-2 -12.5 0 -10.4 0 -8.4 C0 -10.4 2 -12.5 4.8 -12.5 C9 -12.5 13 -9.5 13 -4.5 C13 4 0 13 0 13 Z"
          fill="none"
          stroke="#9B7062"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

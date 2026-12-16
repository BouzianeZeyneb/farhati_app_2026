import React from "react";
import { Crown } from "lucide-react";
import { FamilyAvatarSVG } from "./FarhatiArtwork";
import type { AvatarVariant } from "../types/collaboration";

export function CollabHeaderIllustration() {
  return (
    <div className="relative mx-auto w-[224px] h-[108px] flex items-center justify-center select-none pointer-events-none">
      <svg
        viewBox="0 0 260 130"
        className="w-full h-full overflow-visible"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="collabHalo" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFFDFC" stopOpacity="0.96" />
            <stop offset="60%" stopColor="#FADEE1" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#FADEE1" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="130" cy="68" rx="112" ry="52" fill="url(#collabHalo)" />

        {/* Delicate olive & eucalyptus botanical garland */}
        <path
          d="M44 86 C64 56, 94 40, 130 36 C166 40, 196 56, 216 86"
          fill="none"
          stroke="#7A9175"
          strokeWidth="1.2"
          strokeLinecap="round"
          opacity="0.72"
        />
        <g fill="#8CA387" opacity="0.82">
          <ellipse cx="58" cy="70" rx="10" ry="3.8" transform="rotate(-38 58 70)" />
          <ellipse cx="76" cy="54" rx="9" ry="3.5" transform="rotate(-20 76 54)" fill="#7A9175" />
          <ellipse cx="98" cy="44" rx="8" ry="3.2" transform="rotate(-10 98 44)" fill="#B2C5AC" />
          <ellipse cx="202" cy="70" rx="10" ry="3.8" transform="rotate(38 202 70)" />
          <ellipse cx="184" cy="54" rx="9" ry="3.5" transform="rotate(20 184 54)" fill="#7A9175" />
          <ellipse cx="162" cy="44" rx="8" ry="3.2" transform="rotate(10 162 44)" fill="#B2C5AC" />
        </g>

        {/* Three luminous intertwined champagne rings */}
        <circle cx="88" cy="74" r="21" fill="#FFF9F9" stroke="#E9D9B5" strokeWidth="1.4" />
        <circle cx="172" cy="74" r="21" fill="#FFF9F9" stroke="#E9D9B5" strokeWidth="1.4" />
        <circle cx="130" cy="68" r="27" fill="#FFFDFC" stroke="#C9A35A" strokeWidth="1.6" />
        <circle cx="130" cy="68" r="22" fill="none" stroke="#EFD6D8" strokeWidth="1" />

        {/* Delicate stylized heart & rosebuds inside medallions */}
        <path
          d="M88 68 C86 65, 81.5 65.5, 81.5 69 C81.5 72.5, 88 77.5, 88 77.5 C88 77.5, 94.5 72.5, 94.5 69 C94.5 65.5, 90 65, 88 68 Z"
          fill="#FADEE1"
          stroke="#C87D87"
          strokeWidth="0.9"
        />
        <path
          d="M172 68 C170 65, 165.5 65.5, 165.5 69 C165.5 72.5, 172 77.5, 172 77.5 C172 77.5, 178.5 72.5, 178.5 69 C178.5 65.5, 174 65, 172 68 Z"
          fill="#DCE4D8"
          stroke="#7A9175"
          strokeWidth="0.9"
        />
        <path
          d="M130 60 C127 56, 120 57, 120 62.5 C120 68, 130 75, 130 75 C130 75, 140 68, 140 62.5 C140 57, 133 56, 130 60 Z"
          fill="#F4B9C1"
          stroke="#B5546A"
          strokeWidth="1"
        />

        {/* Crown/champagne sparkle accent above center */}
        <path
          d="M130 22 L131.5 26.5 L136 28 L131.5 29.5 L130 34 L128.5 29.5 L124 28 L128.5 26.5 Z"
          fill="#C9A35A"
        />
      </svg>
    </div>
  );
}

export function CollabInviteEnvelopeSVG() {
  return (
    <div className="mx-auto w-[170px] h-[108px] flex items-center justify-center select-none pointer-events-none">
      <svg viewBox="0 0 200 130" className="w-full h-full" aria-hidden="true">
        <defs>
          <linearGradient id="envBody" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FBEAE8" />
            <stop offset="100%" stopColor="#F2CECA" />
          </linearGradient>
          <linearGradient id="envFlap" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#F8DBD8" />
            <stop offset="100%" stopColor="#EEBFB9" />
          </linearGradient>
        </defs>

        {/* Botanical side leaves */}
        <ellipse
          cx="42"
          cy="76"
          rx="12"
          ry="5"
          transform="rotate(-28 42 76)"
          fill="#859B7E"
          opacity="0.72"
        />
        <ellipse
          cx="36"
          cy="60"
          rx="9"
          ry="4.2"
          transform="rotate(-48 36 60)"
          fill="#A1B498"
          opacity="0.7"
        />
        <circle cx="48" cy="52" r="7" fill="#FBE6EA" />
        <ellipse
          cx="158"
          cy="76"
          rx="12"
          ry="5"
          transform="rotate(28 158 76)"
          fill="#859B7E"
          opacity="0.72"
        />
        <ellipse
          cx="164"
          cy="60"
          rx="9"
          ry="4.2"
          transform="rotate(48 164 60)"
          fill="#A1B498"
          opacity="0.7"
        />
        <circle cx="152" cy="52" r="7" fill="#FBE6EA" />

        {/* Envelope */}
        <rect
          x="52"
          y="36"
          width="96"
          height="64"
          rx="10"
          fill="url(#envBody)"
          stroke="#C99E9A"
          strokeWidth="1.5"
        />
        <path
          d="M54 40 L100 73 L146 40"
          fill="url(#envFlap)"
          stroke="#C99E9A"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
        <path
          d="M54 96 L84 68 M146 96 L116 68"
          stroke="#D7AFA9"
          strokeWidth="1.2"
          strokeLinecap="round"
        />

        {/* Heart seal */}
        <path
          d="M100 63 C97.5 59.5, 92 60, 92 64.5 C92 68.5, 100 74, 100 74 C100 74, 108 68.5, 108 64.5 C108 60, 102.5 59.5, 100 63 Z"
          fill="#DF8D98"
          stroke="#FFFDF9"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  );
}

export function CollabAvatar({
  variant,
  isOwner = false,
  size = "md",
}: {
  variant: AvatarVariant;
  isOwner?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const sizeClass =
    size === "sm"
      ? "w-9 h-9"
      : size === "lg"
        ? "w-14 h-14"
        : "w-11 h-11";

  const svgVariant: "bride" | "mom" | "sister" | "aunt" =
    variant === "bride"
      ? "bride"
      : variant === "mother"
        ? "mom"
        : variant === "sister"
          ? "sister"
          : "aunt";

  return (
    <div className="relative shrink-0">
      <FamilyAvatarSVG variant={svgVariant} className={sizeClass} />
      {isOwner && (
        <span
          aria-hidden="true"
          className="absolute -top-1 -end-1 w-5 h-5 rounded-full bg-[#FFFDF9] border border-[#D4AF6A] flex items-center justify-center text-[#C9A35A] shadow-xs"
        >
          <Crown className="w-3 h-3" />
        </span>
      )}
    </div>
  );
}

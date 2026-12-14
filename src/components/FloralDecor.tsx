import React from "react";
import floralBottomLeft from "../assets/images/floral_roses_bottom_left.png";
import floralTopRight from "../assets/images/floral_roses_top_right.png";

export type FloralDecorVariant =
  | "default"
  | "blush-shell"
  | "padded-shell"
  | "form";

export type FloralDecorPlacement = "default" | "profil";

interface FloralDecorProps {
  variant?: FloralDecorVariant;
  placement?: FloralDecorPlacement;
  className?: string;
}

/**
 * Décoration florale partagée FARHATI :
 * - Par défaut : bouquet haut-droite et bouquet bas-gauche
 * - Profil (`placement="profil"`) : bouquet haut-gauche, bouquet bas-droite et pétales éparpillés
 * - Fine ligne dorée courbe traversant le bas de l'écran
 */
export function FloralDecor({
  variant = "default",
  placement = "default",
  className = "",
}: FloralDecorProps) {
  const boundsClass =
    variant === "blush-shell"
      ? "absolute -top-3 -bottom-3.5 -inset-x-4 overflow-hidden"
      : variant === "padded-shell"
        ? "absolute -inset-y-5 -inset-x-4 overflow-hidden"
        : "absolute inset-0 overflow-hidden";

  const sizeClass =
    variant === "form" ? "w-32 h-32 opacity-85" : "w-44 h-44";

  const isProfil = placement === "profil";

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none z-0 ${boundsClass} ${className}`}
    >
      {isProfil ? (
        <>
          {/* Bouquet en haut à gauche (PNG transparent miroir) */}
          <img
            src={floralTopRight}
            alt=""
            referrerPolicy="no-referrer"
            className={`pointer-events-none select-none absolute top-0 left-0 -translate-x-4 -translate-y-4 -scale-x-100 object-contain ${sizeClass}`}
          />

          {/* Bouquet en bas à droite (PNG transparent miroir) */}
          <img
            src={floralBottomLeft}
            alt=""
            referrerPolicy="no-referrer"
            className={`pointer-events-none select-none absolute bottom-0 right-0 translate-x-4 translate-y-4 -scale-x-100 object-contain ${sizeClass}`}
          />

          {/* Pétales roses éparpillés et délicats */}
          <svg
            viewBox="0 0 390 844"
            preserveAspectRatio="none"
            className="pointer-events-none select-none absolute inset-0 w-full h-full opacity-80"
          >
            <defs>
              <linearGradient id="profilPetalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FADEE1" />
                <stop offset="100%" stopColor="#E9A8B3" />
              </linearGradient>
            </defs>
            <path
              d="M96 86 C103 82, 109 89, 104 95 C99 99, 91 93, 96 86 Z"
              fill="url(#profilPetalGrad)"
              opacity="0.72"
            />
            <path
              d="M294 128 C302 123, 309 131, 303 137 C298 141, 289 135, 294 128 Z"
              fill="url(#profilPetalGrad)"
              opacity="0.78"
            />
            <path
              d="M352 214 C360 211, 366 219, 360 225 C354 228, 347 221, 352 214 Z"
              fill="url(#profilPetalGrad)"
              opacity="0.7"
            />
            <path
              d="M28 158 C34 153, 41 160, 36 167 C31 171, 24 165, 28 158 Z"
              fill="url(#profilPetalGrad)"
              opacity="0.65"
            />
            <path
              d="M74 282 C81 278, 86 286, 81 291 C76 295, 69 288, 74 282 Z"
              fill="url(#profilPetalGrad)"
              opacity="0.62"
            />
            <path
              d="M366 564 C373 560, 378 568, 373 573 C368 577, 361 570, 366 564 Z"
              fill="url(#profilPetalGrad)"
              opacity="0.7"
            />
            <path
              d="M72 746 C79 742, 85 750, 79 756 C74 759, 67 752, 72 746 Z"
              fill="url(#profilPetalGrad)"
              opacity="0.68"
            />
          </svg>

          {/* Courbe dorée en bas */}
          <svg
            viewBox="0 0 390 42"
            preserveAspectRatio="none"
            className="pointer-events-none select-none absolute bottom-0 inset-x-0 w-full h-10 opacity-75"
          >
            <path
              d="M0 12 Q96 34 195 22 T390 28"
              fill="none"
              stroke="var(--farhati-champagne)"
              strokeWidth="1"
              strokeOpacity="0.55"
            />
          </svg>
        </>
      ) : (
        <>
          <img
            src={floralTopRight}
            alt=""
            referrerPolicy="no-referrer"
            className={`pointer-events-none select-none absolute top-0 right-0 translate-x-3 -translate-y-3 object-contain ${sizeClass}`}
          />

          <img
            src={floralBottomLeft}
            alt=""
            referrerPolicy="no-referrer"
            className={`pointer-events-none select-none absolute bottom-0 left-0 -translate-x-4 translate-y-4 object-contain ${sizeClass}`}
          />

          <svg
            viewBox="0 0 390 32"
            preserveAspectRatio="none"
            className="pointer-events-none select-none absolute bottom-0 inset-x-0 w-full h-8 opacity-75"
          >
            <path
              d="M0 18 Q98 4 198 20 T390 12"
              fill="none"
              stroke="var(--farhati-champagne)"
              strokeWidth="1"
              strokeOpacity="0.55"
            />
          </svg>
        </>
      )}
    </div>
  );
}

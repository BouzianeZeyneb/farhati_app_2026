import React, { useState } from "react";
import { ImageOff } from "lucide-react";
import type { PhotoCategory } from "../types";

export const CATEGORY_PHOTOS: Record<PhotoCategory, string> = {
  robes: "/src/assets/images/cat_robe_ceremonie.jpg",
  vetements: "/src/assets/images/cat_vetements_tenues.jpg",
  chaussures: "/src/assets/images/cat_chaussures.jpg",
  sacs: "/src/assets/images/cat_sacs_accessoires.jpg",
  bijoux: "/src/assets/images/cat_bijoux.jpg",
  beaute: "/src/assets/images/cat_beaute.jpg",
  maquillage: "/src/assets/images/cat_maquillage.jpg",
  parfums: "/src/assets/images/cat_parfums.jpg",
  linge: "/src/assets/images/cat_linge_maison.jpg",
  literie: "/src/assets/images/cat_literie.jpg",
  decoration: "/src/assets/images/cat_decoration.jpg",
  menager: "/src/assets/images/cat_articles_menagers.jpg",
};

interface ProductPhotoProps {
  category: PhotoCategory;
  alt: string;
  className?: string;
  objectPosition?: string;
}

export function ProductPhoto({
  category,
  alt,
  className = "w-20 h-20 rounded-2xl",
  objectPosition = "object-center",
}: ProductPhotoProps) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);

  const src = CATEGORY_PHOTOS[category] || CATEGORY_PHOTOS.decoration;

  return (
    <div
      className={`relative overflow-hidden bg-[#F3ECE0] border border-[#E2D5BE] shrink-0 ${className}`}
    >
      {/* Loading skeleton shimmer */}
      {!loaded && !errored && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#F4ECE0] via-[#EAE0CE] to-[#E2D6C3] animate-pulse"
        />
      )}

      {errored ? (
        <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-gradient-to-br from-[#FAF6EF] to-[#E9E0D0] text-[#7A9175]">
          <ImageOff className="w-5 h-5 mb-1 opacity-70" />
          <span className="text-[10px] font-medium leading-tight line-clamp-2 text-[#5A6559]">
            {alt}
          </span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => setErrored(true)}
          className={`w-full h-full object-cover ${objectPosition} transition-opacity duration-300 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}

import { ArrowLeft, Heart } from "lucide-react";
import floralTop from "../assets/images/trousseau_floral_top_right.png";

export function TrousseauFeatureHeader({
  title,
  subtitle,
  onBack,
  showBrand = false,
}: {
  title: string;
  subtitle: string;
  onBack: () => void;
  showBrand?: boolean;
}) {
  return (
    <header className="relative isolate overflow-hidden rounded-[28px] border border-[#E8D3B5]/70 bg-gradient-to-br from-[#FFF9F5] via-[#FCEBED] to-[#F6DDE0] px-5 py-5 shadow-[0_16px_40px_-30px_rgba(52,72,60,0.38)] sm:px-7 sm:py-6 lg:px-9 lg:py-7">
      <img
        src={floralTop}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 z-0 h-36 w-36 object-contain opacity-35 sm:h-48 sm:w-48"
      />
      <div className="relative z-10 grid grid-cols-[44px_1fr_44px] items-center">
        <button
          type="button"
          aria-label="Retour à Mon Trousseau"
          onClick={onBack}
          className="grid h-11 w-11 place-items-center rounded-full border border-[#E8D3B5]/80 bg-white/80 text-[#34483C] shadow-sm transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C5A66A]"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        {showBrand ? (
          <div className="flex flex-col items-center leading-none" aria-label="FARHATI">
            <Heart className="mb-1 h-5 w-5 fill-[#C5A66A]/15 text-[#C5A66A]" />
            <span className="font-display text-sm tracking-[0.28em] text-[#34483C]">FARHATI</span>
          </div>
        ) : <span />}
        <span />
      </div>
      <div className="relative z-10 mx-auto mt-4 max-w-3xl text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#7D927B] sm:text-xs">
          Votre dressing, en harmonie
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold leading-tight text-[#34483C] sm:text-3xl lg:text-4xl">
          {title}
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-[#59665D] sm:text-base">
          {subtitle}
        </p>
      </div>
    </header>
  );
}

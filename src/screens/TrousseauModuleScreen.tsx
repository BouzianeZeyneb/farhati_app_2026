import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BedDouble,
  Camera,
  Check,
  FolderPlus,
  Heart,
  Layers,
  Minus,
  PackageCheck,
  Palette,
  Pencil,
  Plus,
  Search,
  Shirt,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
} from "lucide-react";
import imgBeaute from "../assets/images/cat_beaute.jpg";
import imgChaussures from "../assets/images/cat_chaussures.jpg";
import imgHijabs from "../assets/images/trousseau_cat_hijabs.jpg";
import imgLinge from "../assets/images/cat_linge_maison.jpg";
import imgLiterie from "../assets/images/cat_literie.jpg";
import imgMaisonDecor from "../assets/images/trousseau_cat_maison.jpg";
import imgOrganisation from "../assets/images/trousseau_cat_organisation.jpg";
import imgTraditionnelles from "../assets/images/cat_vetements_tenues.jpg";
import imgVaisselle from "../assets/images/trousseau_cat_vaisselle.jpg";
import imgVetements from "../assets/images/cat_robe_ceremonie.jpg";
import heroTrousseauImg from "../assets/images/trousseau_hero_algerian.jpg";
import trousseauFloralBottomLeft from "../assets/images/trousseau_floral_bottom_left.png";
import trousseauFloralTopRight from "../assets/images/trousseau_floral_top_right.png";
import { Modal } from "../components/Modal";
import {
  getLocalizedCategoryLabel,
  getTrousseauCopy,
} from "../i18n/trousseau";
import type { RouteId, RouteScreenProps } from "../routes";
import { useNavigation } from "../navigationContext";
import {
  useFarhatiStore,
  type StoreTrousseauCategory,
  type StoreTrousseauItem,
  type TrousseauCategoryDef,
  type TrousseauItemStatus,
  type TrousseauVariant,
} from "../store/farhatiStore";
import {
  computeItemBreakdown,
  createVariantId,
  hasDuplicateVariants,
  mergeDuplicateVariants,
  validateVariantAllocation,
} from "../utils/trousseauVariants";
import { analyzeTrousseauColors } from "../utils/trousseauColorHarmony";

/* ============================================================
   CONSTANTES VISUELLES & ÉTAT DE NAVIGATION INTER-ÉCRANS
   ============================================================ */

const CATEGORY_IMAGE_MAP: Record<string, string> = {
  vetements_robes: imgVetements,
  tenues_traditionnelles: imgTraditionnelles,
  hijabs_accessoires: imgHijabs,
  chaussures_sacs: imgChaussures,
  ma_literie: imgLiterie,
  bain_linge: imgLinge,
  beaute_soins: imgBeaute,
  vaisselle_cuisine: imgVaisselle,
  maison_decoration: imgMaisonDecor,
  organisation_rangement: imgOrganisation,
  maison: imgLinge,
  decoration: imgMaisonDecor,
};

const COLOR_PRESETS: Array<{ name: string; nameAr: string; hex: string }> = [
  { name: "Rose poudré", nameAr: "وردي بودري", hex: "#E8B4B8" },
  { name: "Beige", nameAr: "بيج", hex: "#E6D7C3" },
  { name: "Ivoire", nameAr: "عاجي", hex: "#FAF8F4" },
  { name: "Vert sauge", nameAr: "أخضر مريمية", hex: "#7A9175" },
  { name: "Doré", nameAr: "ذهبي", hex: "#C9A35A" },
  { name: "Taupe doux", nameAr: "رمادي دافئ", hex: "#C7B8A5" },
  { name: "Lavande", nameAr: "خزامي", hex: "#CDBBE0" },
  { name: "Noir perle", nameAr: "أسود لؤلؤي", hex: "#2B352C" },
];

const SIZE_PRESETS = ["XS", "S", "M", "L", "XL", "Standard"];

function resolvePresetColorHex(
  colorName: string,
  fallbackHex = "#E8B4B8"
): string {
  const clean = colorName.trim().toLowerCase();
  if (!clean) return fallbackHex;
  const match = COLOR_PRESETS.find(
    (p) => p.name.toLowerCase() === clean || p.nameAr.toLowerCase() === clean
  );
  return match ? match.hex : fallbackHex;
}

const STATUS_PILL_CLASSES: Record<TrousseauItemStatus, string> = {
  a_acheter: "bg-[#FBE5DA] text-[#9A4E32] border border-[#EFC5B3]",
  achete: "bg-[#DDE8D8] text-[#2F4B2F] border border-[#C1D5BA]",
  reserve: "bg-[#EDE3F4] text-[#5B4178] border border-[#D8C5EA]",
};

const SESSION_KEY_ACTIVE_CAT = "farhati_trousseau_active_cat";
const SESSION_KEY_ACTIVE_ITEM = "farhati_trousseau_active_item";
const SESSION_KEY_EDIT_ITEM = "farhati_trousseau_edit_item";
const SESSION_KEY_FORM_RETURN = "farhati_trousseau_form_return";

type TrousseauNavStore = {
  activeCategoryId: string;
  selectedItemId: string | null;
  editingItemId: string | null;
  formReturnRoute: RouteId;
  flashToast: string | null;
};

function readSessionValue(key: string): string | null {
  try {
    return sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeSessionValue(key: string, value: string | null): void {
  try {
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch {
    // Ignore storage errors cleanly
  }
}

const trousseauNavState: TrousseauNavStore = {
  activeCategoryId: readSessionValue(SESSION_KEY_ACTIVE_CAT) || "vetements_robes",
  selectedItemId: readSessionValue(SESSION_KEY_ACTIVE_ITEM),
  editingItemId: readSessionValue(SESSION_KEY_EDIT_ITEM),
  formReturnRoute:
    (readSessionValue(SESSION_KEY_FORM_RETURN) as RouteId | null) ||
    "trousseau-categorie",
  flashToast: null,
};

function setActiveTrousseauCategory(categoryId: string) {
  trousseauNavState.activeCategoryId = categoryId;
  writeSessionValue(SESSION_KEY_ACTIVE_CAT, categoryId);
}

function setActiveTrousseauItem(itemId: string | null) {
  trousseauNavState.selectedItemId = itemId;
  writeSessionValue(SESSION_KEY_ACTIVE_ITEM, itemId);
}

function openTrousseauItemEditor(params: {
  editingItemId: string | null;
  categoryId?: string;
  returnRoute: RouteId;
  navigate: (to: RouteId) => void;
}) {
  trousseauNavState.editingItemId = params.editingItemId;
  writeSessionValue(SESSION_KEY_EDIT_ITEM, params.editingItemId);
  if (params.categoryId) {
    setActiveTrousseauCategory(params.categoryId);
  }
  trousseauNavState.formReturnRoute = params.returnRoute;
  writeSessionValue(SESSION_KEY_FORM_RETURN, params.returnRoute);
  params.navigate("trousseau-article-edition");
}

function setTrousseauFlashToast(msg: string | null) {
  trousseauNavState.flashToast = msg;
}

function consumeTrousseauFlashToast(): string | null {
  const msg = trousseauNavState.flashToast;
  trousseauNavState.flashToast = null;
  return msg;
}

/* ============================================================
   COMPOSANTS VISUELS PARTAGÉS (BOTANIQUE, VIGNETTES, LITERIE)
   ============================================================ */

/* ============================================================
   DÉCORATIONS FLORALES RAFFINÉES & HARMONISÉES AVEC ACCUEIL
   ============================================================ */

function TrousseauFloralDecor({ dir = "ltr" }: { dir?: "ltr" | "rtl" }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none z-0 absolute -top-3 -bottom-3.5 -inset-x-4 overflow-hidden"
    >
      {/* Bouquet botanique haut-droite (petites roses rose poudré, ivoire & feuilles fines vert sauge) */}
      <img
        src={trousseauFloralTopRight}
        alt=""
        referrerPolicy="no-referrer"
        className={`pointer-events-none select-none absolute -top-2 w-40 h-40 object-contain opacity-95 ${
          dir === "rtl" ? "left-0 -translate-x-2 -scale-x-100" : "right-0 translate-x-2"
        }`}
      />

      {/* Bouquet botanique bas-gauche */}
      <img
        src={trousseauFloralBottomLeft}
        alt=""
        referrerPolicy="no-referrer"
        className={`pointer-events-none select-none absolute -bottom-2 w-40 h-40 object-contain opacity-90 ${
          dir === "rtl" ? "right-0 translate-x-2 -scale-x-100" : "left-0 -translate-x-2"
        }`}
      />

      {/* Fine courbe dorée champagne harmonisée avec Accueil */}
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
    </div>
  );
}

function TrousseauBotanicalLine({
  variant = "divider",
  className = "",
}: {
  variant?: "divider" | "sprig";
  className?: string;
}) {
  if (variant === "sprig") {
    return (
      <svg
        viewBox="0 0 96 40"
        aria-hidden="true"
        fill="none"
        className={`pointer-events-none select-none ${className}`}
      >
        <path
          d="M6 30 C24 24, 48 16, 86 10"
          stroke="#7A9175"
          strokeWidth="1.05"
          strokeLinecap="round"
        />
        <path
          d="M24 25 C22 17, 27 12, 33 14 C31 20, 27 23, 24 25 Z"
          fill="#DCE4D8"
          stroke="#7A9175"
          strokeWidth="0.9"
        />
        <path
          d="M44 19 C43 11, 49 7, 54 10 C51 15, 47 18, 44 19 Z"
          fill="#F4E2DF"
          stroke="#C99993"
          strokeWidth="0.85"
        />
        <path
          d="M52 17 C59 19, 64 24, 60 28 C54 26, 52 21, 52 17 Z"
          fill="#DCE4D8"
          stroke="#7A9175"
          strokeWidth="0.9"
        />
        <path
          d="M70 13 C71 7, 77 4, 81 7 C78 11, 74 13, 70 13 Z"
          fill="#EDE2D2"
          stroke="#C9A35A"
          strokeWidth="0.85"
        />
        <circle cx="88" cy="10" r="2.2" fill="#C9A35A" opacity="0.75" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 180 22"
      aria-hidden="true"
      fill="none"
      className={`w-36 h-4 mx-auto pointer-events-none select-none ${className}`}
    >
      <path
        d="M12 11 H66 M114 11 H168"
        stroke="#DFCEBA"
        strokeWidth="0.9"
        strokeLinecap="round"
      />
      <path
        d="M72 11 C78 6, 84 6, 90 11 C84 16, 78 16, 72 11 Z"
        fill="#E5ECE2"
        stroke="#7A9175"
        strokeWidth="0.95"
      />
      <path
        d="M108 11 C102 6, 96 6, 90 11 C96 16, 102 16, 108 11 Z"
        fill="#E5ECE2"
        stroke="#7A9175"
        strokeWidth="0.95"
      />
      <circle cx="90" cy="11" r="2.4" fill="#C9A35A" />
    </svg>
  );
}

function TapeMeasureGoldSVG() {
  return (
    <svg viewBox="0 0 40 40" className="w-7 h-7" aria-hidden="true">
      <defs>
        <linearGradient id="tapeBody" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F7E5B7" />
          <stop offset="100%" stopColor="#D3A95A" />
        </linearGradient>
      </defs>
      <path
        d="M9 28 L29 28 C33 28 35 26 35 23 L35 16"
        fill="none"
        stroke="#C59849"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <ellipse cx="17" cy="22" rx="10" ry="7" fill="#C29444" />
      <rect x="7" y="15" width="20" height="7" fill="url(#tapeBody)" />
      <ellipse
        cx="17"
        cy="15"
        rx="10"
        ry="6.5"
        fill="#FDF1D2"
        stroke="#B5873B"
        strokeWidth="1.2"
      />
      <ellipse
        cx="17"
        cy="15"
        rx="4.2"
        ry="2.6"
        fill="#FAF2E4"
        stroke="#B5873B"
        strokeWidth="1"
      />
      <path
        d="M11 26 L11 28 M15 26 L15 28 M19 26 L19 28 M23 26 L23 28 M27 26 L27 28"
        stroke="#7A5A22"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BeddingItemEmblem({ name }: { name: string }) {
  const lower = name.toLowerCase();
  const isPillow = lower.includes("oreiller") || lower.includes("coussin");
  const isBlanket =
    lower.includes("couette") ||
    lower.includes("couverture") ||
    lower.includes("jeté");

  return (
    <div className="w-12 h-12 rounded-xl bg-[#FAF1EB] border border-[#EAD8D0] flex items-center justify-center text-[#5A6756] shrink-0">
      {isPillow ? (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" aria-hidden="true">
          <path
            d="M4.5 8.5C4.5 7 6 6 12 6C18 6 19.5 7 19.5 8.5L18.5 15.5C18.5 17 17 18 12 18C7 18 5.5 17 5.5 15.5L4.5 8.5Z"
            fill="#E2E9DD"
            stroke="#3D563B"
            strokeWidth="1.5"
          />
          <path
            d="M7.5 10.5C9.5 11.5 14.5 11.5 16.5 10.5"
            stroke="#7A9175"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      ) : isBlanket ? (
        <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" aria-hidden="true">
          <rect
            x="4"
            y="6"
            width="16"
            height="12"
            rx="3"
            fill="#F6DFDA"
            stroke="#8B645C"
            strokeWidth="1.4"
          />
          <path d="M4 11H20" stroke="#C9A35A" strokeWidth="1.2" />
          <path
            d="M7 14.5H17"
            stroke="#A67E76"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </svg>
      ) : (
        <BedDouble className="w-5 h-5 text-[var(--farhati-forest)]" />
      )}
    </div>
  );
}

function CategoryThumbnail({
  category,
  label,
  className = "w-full h-[104px]",
}: {
  category: TrousseauCategoryDef;
  label: string;
  className?: string;
}) {
  const src = CATEGORY_IMAGE_MAP[category.imageKey];
  if (!src) {
    return (
      <div
        className={`bg-gradient-to-br from-[#FBF4EE] via-[#F4EAE2] to-[#E8DDD0] flex items-center justify-center ${className}`}
      >
        <div className="w-10 h-10 rounded-2xl bg-[#FFFDF9]/90 border border-[var(--farhati-champagne)]/40 flex items-center justify-center text-[var(--farhati-forest)]">
          <ShoppingBag className="w-5 h-5" />
        </div>
      </div>
    );
  }
  return (
    <div className={`overflow-hidden bg-[#F7EFE8] ${className}`}>
      <img
        src={src}
        alt={label}
        loading="lazy"
        className="w-full h-full object-cover"
      />
    </div>
  );
}

function TrousseauScreenHeader({
  title,
  onBack,
  backLabel,
  rightAction,
  dir,
}: {
  title: string;
  onBack: () => void;
  backLabel: string;
  rightAction?: React.ReactNode;
  dir: "ltr" | "rtl";
}) {
  const BackArrow = dir === "rtl" ? ArrowRight : ArrowLeft;
  return (
    <header className="relative z-10 flex items-center justify-between gap-2 pt-0.5 pb-1">
      <button
        type="button"
        onClick={onBack}
        aria-label={backLabel}
        className="w-9 h-9 rounded-full bg-[var(--farhati-cream)]/85 border border-[var(--farhati-blush-border)] flex items-center justify-center text-[var(--farhati-forest)] shrink-0 shadow-2xs hover:bg-[var(--farhati-cream)] hover:border-[var(--farhati-champagne)] transition-colors cursor-pointer"
      >
        <BackArrow className="w-4 h-4" />
      </button>

      <h1 className="font-display text-[20px] font-semibold text-[var(--farhati-ink)] truncate text-center flex-1">
        {title}
      </h1>

      <div className="min-w-9 flex items-center justify-end shrink-0">
        {rightAction}
      </div>
    </header>
  );
}

/* ============================================================
   ÉCRAN 1 : ACCUEIL MON TROUSSEAU (#/trousseau)
   Harmonisé avec Accueil (fond blush, cartes blush, fleurs fines)
   ============================================================ */
export function TrousseauDashboardScreen({
  navigate,
  goBack,
}: RouteScreenProps) {
  const { data } = useFarhatiStore();
  const lang = data.profil.language || "fr";
  const copy = getTrousseauCopy(lang);
  const ForwardArrow = copy.dir === "rtl" ? ArrowLeft : ArrowRight;

  const metrics = useMemo(() => {
    let totalPieces = 0;
    let boughtPieces = 0;
    let toBuyPieces = 0;
    let reservedPieces = 0;

    for (const item of data.trousseau) {
      const b = computeItemBreakdown(item);
      totalPieces += b.totalQty;
      boughtPieces += b.acheteQty;
      toBuyPieces += b.aAcheterQty;
      reservedPieces += b.reserveQty;
    }

    const progressionPercent =
      totalPieces > 0 ? Math.round((boughtPieces / totalPieces) * 100) : 0;

    return {
      totalItems: data.trousseau.length,
      totalPieces,
      boughtPieces,
      toBuyPieces,
      reservedPieces,
      progressionPercent,
    };
  }, [data.trousseau]);
  const hasAnyColorInfo = useMemo(
    () => analyzeTrousseauColors(data.trousseau).length > 0,
    [data.trousseau]
  );

  return (
    <div
      dir={copy.dir}
      className="relative grow shrink-0 min-h-full flex flex-col justify-between gap-3.5 pb-1"
    >
      <TrousseauFloralDecor dir={copy.dir} />

      <TrousseauScreenHeader
        title={copy.dashboard.screenTitle}
        onBack={goBack}
        backLabel={copy.detail.backBtn}
        dir={copy.dir}
      />

      <section className="relative z-10 flex-1 flex flex-col justify-center">
        <div className="trousseau-hero-card overflow-hidden w-full">
          {/* Illustration principale du trousseau de la mariée algérienne */}
          <div className="relative h-[206px] w-full overflow-hidden bg-[#F7ECEA]">
            <img
              src={heroTrousseauImg}
              alt={copy.dashboard.heroBadge}
              className="w-full h-full object-cover object-center"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "linear-gradient(180deg, rgba(43,53,44,0.10) 0%, rgba(255,249,249,0.04) 48%, rgba(255,249,249,0.98) 100%)",
              }}
            />
            <div className="absolute top-3 start-3 inline-flex items-center gap-1.5 rounded-full bg-[#FFF9F9]/92 backdrop-blur-sm border border-[var(--farhati-blush-border)] px-3 py-1 shadow-2xs">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--farhati-sage)]" />
              <span className="text-[10.5px] font-semibold tracking-wide text-[var(--farhati-forest)]">
                {copy.dashboard.heroBadge}
              </span>
            </div>
            <div className="absolute top-3 end-3 px-2.5 py-1 rounded-full bg-[var(--farhati-forest)]/92 text-white text-[11px] font-semibold tabular-nums shadow-xs">
              {metrics.progressionPercent}%
            </div>
          </div>

          {/* Message d'accueil + résumé compact + CTA unique */}
          <div className="relative z-10 -mt-3 px-4 pb-5 text-center space-y-3.5">
            <div>
              <TrousseauBotanicalLine variant="divider" className="mb-1.5" />
              <h2 className="font-display italic text-[20px] leading-[1.25] font-semibold text-[var(--farhati-ink)]">
                {copy.phrases.welcome}
              </h2>
              <p className="mt-1 text-[12.5px] text-[var(--farhati-ink-muted)] leading-relaxed px-1 flex items-center justify-center gap-1">
                <span>{copy.phrases.intro}</span>
              </p>
            </div>

            {metrics.totalPieces > 0 && metrics.progressionPercent === 100 && (
              <div className="rounded-2xl bg-[#EAF2E6] border border-[#C3D7BC] px-3.5 py-2 text-[11.5px] font-semibold text-[#2B462B] inline-flex items-center justify-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
                <span>{copy.phrases.trousseauCompleted}</span>
              </div>
            )}

            {/* Résumé compact de la progression harmonisé avec Accueil */}
            <div className="rounded-2xl bg-[#FFFDFD]/85 border border-[var(--farhati-blush-border)] px-3.5 py-3 text-start space-y-2">
              <div className="flex items-center justify-between gap-2 text-[11.5px]">
                <span className="font-semibold text-[var(--farhati-forest)]">
                  {copy.dashboard.progress}
                </span>
                <span className="font-bold text-[var(--farhati-ink)] tabular-nums shrink-0">
                  {copy.dashboard.piecesRatio(
                    metrics.boughtPieces,
                    metrics.totalPieces
                  )}
                </span>
              </div>

              <div className="h-2 rounded-full bg-[#F2D7D0] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(100, Math.max(0, metrics.progressionPercent))}%`,
                    background:
                      "linear-gradient(90deg, #E4B488 0%, var(--farhati-forest) 100%)",
                  }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10.5px] tabular-nums">
                <div className="flex flex-wrap items-center gap-1">
                  <span className="px-2 py-0.5 rounded-full bg-[#E6EFE2] text-[#2F4B2F] font-semibold">
                    {copy.statuses.achete} · {metrics.boughtPieces}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-[#FBEAE2] text-[#9A4E32] font-semibold">
                    {copy.statuses.a_acheter} · {metrics.toBuyPieces}
                  </span>
                  {metrics.reservedPieces > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-[#EFE7F5] text-[#5B4178] font-semibold">
                      {copy.statuses.reserve} · {metrics.reservedPieces}
                    </span>
                  )}
                </div>
                <span className="text-[var(--farhati-ink-muted)] font-medium">
                  {copy.categoriesView.itemsCount(metrics.totalItems)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => navigate("trousseau-harmonie-couleurs")}
              className="w-full rounded-2xl border border-[var(--farhati-blush-border)] bg-gradient-to-r from-[#FFFDFB] via-[#F9ECE9] to-[#F3EAE1] px-4 py-3 text-start shadow-sm transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--farhati-champagne)]"
            >
              <span className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/85 text-[var(--farhati-forest)] shadow-sm">
                  <Palette className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[15px] font-semibold text-[var(--farhati-forest)]">Harmonie des couleurs</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-[var(--farhati-ink-muted)]">
                    {hasAnyColorInfo
                      ? "Explorez votre palette et des associations avec vos articles."
                      : "Renseignez les couleurs de vos articles pour découvrir votre palette."}
                  </span>
                </span>
                <ForwardArrow className="h-4 w-4 shrink-0 text-[var(--farhati-champagne)]" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate("trousseau-looks")}
              className="w-full rounded-2xl border border-[var(--farhati-blush-border)] bg-gradient-to-r from-[#FFF9F8] to-[#F8E9E7] px-4 py-3 text-start shadow-sm transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--farhati-champagne)]"
            >
              <span className="flex items-center gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white/85 text-[var(--farhati-forest)] shadow-sm">
                  <Shirt className="h-5 w-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-[15px] font-semibold text-[var(--farhati-forest)]">Mix &amp; Match · Mes Looks</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-[var(--farhati-ink-muted)]">Composez et gardez vos associations préférées à partir de votre trousseau.</span>
                </span>
                <ForwardArrow className="h-4 w-4 shrink-0 text-[var(--farhati-champagne)]" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate("trousseau-categories")}
              className="farhati-btn-primary w-full min-h-[46px] px-6 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{copy.dashboard.seeCategoriesBtn}</span>
              <ForwardArrow className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

export function TrousseauCategoriesScreen({ navigate }: RouteScreenProps) {
  const { data } = useFarhatiStore();
  const lang = data.profil.language || "fr";
  const copy = getTrousseauCopy(lang);
  const ForwardArrow = copy.dir === "rtl" ? ArrowLeft : ArrowRight;

  const [categorySearch, setCategorySearch] = useState("");
  const [catFilter, setCatFilter] = useState<"all" | "in_progress" | "done">("all");

  const categoryCards = useMemo(() => {
    const q = categorySearch.trim().toLowerCase();
    return data.trousseauCategories
      .map((cat) => {
        const itemsInCat = data.trousseau.filter(
          (i) => (i.categoryId || "vetements_robes") === cat.id
        );
        let totalPieces = 0;
        let boughtPieces = 0;
        for (const it of itemsInCat) {
          const b = computeItemBreakdown(it);
          totalPieces += b.totalQty;
          boughtPieces += b.acheteQty;
        }
        const catPct =
          totalPieces > 0 ? Math.round((boughtPieces / totalPieces) * 100) : 0;
        const isDone = totalPieces > 0 && boughtPieces === totalPieces;
        const label = getLocalizedCategoryLabel(cat, lang);
        const subtitle = copy.categorySubtitles[cat.id];

        return {
          cat,
          label,
          subtitle,
          itemCount: itemsInCat.length,
          totalPieces,
          boughtPieces,
          catPct,
          isDone,
        };
      })
      .filter((entry) => {
        if (q) {
          const match =
            entry.label.toLowerCase().includes(q) ||
            entry.cat.label.toLowerCase().includes(q) ||
            (entry.subtitle || "").toLowerCase().includes(q);
          if (!match) return false;
        }
        if (catFilter === "done") return entry.isDone;
        if (catFilter === "in_progress") return !entry.isDone;
        return true;
      });
  }, [data.trousseauCategories, data.trousseau, lang, copy, categorySearch, catFilter]);

  const handleOpenCategory = (categoryId: string) => {
    setActiveTrousseauCategory(categoryId);
    navigate("trousseau-categorie");
  };

  return (
    <div
      dir={copy.dir}
      className="relative grow shrink-0 min-h-full flex flex-col gap-3.5 pb-2"
    >
      <TrousseauFloralDecor dir={copy.dir} />

      <TrousseauScreenHeader
        title={copy.categoriesView.title}
        onBack={() => navigate("trousseau")}
        backLabel={copy.categoriesView.backToDashboard}
        dir={copy.dir}
      />

      <div className="relative z-10 space-y-3.5">
        <p className="text-[12px] text-[var(--farhati-ink-muted)] leading-snug">
          {copy.phrases.categoriesSubtitle}
        </p>

        {/* Actions principales : grille 2 colonnes équilibrée sans troncature */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() =>
              openTrousseauItemEditor({
                editingItemId: null,
                categoryId:
                  data.trousseauCategories[0]?.id || "vetements_robes",
                returnRoute: "trousseau-categories",
                navigate,
              })
            }
            className="farhati-btn-primary min-h-[42px] px-3 text-[11.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{copy.dashboard.addArticleAction}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate("trousseau-gerer-categories")}
            className="farhati-btn-secondary min-h-[42px] px-3 text-[11.5px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{copy.manageCategories.title}</span>
          </button>
        </div>

        {/* Recherche & filtres */}
        <div className="space-y-2">
          <div className="relative">
            <Search className="w-4 h-4 text-[var(--farhati-sage)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="search"
              value={categorySearch}
              onChange={(e) => setCategorySearch(e.target.value)}
              placeholder={copy.categoriesView.searchPlaceholder}
              className="w-full min-h-[40px] ps-10 pe-4 rounded-full bg-[var(--farhati-blush-card)] border border-[var(--farhati-blush-border)] text-xs text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] shadow-2xs focus:outline-none focus:border-[var(--farhati-forest)]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {(
              [
                { key: "all", label: copy.dashboard.filterAllCats },
                { key: "in_progress", label: copy.dashboard.filterInProgress },
                { key: "done", label: copy.dashboard.filterCompleted },
              ] as const
            ).map((pill) => (
              <button
                key={pill.key}
                type="button"
                onClick={() => setCatFilter(pill.key)}
                className={`min-h-[32px] px-3.5 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  catFilter === pill.key
                    ? "bg-[var(--farhati-forest)] text-white shadow-2xs"
                    : "bg-[var(--farhati-blush-card)] border border-[var(--farhati-blush-border)] text-[var(--farhati-ink-muted)] hover:border-[var(--farhati-champagne)]"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* Grille 2 colonnes de cartes illustrées */}
        {categoryCards.length === 0 ? (
          <div className="trousseau-category-tile p-5 text-center text-xs text-[var(--farhati-ink-muted)]">
            {copy.dashboard.noCategoryMatches}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 w-full">
            {categoryCards.map((entry) => (
              <button
                key={entry.cat.id}
                type="button"
                onClick={() => handleOpenCategory(entry.cat.id)}
                className="trousseau-category-tile min-w-0 w-full overflow-hidden flex flex-col text-start cursor-pointer"
              >
                <div className="relative w-full h-[104px] overflow-hidden bg-[#F7ECEA]">
                  <CategoryThumbnail
                    category={entry.cat}
                    label={entry.label}
                    className="w-full h-full"
                  />
                  <span className="absolute top-2 start-2 px-2 py-0.5 rounded-full bg-[#FFF9F9]/92 backdrop-blur-xs border border-[var(--farhati-blush-border)] text-[10px] font-semibold text-[var(--farhati-ink)] tabular-nums shadow-2xs">
                    {copy.categoriesView.itemsCount(entry.itemCount)}
                  </span>
                  {entry.isDone && (
                    <span className="absolute top-2 end-2 w-5 h-5 rounded-full bg-[var(--farhati-forest)] text-white flex items-center justify-center shadow-2xs">
                      <Check className="w-3 h-3" strokeWidth={2.5} />
                    </span>
                  )}
                </div>

                <div className="p-2.5 w-full flex-1 flex flex-col justify-between gap-2">
                  <div>
                    <h2 className="text-[12.5px] font-semibold text-[var(--farhati-ink)] leading-snug line-clamp-2">
                      {entry.label}
                    </h2>
                    {entry.subtitle && (
                      <p className="text-[10px] text-[var(--farhati-ink-muted)] mt-0.5 line-clamp-1">
                        {entry.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="w-full space-y-1">
                    <div className="h-1.5 rounded-full bg-[#F2D7D0] overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${entry.catPct}%`,
                          background:
                            "linear-gradient(90deg, #E4B488 0%, var(--farhati-forest) 100%)",
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[10px] text-[var(--farhati-ink-muted)] tabular-nums">
                      <span className="truncate">
                        {copy.categoriesView.piecesCount(
                          entry.boughtPieces,
                          entry.totalPieces
                        )}
                      </span>
                      <ForwardArrow className="w-3 h-3 text-[var(--farhati-forest)] shrink-0" />
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
   ÉCRAN 3 : DÉTAIL D'UNE CATÉGORIE (#/trousseau-categorie & #/literie)
   Nom & image de la catégorie, articles de cette catégorie,
   quantités, couleurs/tailles, statuts, Modifier/Supprimer, Ajouter un article
   ============================================================ */
export function TrousseauCategoryDetailScreen({
  navigate,
  goBack,
}: RouteScreenProps) {
  const { currentRoute } = useNavigation();
  const {
    data,
    toggleTrousseauPurchased,
    deleteTrousseauItem,
    updateBeddingMeasures,
  } = useFarhatiStore();

  const lang = data.profil.language || "fr";
  const copy = getTrousseauCopy(lang);

  const isLiterieRoute = currentRoute.id === "literie";
  const targetCategoryId = isLiterieRoute
    ? "ma_literie"
    : trousseauNavState.activeCategoryId;

  const activeCategory = useMemo(
    () =>
      data.trousseauCategories.find((c) => c.id === targetCategoryId) ||
      data.trousseauCategories[0],
    [data.trousseauCategories, targetCategoryId]
  );

  const [statusFilter, setStatusFilter] = useState<
    "all" | TrousseauItemStatus
  >("all");
  const [toastMsg, setToastMsg] = useState<string | null>(() =>
    consumeTrousseauFlashToast()
  );

  const [measuresModalOpen, setMeasuresModalOpen] = useState(false);
  const [bedSizeInput, setBedSizeInput] = useState(data.beddingMeasures.bedSize);
  const [mattressSizeInput, setMattressSizeInput] = useState(
    data.beddingMeasures.mattressSize
  );

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  useEffect(() => {
    if (toastMsg) {
      const timer = window.setTimeout(() => setToastMsg(null), 3200);
      return () => window.clearTimeout(timer);
    }
  }, [toastMsg]);

  const allInCategory = useMemo(() => {
    if (!activeCategory) return [];
    return data.trousseau.filter(
      (i) => (i.categoryId || "vetements_robes") === activeCategory.id
    );
  }, [data.trousseau, activeCategory]);

  const filteredItems = useMemo(() => {
    return allInCategory.filter((item) => {
      if (statusFilter === "all") return true;
      const b = computeItemBreakdown(item);
      if (statusFilter === "achete") return b.acheteQty > 0;
      if (statusFilter === "reserve") return b.reserveQty > 0;
      return b.aAcheterQty > 0;
    });
  }, [allInCategory, statusFilter]);

  const stats = useMemo(() => {
    let totalPieces = 0;
    let achetePieces = 0;
    let aAcheterPieces = 0;
    let reservePieces = 0;
    for (const it of allInCategory) {
      const b = computeItemBreakdown(it);
      totalPieces += b.totalQty;
      achetePieces += b.acheteQty;
      aAcheterPieces += b.aAcheterQty;
      reservePieces += b.reserveQty;
    }
    return {
      totalPieces,
      achetePieces,
      aAcheterPieces,
      reservePieces,
      isCompleted: totalPieces > 0 && achetePieces === totalPieces,
    };
  }, [allInCategory]);

  if (!activeCategory) {
    return null;
  }

  const catLabel = getLocalizedCategoryLabel(activeCategory, lang);

  return (
    <div
      dir={copy.dir}
      className="relative grow shrink-0 min-h-full flex flex-col gap-3.5 pb-2"
    >
      <TrousseauFloralDecor dir={copy.dir} />

      <TrousseauScreenHeader
        title={catLabel}
        onBack={() =>
          isLiterieRoute ? goBack() : navigate("trousseau-categories")
        }
        backLabel={copy.categoryItems.backToCategories}
        dir={copy.dir}
        rightAction={
          <button
            type="button"
            onClick={() =>
              openTrousseauItemEditor({
                editingItemId: null,
                categoryId: activeCategory.id,
                returnRoute: isLiterieRoute ? "literie" : "trousseau-categorie",
                navigate,
              })
            }
            className="min-h-[34px] px-3 rounded-full bg-[var(--farhati-forest)] text-white text-[11px] font-semibold inline-flex items-center gap-1 shadow-2xs cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{copy.categoryItems.addBtn}</span>
          </button>
        }
      />

      <div className="relative z-10 space-y-3.5">
        {toastMsg && (
          <div
            role="status"
            className="rounded-2xl bg-[#EAF2E6] border border-[#C3D7BC] px-3.5 py-2.5 text-xs font-semibold text-[#2B462B] flex items-center gap-2 shadow-xs"
          >
            <Heart className="w-3.5 h-3.5 shrink-0 fill-current" />
            <span>{toastMsg}</span>
          </div>
        )}

        {/* En-tête illustré de la catégorie */}
        <div className="trousseau-hero-card overflow-hidden">
          <div className="relative h-[126px] w-full overflow-hidden bg-[#F5ECE4]">
            <CategoryThumbnail
              category={activeCategory}
              label={catLabel}
              className="w-full h-full"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "linear-gradient(180deg, rgba(43,53,44,0.08) 0%, rgba(255,249,249,0.95) 100%)",
              }}
            />
            <div className="absolute bottom-2.5 inset-x-3.5 flex items-end justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-display text-[20px] font-semibold text-[var(--farhati-ink)] leading-tight truncate">
                  {catLabel}
                </h2>
                {copy.categorySubtitles[activeCategory.id] && (
                  <p className="text-[11px] text-[var(--farhati-ink-muted)] truncate">
                    {copy.categorySubtitles[activeCategory.id]}
                  </p>
                )}
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#FFF9F9]/95 border border-[var(--farhati-blush-border)] text-[10.5px] font-semibold text-[var(--farhati-forest)] tabular-nums shrink-0">
                {copy.categoriesView.itemsCount(allInCategory.length)}
              </span>
            </div>
          </div>

          {activeCategory.isBedding && (
            <div className="px-3.5 py-3 border-t border-[var(--farhati-blush-border)] bg-[var(--farhati-blush-card)] space-y-2.5">
              <p className="font-display italic text-center text-[15px] leading-snug font-semibold text-[var(--farhati-ink)]">
                {copy.categoryItems.beddingPoeticLine1}{" "}
                {copy.categoryItems.beddingPoeticLine2}
              </p>
              <div className="rounded-2xl bg-[#FFFDFD]/85 border border-[var(--farhati-blush-border)] px-3 py-2.5 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-[#FAF0DC] border border-[#E6CFA2] flex items-center justify-center shrink-0">
                    <TapeMeasureGoldSVG />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#222D23]">
                      {copy.categoryItems.beddingMeasuresTitle}
                    </div>
                    <div className="text-[11px] text-[#5B645A] truncate">
                      {copy.categoryItems.beddingBedLabel} :{" "}
                      {data.beddingMeasures.bedSize} ·{" "}
                      {copy.categoryItems.beddingMattressLabel} :{" "}
                      {data.beddingMeasures.mattressSize}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBedSizeInput(data.beddingMeasures.bedSize);
                    setMattressSizeInput(data.beddingMeasures.mattressSize);
                    setMeasuresModalOpen(true);
                  }}
                  aria-label={copy.categoryItems.beddingMeasuresTitle}
                  className="w-8 h-8 rounded-full bg-[#FFFDF9] border border-[#E5D7C6] flex items-center justify-center text-[var(--farhati-forest)] shrink-0 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>

        {stats.isCompleted && (
          <div className="rounded-2xl bg-[#EAF2E6] border border-[#C3D7BC] px-3.5 py-2.5 text-xs font-semibold text-[#2B462B] flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>{copy.phrases.categoryCompleted}</span>
          </div>
        )}

        {/* Filtres par statut */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
          {(
            [
              {
                key: "all",
                label: `${copy.categoryItems.filterAll} (${stats.totalPieces})`,
              },
              {
                key: "a_acheter",
                label: `${copy.statuses.a_acheter} (${stats.aAcheterPieces})`,
              },
              {
                key: "achete",
                label: `${copy.statuses.achete} (${stats.achetePieces})`,
              },
              {
                key: "reserve",
                label: `${copy.statuses.reserve} (${stats.reservePieces})`,
              },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`min-h-[34px] px-3 rounded-full text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                statusFilter === tab.key
                  ? "bg-[var(--farhati-forest)] text-white shadow-2xs"
                  : "bg-[var(--farhati-blush-card)] border border-[var(--farhati-blush-border)] text-[var(--farhati-ink-muted)] hover:border-[var(--farhati-champagne)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Liste des articles */}
        {filteredItems.length === 0 ? (
          <div className="trousseau-category-tile p-6 text-center space-y-3">
            <TrousseauBotanicalLine variant="divider" />
            <p className="text-sm text-[#5B645A]">
              {allInCategory.length === 0
                ? copy.phrases.emptyList
                : copy.categoryItems.noFilterMatches}
            </p>
            <button
              type="button"
              onClick={() =>
                openTrousseauItemEditor({
                  editingItemId: null,
                  categoryId: activeCategory.id,
                  returnRoute: isLiterieRoute
                    ? "literie"
                    : "trousseau-categorie",
                  navigate,
                })
              }
              className="farhati-btn-primary px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{copy.categoryItems.addItemBtn}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredItems.map((item) => {
              const breakdown = computeItemBreakdown(item);
              const isBought = breakdown.purchased;
              const variants = item.variants || [];
              const thumbSrc =
                item.imageUrl ||
                CATEGORY_IMAGE_MAP[activeCategory.imageKey] ||
                imgVetements;

              const openDetail = () => {
                setActiveTrousseauCategory(activeCategory.id);
                setActiveTrousseauItem(item.id);
                navigate("trousseau-article");
              };

              return (
                <article
                  key={item.id}
                  className="trousseau-category-tile p-3 space-y-2.5"
                >
                  <div className="flex items-start gap-3">
                    {activeCategory.isBedding && !item.imageUrl ? (
                      <button
                        type="button"
                        onClick={openDetail}
                        className="cursor-pointer mt-0.5"
                      >
                        <BeddingItemEmblem name={item.name} />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={openDetail}
                        className="w-[66px] h-[78px] rounded-[13px] overflow-hidden bg-[#F7ECE8] border border-[#EEDFD9] shrink-0 cursor-pointer"
                      >
                        <img
                          src={thumbSrc}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    )}

                    <div className="flex-1 min-w-0 space-y-1.5">
                      <div className="flex items-center justify-between gap-1.5">
                        <button
                          type="button"
                          onClick={openDetail}
                          className="text-start min-w-0 flex-1 cursor-pointer"
                        >
                          <h3 className="font-semibold text-[14px] text-[#222D23] truncate">
                            {item.name}
                          </h3>
                        </button>

                        <div className="flex items-center gap-1 shrink-0">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap ${STATUS_PILL_CLASSES[breakdown.status]}`}
                          >
                            {copy.statuses[breakdown.status]}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              toggleTrousseauPurchased(item.id);
                              if (!isBought) {
                                showToast(copy.phrases.itemPurchased);
                              }
                            }}
                            aria-label={copy.statuses.achete}
                            className="w-7 h-7 flex items-center justify-center cursor-pointer"
                          >
                            <span
                              className={`w-[20px] h-[20px] rounded-[6px] border flex items-center justify-center transition-colors ${
                                isBought
                                  ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)] text-white"
                                  : "bg-[#FAF4EE] border-[#C8BCB3]"
                              }`}
                            >
                              {isBought && (
                                <Check className="w-3.5 h-3.5" strokeWidth={2.6} />
                              )}
                            </span>
                          </button>
                        </div>
                      </div>

                      <div className="text-[11px] text-[#5B645A] tabular-nums flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                        <span>
                          {copy.categoryItems.qtyLabel} :{" "}
                          <strong className="text-[#222D23]">
                            {breakdown.totalQty}
                          </strong>
                        </span>
                        <span className="text-[#2F4B2F]">
                          {copy.statuses.achete} : {breakdown.acheteQty}
                        </span>
                        {breakdown.aAcheterQty > 0 && (
                          <span className="text-[#9A4E32]">
                            {copy.statuses.a_acheter} : {breakdown.aAcheterQty}
                          </span>
                        )}
                        {breakdown.reserveQty > 0 && (
                          <span className="text-[#5B4178]">
                            {copy.statuses.reserve} : {breakdown.reserveQty}
                          </span>
                        )}
                      </div>

                      {variants.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {variants.map((v) => (
                            <button
                              key={v.id}
                              type="button"
                              onClick={openDetail}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium cursor-pointer ${STATUS_PILL_CLASSES[v.status]}`}
                            >
                              {v.color && (
                                <span
                                  className="w-2.5 h-2.5 rounded-full border border-black/15 shrink-0"
                                  style={{
                                    backgroundColor: v.colorHex || "#E8B4B8",
                                  }}
                                />
                              )}
                              <span>
                                {[v.color, v.size].filter(Boolean).join(" · ") ||
                                  copy.statuses[v.status]}
                              </span>
                              <span className="font-bold tabular-nums">
                                ×{v.quantity}
                              </span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        (item.color || item.size) && (
                          <div className="flex flex-wrap items-center gap-2 text-[11px] text-[#5B645A]">
                            {item.color && (
                              <span className="inline-flex items-center gap-1">
                                <span
                                  className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                                  style={{
                                    backgroundColor: item.colorHex || "#E8B4B8",
                                  }}
                                />
                                <span>{item.color}</span>
                              </span>
                            )}
                            {item.size && (
                              <span className="px-2 py-0.5 rounded-full bg-[#FAF4EE] border border-[#E6D6CD] text-[10px] font-semibold">
                                {item.size}
                              </span>
                            )}
                          </div>
                        )
                      )}

                      {item.notes && (
                        <p className="text-[10.5px] text-[#6D766B] line-clamp-1">
                          {copy.categoryItems.remarkPrefix} : {item.notes}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions directes : Modifier et Supprimer */}
                  <div className="pt-2 border-t border-[#F2E8DF] flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={openDetail}
                      className="me-auto text-[11px] font-semibold text-[#334A34] hover:underline cursor-pointer"
                    >
                      {copy.detail.title}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        openTrousseauItemEditor({
                          editingItemId: item.id,
                          categoryId: activeCategory.id,
                          returnRoute: isLiterieRoute
                            ? "literie"
                            : "trousseau-categorie",
                          navigate,
                        })
                      }
                      className="min-h-[32px] px-3 rounded-full bg-[#FAF4EC] border border-[#E5D7C6] text-[11px] font-semibold text-[#2B352C] inline-flex items-center gap-1 hover:border-[#C9A35A] cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>{copy.detail.editBtn}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteTrousseauItem(item.id)}
                      className="min-h-[32px] px-3 rounded-full bg-[#FCEEEF] border border-[#E7BCC2] text-[11px] font-semibold text-[#9B3B46] inline-flex items-center gap-1 hover:bg-[#F9E1E3] cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>{copy.detail.deleteBtn}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <button
          type="button"
          onClick={() =>
            openTrousseauItemEditor({
              editingItemId: null,
              categoryId: activeCategory.id,
              returnRoute: isLiterieRoute ? "literie" : "trousseau-categorie",
              navigate,
            })
          }
          className="farhati-btn-primary w-full min-h-[46px] px-6 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{copy.categoryItems.addItemBtn}</span>
        </button>
      </div>

      <Modal
        open={measuresModalOpen}
        onClose={() => setMeasuresModalOpen(false)}
        title={copy.categoryItems.beddingModalTitle}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateBeddingMeasures({
              bedSize: bedSizeInput.trim() || "200 × 160 cm",
              mattressSize: mattressSizeInput.trim() || "200 × 160 cm",
            });
            setMeasuresModalOpen(false);
          }}
          className="space-y-4"
        >
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              {copy.categoryItems.beddingBedInput}
            </label>
            <input
              type="text"
              value={bedSizeInput}
              onChange={(e) => setBedSizeInput(e.target.value)}
              placeholder="200 × 160 cm"
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              {copy.categoryItems.beddingMattressInput}
            </label>
            <input
              type="text"
              value={mattressSizeInput}
              onChange={(e) => setMattressSizeInput(e.target.value)}
              placeholder="200 × 160 cm"
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setMeasuresModalOpen(false)}
              className="min-h-[42px] px-4 rounded-full border border-[#DFD4C3] text-xs font-semibold text-[#5A6559] cursor-pointer"
            >
              {copy.form.cancelBtn}
            </button>
            <button
              type="submit"
              className="farhati-btn-primary min-h-[42px] px-5 text-xs font-semibold cursor-pointer"
            >
              {copy.form.saveBtn}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

/* ============================================================
   ÉCRAN COMPLÉMENTAIRE : DÉTAIL D'UN ARTICLE (#/trousseau-article)
   ============================================================ */
export function TrousseauItemDetailScreen({ navigate }: RouteScreenProps) {
  const {
    data,
    updateTrousseauItem,
    updateTrousseauVariantStatus,
    deleteTrousseauItem,
  } = useFarhatiStore();

  const lang = data.profil.language || "fr";
  const copy = getTrousseauCopy(lang);
  const BackArrow = copy.dir === "rtl" ? ArrowRight : ArrowLeft;

  const selectedItem = useMemo(
    () =>
      data.trousseau.find((i) => i.id === trousseauNavState.selectedItemId) ||
      null,
    [data.trousseau]
  );

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  if (!selectedItem) {
    return (
      <div
        dir={copy.dir}
        className="relative grow shrink-0 min-h-full flex flex-col gap-3.5 pb-2"
      >
        <TrousseauFloralDecor dir={copy.dir} />
        <TrousseauScreenHeader
          title={copy.detail.title}
          onBack={() => navigate("trousseau-categorie")}
          backLabel={copy.detail.backToList}
          dir={copy.dir}
        />
        <div className="relative z-10 trousseau-category-tile p-6 text-center space-y-3">
          <p className="text-sm text-[var(--farhati-ink-muted)]">{copy.phrases.emptyList}</p>
          <button
            type="button"
            onClick={() => navigate("trousseau-categorie")}
            className="farhati-btn-primary px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <BackArrow className="w-4 h-4" />
            <span>{copy.detail.backBtn}</span>
          </button>
        </div>
      </div>
    );
  }

  const breakdown = computeItemBreakdown(selectedItem);
  const variants = selectedItem.variants || [];
  const catObj = data.trousseauCategories.find(
    (c) => c.id === (selectedItem.categoryId || "vetements_robes")
  );
  const detailImg =
    selectedItem.imageUrl ||
    (catObj ? CATEGORY_IMAGE_MAP[catObj.imageKey] : undefined) ||
    imgVetements;

  return (
    <div
      dir={copy.dir}
      className="relative grow shrink-0 min-h-full flex flex-col gap-3.5 pb-2"
    >
      <TrousseauFloralDecor dir={copy.dir} />

      <TrousseauScreenHeader
        title={copy.detail.title}
        onBack={() => {
          if (catObj) setActiveTrousseauCategory(catObj.id);
          navigate("trousseau-categorie");
        }}
        backLabel={copy.detail.backToList}
        dir={copy.dir}
        rightAction={
          <button
            type="button"
            onClick={() =>
              openTrousseauItemEditor({
                editingItemId: selectedItem.id,
                categoryId: selectedItem.categoryId || catObj?.id,
                returnRoute: "trousseau-article",
                navigate,
              })
            }
            aria-label={copy.detail.editBtn}
            className="w-9 h-9 rounded-full bg-[var(--farhati-cream)]/85 border border-[var(--farhati-blush-border)] flex items-center justify-center text-[var(--farhati-forest)] cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>
        }
      />

      <div className="relative z-10 space-y-3.5">
        {toastMsg && (
          <div
            role="status"
            className="rounded-2xl bg-[#EAF2E6] border border-[#C3D7BC] px-3.5 py-2.5 text-xs font-semibold text-[#2B462B] flex items-center gap-2 shadow-xs"
          >
            <Heart className="w-3.5 h-3.5 shrink-0 fill-current" />
            <span>{toastMsg}</span>
          </div>
        )}

        <div className="trousseau-hero-card overflow-hidden">
          <div className="p-2.5 pb-0">
            <div className="relative w-full h-48 rounded-[18px] bg-[#F7ECE8] overflow-hidden border border-[#EFE2DC]">
              <img
                src={detailImg}
                alt={selectedItem.name}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="p-4 space-y-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[11px] font-medium text-[var(--farhati-sage)]">
                  {catObj ? getLocalizedCategoryLabel(catObj, lang) : ""}
                </span>
                <h2 className="font-display text-[22px] font-bold text-[#222D23] leading-tight">
                  {selectedItem.name}
                </h2>
              </div>

              <span
                className={`px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1 shrink-0 ${STATUS_PILL_CLASSES[breakdown.status]}`}
              >
                {breakdown.status === "achete" && <Check className="w-3.5 h-3.5" />}
                {copy.statuses[breakdown.status]}
              </span>
            </div>

            {/* Quantités par statut */}
            <div className="rounded-[18px] bg-[#FAF4EE] border border-[#E9DAD2] p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold text-[#2B352C]">
                <span className="inline-flex items-center gap-1.5">
                  <PackageCheck className="w-4 h-4 text-[var(--farhati-forest)]" />
                  <span>{copy.detail.totalQtyLabel}</span>
                </span>
                <span className="text-sm font-bold tabular-nums">
                  {breakdown.totalQty}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                <div className="rounded-xl bg-[#EEF5EB] border border-[#C9DEC2] py-1.5 px-1">
                  <div className="text-sm font-bold text-[#2F4B2F] tabular-nums">
                    {breakdown.acheteQty}
                  </div>
                  <div className="text-[10px] font-medium text-[#2F4B2F]">
                    {copy.statuses.achete}
                  </div>
                </div>
                <div className="rounded-xl bg-[#FDF0E9] border border-[#EFC5B3] py-1.5 px-1">
                  <div className="text-sm font-bold text-[#9A4E32] tabular-nums">
                    {breakdown.aAcheterQty}
                  </div>
                  <div className="text-[10px] font-medium text-[#9A4E32]">
                    {copy.statuses.a_acheter}
                  </div>
                </div>
                <div className="rounded-xl bg-[#F3ECF8] border border-[#D8C5EA] py-1.5 px-1">
                  <div className="text-sm font-bold text-[#5B4178] tabular-nums">
                    {breakdown.reserveQty}
                  </div>
                  <div className="text-[10px] font-medium text-[#5B4178]">
                    {copy.statuses.reserve}
                  </div>
                </div>
              </div>
            </div>

            {/* Variantes individuelles avec changement de statut par variante */}
            {variants.length > 0 ? (
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#334A34] flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5" />
                  <span>{copy.detail.variantsTitle}</span>
                </div>
                <div className="space-y-2">
                  {variants.map((variant, idx) => (
                    <div
                      key={variant.id}
                      className="rounded-2xl bg-[#FAF4EE] border border-[#E8D9D0] p-3 space-y-2"
                    >
                      <div className="flex items-center gap-2 min-w-0 flex-wrap text-xs">
                        <span className="font-bold text-[#222D23] tabular-nums">
                          ×{variant.quantity}
                        </span>
                        {variant.color && (
                          <span className="inline-flex items-center gap-1 text-[#2B352C]">
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/15 shrink-0"
                              style={{
                                backgroundColor: variant.colorHex || "#E8B4B8",
                              }}
                            />
                            <span className="font-medium">{variant.color}</span>
                          </span>
                        )}
                        {variant.size && (
                          <span className="px-2 py-0.5 rounded-full bg-[#FFFDF9] border border-[#DFD2C8] text-[10.5px] font-semibold text-[#334A34]">
                            {copy.detail.sizeLabel} : {variant.size}
                          </span>
                        )}
                        {!variant.color && !variant.size && (
                          <span className="text-[#6B7468]">
                            {copy.form.variantRowLabel(idx + 1)}
                          </span>
                        )}
                      </div>

                      <div className="grid grid-cols-3 gap-1.5">
                        {(["a_acheter", "achete", "reserve"] as const).map(
                          (st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => {
                                updateTrousseauVariantStatus(
                                  selectedItem.id,
                                  variant.id,
                                  st
                                );
                                if (st === "achete") {
                                  showToast(copy.phrases.itemPurchased);
                                }
                              }}
                              className={`min-h-[34px] px-2 rounded-full text-[11px] font-semibold transition-all cursor-pointer ${
                                variant.status === st
                                  ? "bg-[var(--farhati-forest)] text-white shadow-xs"
                                  : "bg-[#FFFDF9] border border-[#E6D6CD] text-[#4D584C]"
                              }`}
                            >
                              {copy.statuses[st]}
                            </button>
                          )
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <>
                <div className="rounded-[18px] bg-[#FAF4EE] border border-[#E9DAD2] divide-y divide-[#EFE2DB] text-[13px]">
                  <div className="px-3.5 py-2.5 flex items-center gap-2.5 text-[#2B352C]">
                    <span
                      className="w-4 h-4 rounded-full border border-black/20 shrink-0"
                      style={{
                        backgroundColor: selectedItem.colorHex || "#E8B4B8",
                      }}
                    />
                    <span>
                      {copy.detail.colorLabel} :{" "}
                      <strong>
                        {selectedItem.color || copy.detail.notSpecified}
                      </strong>
                    </span>
                  </div>
                  {selectedItem.size && (
                    <div className="px-3.5 py-2.5 flex items-center gap-2.5 text-[#2B352C]">
                      <Tag className="w-4 h-4 text-[var(--farhati-forest)] shrink-0" />
                      <span>
                        {copy.detail.sizeLabel} :{" "}
                        <strong>{selectedItem.size}</strong>
                      </span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="text-xs font-semibold text-[#5B645A] mb-1.5">
                    {copy.detail.changeStatusTitle}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(["a_acheter", "achete", "reserve"] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          updateTrousseauItem(selectedItem.id, {
                            status: st,
                            purchased: st === "achete",
                            ownedQty: st === "achete" ? breakdown.totalQty : 0,
                          });
                          if (st === "achete") {
                            showToast(copy.phrases.itemPurchased);
                          }
                        }}
                        className={`min-h-[38px] px-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                          breakdown.status === st
                            ? "bg-[var(--farhati-forest)] text-white shadow-xs"
                            : "bg-[#FAF4EE] border border-[#E6D6CD] text-[#4D584C]"
                        }`}
                      >
                        {copy.statuses[st]}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Description & Note */}
            <div className="rounded-[18px] bg-[#FAF4EE] border border-[#E9DAD2] divide-y divide-[#EFE2DB] text-[12.5px]">
              {selectedItem.description && (
                <div className="px-3.5 py-2.5 text-[#2B352C]">
                  <span className="font-semibold">
                    {copy.detail.descriptionLabel} :{" "}
                  </span>
                  <span>{selectedItem.description}</span>
                </div>
              )}
              <div className="px-3.5 py-2.5 flex items-start gap-2 text-[#2B352C]">
                <Tag className="w-4 h-4 text-[var(--farhati-sage)] shrink-0 mt-0.5" />
                <span>
                  {copy.detail.remarkLabel} :{" "}
                  {selectedItem.notes || copy.detail.noRemark}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() =>
                  openTrousseauItemEditor({
                    editingItemId: selectedItem.id,
                    categoryId: selectedItem.categoryId || catObj?.id,
                    returnRoute: "trousseau-article",
                    navigate,
                  })
                }
                className="min-h-[44px] px-4 rounded-full bg-[#FAF4EE] border border-[#E6D6CD] text-[#2B352C] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:border-[var(--farhati-champagne)] cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>{copy.detail.editBtn}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (catObj) setActiveTrousseauCategory(catObj.id);
                  deleteTrousseauItem(selectedItem.id);
                  setActiveTrousseauItem(null);
                  navigate("trousseau-categorie");
                }}
                className="min-h-[44px] px-4 rounded-full bg-[#FCEEEF] border border-[#E7BCC2] text-[#9B3B46] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#F9E1E3] cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{copy.detail.deleteBtn}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   ÉCRAN 4 : AJOUTER / MODIFIER UN ARTICLE (#/trousseau-article-edition)
   Écran indépendant avec gestion intelligente des variantes,
   couleurs, tailles, quantités, description & notes.
   Après enregistrement -> retour automatique au détail de sa catégorie.
   ============================================================ */
export function TrousseauItemFormScreen({ navigate }: RouteScreenProps) {
  const { data, addTrousseauItem, updateTrousseauItem } = useFarhatiStore();
  const lang = data.profil.language || "fr";
  const copy = getTrousseauCopy(lang);

  const editingItem = useMemo(() => {
    if (!trousseauNavState.editingItemId) return null;
    return (
      data.trousseau.find((i) => i.id === trousseauNavState.editingItemId) ||
      null
    );
  }, [data.trousseau]);

  const initialCategoryId = useMemo(() => {
    if (editingItem?.categoryId) return editingItem.categoryId;
    if (
      data.trousseauCategories.some(
        (c) => c.id === trousseauNavState.activeCategoryId
      )
    ) {
      return trousseauNavState.activeCategoryId;
    }
    return data.trousseauCategories[0]?.id || "vetements_robes";
  }, [editingItem, data.trousseauCategories]);

  const [formName, setFormName] = useState(() => editingItem?.name || "");
  const [formCategoryId, setFormCategoryId] = useState(initialCategoryId);
  const [formTotalQty, setFormTotalQty] = useState(() =>
    editingItem ? computeItemBreakdown(editingItem).totalQty : 1
  );
  const [formSimpleColor, setFormSimpleColor] = useState(
    () => editingItem?.color || ""
  );
  const [formSimpleColorHex, setFormSimpleColorHex] = useState(
    () => editingItem?.colorHex || "#E8B4B8"
  );
  const [formSimpleSize, setFormSimpleSize] = useState(
    () => editingItem?.size || ""
  );
  const [formSimpleStatus, setFormSimpleStatus] = useState<TrousseauItemStatus>(
    () => (editingItem ? computeItemBreakdown(editingItem).status : "a_acheter")
  );
  const [formVariants, setFormVariants] = useState<TrousseauVariant[]>(() =>
    editingItem && Array.isArray(editingItem.variants)
      ? editingItem.variants.map((v) => ({ ...v }))
      : []
  );
  const [formDescription, setFormDescription] = useState(
    () => editingItem?.description || ""
  );
  const [formNotes, setFormNotes] = useState(() => editingItem?.notes || "");
  const [formImageUrl, setFormImageUrl] = useState(
    () => editingItem?.imageUrl || ""
  );
  const [formError, setFormError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const allocationCheck = useMemo(
    () => validateVariantAllocation(formTotalQty, formVariants),
    [formTotalQty, formVariants]
  );

  const duplicatesDetected = useMemo(
    () => hasDuplicateVariants(formVariants),
    [formVariants]
  );

  const handleCancel = () => {
    navigate(trousseauNavState.formReturnRoute || "trousseau-categorie");
  };

  const handleAddVariantRow = () => {
    setFormError(null);
    if (formVariants.length === 0) {
      const initialQty = formTotalQty > 1 ? 1 : formTotalQty;
      setFormVariants([
        {
          id: createVariantId(),
          quantity: initialQty,
          color: formSimpleColor.trim() || undefined,
          colorHex: formSimpleColor.trim() ? formSimpleColorHex : undefined,
          size: formSimpleSize.trim() || undefined,
          status: formSimpleStatus,
        },
      ]);
      return;
    }

    const allocated = formVariants.reduce((sum, v) => sum + v.quantity, 0);
    const remaining = Math.max(1, formTotalQty - allocated);
    setFormVariants((prev) => [
      ...prev,
      {
        id: createVariantId(),
        quantity: remaining,
        status: "a_acheter",
      },
    ]);
  };

  const handleUpdateVariantRow = (
    variantId: string,
    patch: Partial<TrousseauVariant>
  ) => {
    setFormError(null);
    setFormVariants((prev) =>
      prev.map((v) => (v.id === variantId ? { ...v, ...patch } : v))
    );
  };

  const handleRemoveVariantRow = (variantId: string) => {
    setFormError(null);
    setFormVariants((prev) => prev.filter((v) => v.id !== variantId));
  };

  const handleMergeDuplicateVariants = () => {
    setFormError(null);
    setFormVariants((prev) => mergeDuplicateVariants(prev));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setFormError(copy.form.imageTooLarge);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setFormImageUrl(reader.result);
        setFormError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveItemForm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      setFormError(copy.form.errNameRequired);
      return;
    }

    const totalQty = Math.max(1, Math.floor(Number(formTotalQty) || 1));

    if (formVariants.length > 0) {
      const check = validateVariantAllocation(totalQty, formVariants);
      if (!check.valid) {
        setFormError(
          check.reason === "exceeded"
            ? copy.form.errExceededAllocation
            : copy.form.errIncompleteAllocation
        );
        return;
      }
    }

    const targetCat =
      data.trousseauCategories.find((c) => c.id === formCategoryId) ||
      data.trousseauCategories[0];
    const legacyCategory: StoreTrousseauCategory =
      targetCat?.legacyCategory || "tenues";

    const cleanVariants: TrousseauVariant[] | undefined =
      formVariants.length > 0
        ? formVariants.map((v) => ({
            ...v,
            quantity: Math.max(1, Math.floor(Number(v.quantity) || 1)),
            color: v.color?.trim() || undefined,
            size: v.size?.trim() || undefined,
            colorHex: v.color?.trim()
              ? resolvePresetColorHex(v.color, v.colorHex || "#E8B4B8")
              : undefined,
          }))
        : undefined;

    const breakdown = computeItemBreakdown({
      quantity: totalQty,
      status: formSimpleStatus,
      purchased: formSimpleStatus === "achete",
      variants: cleanVariants,
    });

    const savedCategoryId = targetCat?.id || formCategoryId;
    const payload = {
      name: formName.trim(),
      category: legacyCategory,
      categoryId: savedCategoryId,
      quantity: breakdown.totalQty,
      recommendedQty: breakdown.totalQty,
      ownedQty: breakdown.acheteQty,
      priceDA: editingItem?.priceDA ?? 0,
      estimatedPriceDA: editingItem?.estimatedPriceDA ?? 0,
      actualPriceDA: editingItem?.actualPriceDA ?? 0,
      purchased: breakdown.purchased,
      status: breakdown.status,
      color: cleanVariants
        ? cleanVariants[0]?.color
        : formSimpleColor.trim() || undefined,
      colorHex: cleanVariants
        ? cleanVariants[0]?.colorHex
        : formSimpleColor.trim()
          ? resolvePresetColorHex(formSimpleColor, formSimpleColorHex)
          : undefined,
      size: cleanVariants
        ? cleanVariants[0]?.size
        : formSimpleSize.trim() || undefined,
      description: formDescription.trim() || undefined,
      notes: formNotes.trim() || undefined,
      imageUrl: formImageUrl || undefined,
      variants: cleanVariants,
    };

    if (editingItem) {
      updateTrousseauItem(editingItem.id, payload);
    } else {
      addTrousseauItem(payload);
      setTrousseauFlashToast(copy.phrases.itemAdded);
    }

    setActiveTrousseauCategory(savedCategoryId);
    trousseauNavState.editingItemId = null;
    writeSessionValue(SESSION_KEY_EDIT_ITEM, null);
    navigate("trousseau-categorie");
  };

  return (
    <div
      dir={copy.dir}
      className="relative grow shrink-0 min-h-full flex flex-col gap-3.5 pb-2"
    >
      <TrousseauFloralDecor dir={copy.dir} />

      <TrousseauScreenHeader
        title={editingItem ? copy.form.editTitle : copy.form.addTitle}
        onBack={handleCancel}
        backLabel={copy.form.cancelBtn}
        dir={copy.dir}
      />

      <form onSubmit={handleSaveItemForm} className="relative z-10 space-y-3.5">
        <div className="trousseau-hero-card p-4 space-y-3.5">
          {/* Photo facultative */}
          <div className="flex flex-col items-center text-center pt-1 pb-1">
            <div className="relative flex items-center justify-center w-60 h-24">
              <TrousseauBotanicalLine
                variant="sprig"
                className="absolute start-3 bottom-1 w-16 h-7 opacity-80 -scale-x-100"
              />
              <TrousseauBotanicalLine
                variant="sprig"
                className="absolute end-3 bottom-1 w-16 h-7 opacity-80"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label={copy.form.choosePhoto}
                className="relative z-10 w-[88px] h-[88px] rounded-full bg-[#FAF2EB] border-[3px] border-[#FFFDF9] ring-1 ring-[#E4CDC4] shadow-sm overflow-hidden flex items-center justify-center cursor-pointer"
              >
                {formImageUrl ? (
                  <img
                    src={formImageUrl}
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Camera className="w-7 h-7 text-[#4D584C]" strokeWidth={1.6} />
                )}
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />

            <div className="flex items-center gap-2 -mt-2 relative z-20">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[34px] px-4 py-1 rounded-full bg-[#FFFDF9] border border-[#E5D4CB] text-xs font-semibold text-[#2B352C] shadow-xs cursor-pointer"
              >
                {formImageUrl
                  ? copy.form.changePhoto
                  : copy.form.optionalPhoto}
              </button>
              {formImageUrl && (
                <button
                  type="button"
                  onClick={() => setFormImageUrl("")}
                  className="min-h-[34px] px-3 py-1 rounded-full bg-[#FCEEEF] border border-[#E7BCC2] text-[11px] font-medium text-[#9B3B46] cursor-pointer"
                >
                  {copy.form.removePhoto}
                </button>
              )}
            </div>
          </div>

          {/* Nom de l'article */}
          <div>
            <label className="block text-xs font-semibold text-[#2B352C] mb-1">
              {copy.form.itemNameLabel}
            </label>
            <input
              type="text"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder={copy.form.itemNamePlaceholder}
              className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#FAF4EE] border border-[#E6D6CD] text-sm text-[#2B352C] placeholder:text-[#8E8983] focus:bg-[#FFFDF9] focus:outline-none focus:border-[var(--farhati-forest)]"
            />
          </div>

          {/* Catégorie */}
          <div>
            <label className="block text-xs font-semibold text-[#2B352C] mb-1">
              {copy.form.categoryLabel}
            </label>
            <div className="flex items-center gap-2.5 px-2.5 min-h-[44px] rounded-xl bg-[#FAF4EE] border border-[#E6D6CD] focus-within:bg-[#FFFDF9] focus-within:border-[var(--farhati-forest)]">
              <div className="w-7 h-7 rounded-lg overflow-hidden bg-[#F2E6DF] border border-[#E6D5CC] shrink-0 flex items-center justify-center">
                {CATEGORY_IMAGE_MAP[
                  data.trousseauCategories.find((c) => c.id === formCategoryId)
                    ?.imageKey || ""
                ] ? (
                  <img
                    src={
                      CATEGORY_IMAGE_MAP[
                        data.trousseauCategories.find(
                          (c) => c.id === formCategoryId
                        )?.imageKey || ""
                      ]
                    }
                    alt=""
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ShoppingBag className="w-3.5 h-3.5 text-[var(--farhati-forest)]" />
                )}
              </div>
              <select
                value={formCategoryId}
                onChange={(e) => setFormCategoryId(e.target.value)}
                className="w-full py-2 bg-transparent text-sm text-[#2B352C] focus:outline-none cursor-pointer"
              >
                {data.trousseauCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {getLocalizedCategoryLabel(cat, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Quantité totale */}
          <div>
            <label className="block text-xs font-semibold text-[#2B352C] mb-1">
              {copy.form.totalQtyLabel}
            </label>
            <div className="flex items-center justify-between h-[44px] rounded-full bg-[#FAF4EE] border border-[#E6D6CD] px-1.5">
              <button
                type="button"
                onClick={() => setFormTotalQty((q) => Math.max(1, q - 1))}
                aria-label="-"
                className="w-9 h-9 rounded-full hover:bg-[#EFE2DA] flex items-center justify-center text-[#2B352C] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <input
                type="number"
                min={1}
                value={formTotalQty}
                onChange={(e) =>
                  setFormTotalQty(
                    Math.max(1, Math.floor(Number(e.target.value) || 1))
                  )
                }
                className="w-20 text-center bg-transparent text-base font-bold tabular-nums text-[#222D23] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setFormTotalQty((q) => q + 1)}
                aria-label="+"
                className="w-9 h-9 rounded-full hover:bg-[#EFE2DA] flex items-center justify-center text-[#2B352C] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mode simple ou Variantes intelligentes */}
          {formVariants.length === 0 ? (
            <div className="rounded-2xl bg-[#FAF4EE]/80 border border-[#E6D6CD] p-3.5 space-y-3">
              <p className="text-[11px] text-[#5B645A] leading-snug">
                {copy.form.simpleModeHint}
              </p>

              {/* Couleur facultative */}
              <div>
                <label className="block text-xs font-semibold text-[#2B352C] mb-1.5">
                  {copy.form.colorLabel}
                </label>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  {COLOR_PRESETS.map((preset) => {
                    const presetLabel =
                      lang === "ar" ? preset.nameAr : preset.name;
                    const selected = formSimpleColor === presetLabel;
                    return (
                      <button
                        key={preset.name}
                        type="button"
                        title={presetLabel}
                        onClick={() => {
                          if (selected) setFormSimpleColor("");
                          else {
                            setFormSimpleColor(presetLabel);
                            setFormSimpleColorHex(preset.hex);
                          }
                        }}
                        className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                          selected
                            ? "border-[var(--farhati-forest)] scale-110 ring-2 ring-[#DCE4D8]"
                            : "border-black/15"
                        }`}
                        style={{ backgroundColor: preset.hex }}
                      />
                    );
                  })}
                </div>
                <input
                  type="text"
                  value={formSimpleColor}
                  onChange={(e) => setFormSimpleColor(e.target.value)}
                  placeholder={copy.form.colorPlaceholder}
                  className="w-full min-h-[38px] px-3 rounded-xl bg-[#FFFDF9] border border-[#E6D6CD] text-xs text-[#2B352C] focus:outline-none focus:border-[var(--farhati-forest)]"
                />
              </div>

              {/* Taille facultative */}
              <div>
                <label className="block text-xs font-semibold text-[#2B352C] mb-1.5">
                  {copy.form.sizeLabel}
                </label>
                <div className="flex flex-wrap gap-1.5 mb-1.5">
                  {SIZE_PRESETS.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() =>
                        setFormSimpleSize((cur) => (cur === sz ? "" : sz))
                      }
                      className={`min-h-[28px] px-2.5 rounded-full text-[11px] font-semibold border cursor-pointer ${
                        formSimpleSize === sz
                          ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)] text-white"
                          : "bg-[#FFFDF9] border-[#E6D6CD] text-[#4D584C]"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={formSimpleSize}
                  onChange={(e) => setFormSimpleSize(e.target.value)}
                  placeholder={copy.form.sizePlaceholder}
                  className="w-full min-h-[38px] px-3 rounded-xl bg-[#FFFDF9] border border-[#E6D6CD] text-xs text-[#2B352C] focus:outline-none focus:border-[var(--farhati-forest)]"
                />
              </div>

              {/* Statut global */}
              <div>
                <label className="block text-xs font-semibold text-[#2B352C] mb-1.5">
                  {copy.form.statusLabel}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(["a_acheter", "achete", "reserve"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setFormSimpleStatus(st)}
                      className={`min-h-[36px] px-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        formSimpleStatus === st
                          ? `${STATUS_PILL_CLASSES[st]} shadow-2xs`
                          : "bg-[#FFFDF9] border border-[#E6D6CD] text-[#5A6559]"
                      }`}
                    >
                      {copy.statuses[st]}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddVariantRow}
                className="w-full min-h-[40px] rounded-full bg-[#EAF1E8] border border-[#B8CCB1] text-[#284228] text-xs font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#DFECDC] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{copy.form.addVariantBtn}</span>
              </button>
            </div>
          ) : (
            <div className="rounded-2xl bg-[#FAF4EE] border border-[#E6D6CD] p-3 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-[#334A34] inline-flex items-center gap-1.5">
                  <Layers className="w-4 h-4" />
                  <span>{copy.form.variantsSectionTitle}</span>
                </span>
                <button
                  type="button"
                  onClick={handleAddVariantRow}
                  className="min-h-[32px] px-3 rounded-full bg-[#334A34] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{copy.form.addVariantBtn}</span>
                </button>
              </div>

              <div
                className={`rounded-xl px-3 py-2 text-xs border space-y-1 ${
                  allocationCheck.valid
                    ? "bg-[#EAF2E6] border-[#C1D5BA] text-[#264126]"
                    : allocationCheck.reason === "exceeded"
                      ? "bg-[#FCEEEF] border-[#E7BCC2] text-[#9B3B46]"
                      : "bg-[#FAF0DC] border-[#E7D4A7] text-[#845E1A]"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-semibold tabular-nums">
                  <span>
                    {copy.form.allocationTotal} : {formTotalQty}
                  </span>
                  <span>
                    {copy.form.allocationAllocated} :{" "}
                    {allocationCheck.allocatedQty}
                  </span>
                  <span>
                    {copy.form.allocationRemaining} :{" "}
                    {Math.max(0, allocationCheck.remainingQty)}
                  </span>
                </div>
                <div className="text-[11px] font-medium">
                  {allocationCheck.valid
                    ? copy.form.allocationExact
                    : allocationCheck.reason === "exceeded"
                      ? copy.form.allocationExceeded(
                          Math.abs(allocationCheck.remainingQty)
                        )
                      : copy.form.allocationIncomplete(
                          allocationCheck.remainingQty
                        )}
                </div>
              </div>

              {duplicatesDetected && (
                <div className="rounded-xl bg-[#FAF0DC] border border-[#E7D4A7] px-3 py-2 flex items-center justify-between gap-2 text-[11.5px] text-[#7D5918]">
                  <span className="font-medium">
                    {copy.form.duplicateWarning}
                  </span>
                  <button
                    type="button"
                    onClick={handleMergeDuplicateVariants}
                    className="px-2.5 py-1 rounded-full bg-[#8F6F30] text-white text-[10.5px] font-semibold shrink-0 cursor-pointer"
                  >
                    {copy.form.mergeDuplicatesBtn}
                  </button>
                </div>
              )}

              <div className="space-y-2.5">
                {formVariants.map((variant, idx) => (
                  <div
                    key={variant.id}
                    className="rounded-xl bg-[#FFFDF9] border border-[#E6D6CD] p-3 space-y-2.5 shadow-2xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#334A34]">
                        {copy.form.variantRowLabel(idx + 1)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveVariantRow(variant.id)}
                        aria-label={copy.form.removeVariantAria}
                        className="w-7 h-7 rounded-full bg-[#FCEEEF] text-[#9B3B46] flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11.5px] font-semibold text-[#2B352C]">
                        {copy.form.variantQtyLabel}
                      </span>
                      <div className="flex items-center gap-1 rounded-full bg-[#FAF4EE] border border-[#E6D6CD] px-1">
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateVariantRow(variant.id, {
                              quantity: Math.max(1, variant.quantity - 1),
                            })
                          }
                          className="w-7 h-7 rounded-full flex items-center justify-center text-[#2B352C] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          min={1}
                          value={variant.quantity}
                          onChange={(e) =>
                            handleUpdateVariantRow(variant.id, {
                              quantity: Math.max(
                                1,
                                Math.floor(Number(e.target.value) || 1)
                              ),
                            })
                          }
                          className="w-12 text-center bg-transparent text-xs font-bold tabular-nums focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateVariantRow(variant.id, {
                              quantity: variant.quantity + 1,
                            })
                          }
                          className="w-7 h-7 rounded-full flex items-center justify-center text-[#2B352C] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {COLOR_PRESETS.map((preset) => {
                          const presetLabel =
                            lang === "ar" ? preset.nameAr : preset.name;
                          const selected = variant.color === presetLabel;
                          return (
                            <button
                              key={preset.name}
                              type="button"
                              title={presetLabel}
                              onClick={() =>
                                handleUpdateVariantRow(variant.id, {
                                  color: selected ? undefined : presetLabel,
                                  colorHex: selected ? undefined : preset.hex,
                                })
                              }
                              className={`w-6 h-6 rounded-full border-2 cursor-pointer ${
                                selected
                                  ? "border-[var(--farhati-forest)] scale-110"
                                  : "border-black/15"
                              }`}
                              style={{ backgroundColor: preset.hex }}
                            />
                          );
                        })}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          value={variant.color || ""}
                          onChange={(e) =>
                            handleUpdateVariantRow(variant.id, {
                              color: e.target.value,
                              colorHex: e.target.value.trim()
                                ? variant.colorHex || "#E8B4B8"
                                : undefined,
                            })
                          }
                          placeholder={copy.form.colorPlaceholder}
                          className="w-full min-h-[36px] px-2.5 rounded-xl bg-[#FAF4EE] border border-[#E6D6CD] text-xs text-[#2B352C] focus:outline-none focus:border-[var(--farhati-forest)]"
                        />
                        <input
                          type="text"
                          value={variant.size || ""}
                          onChange={(e) =>
                            handleUpdateVariantRow(variant.id, {
                              size: e.target.value,
                            })
                          }
                          placeholder={copy.form.sizePlaceholder}
                          className="w-full min-h-[36px] px-2.5 rounded-xl bg-[#FAF4EE] border border-[#E6D6CD] text-xs text-[#2B352C] focus:outline-none focus:border-[var(--farhati-forest)]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5">
                      {(["a_acheter", "achete", "reserve"] as const).map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() =>
                              handleUpdateVariantRow(variant.id, { status: st })
                            }
                            className={`min-h-[32px] px-1.5 rounded-full text-[10.5px] font-semibold cursor-pointer ${
                              variant.status === st
                                ? `${STATUS_PILL_CLASSES[st]} shadow-2xs`
                                : "bg-[#FAF4EE] border border-[#E6D6CD] text-[#5A6559]"
                            }`}
                          >
                            {copy.statuses[st]}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Description facultative */}
          <div>
            <label className="block text-xs font-semibold text-[#2B352C] mb-1">
              {copy.form.descriptionLabel}
            </label>
            <input
              type="text"
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              placeholder={copy.form.descriptionPlaceholder}
              className="w-full min-h-[40px] px-3.5 rounded-xl bg-[#FAF4EE] border border-[#E6D6CD] text-xs text-[#2B352C] focus:bg-[#FFFDF9] focus:outline-none focus:border-[var(--farhati-forest)]"
            />
          </div>

          {/* Notes facultatives */}
          <div>
            <label className="block text-xs font-semibold text-[#2B352C] mb-1">
              {copy.form.notesLabel}
            </label>
            <textarea
              rows={2}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder={copy.form.notesPlaceholder}
              className="w-full p-3 rounded-xl bg-[#FAF4EE] border border-[#E6D6CD] text-xs text-[#2B352C] focus:bg-[#FFFDF9] focus:outline-none focus:border-[var(--farhati-forest)]"
            />
          </div>

          {formError && (
            <p className="text-xs font-medium text-[#9B3B46]">{formError}</p>
          )}

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={handleCancel}
              className="min-h-[44px] rounded-full border border-[#DFCFC6] bg-[#FAF4EE] text-xs font-semibold text-[#5A6559] cursor-pointer"
            >
              {copy.form.cancelBtn}
            </button>
            <button
              type="submit"
              className="farhati-btn-primary min-h-[44px] text-xs font-semibold cursor-pointer"
            >
              {copy.form.saveBtn}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

/* ============================================================
   ÉCRAN 5 : GÉRER LES CATÉGORIES (#/trousseau-gerer-categories)
   Ajouter, modifier, supprimer et réorganiser les catégories
   ============================================================ */
export function TrousseauManageCategoriesScreen({
  navigate,
}: RouteScreenProps) {
  const {
    data,
    addTrousseauCategory,
    renameTrousseauCategory,
    deleteTrousseauCategory,
    moveTrousseauCategory,
  } = useFarhatiStore();

  const lang = data.profil.language || "fr";
  const copy = getTrousseauCopy(lang);

  const [newCatLabel, setNewCatLabel] = useState("");
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatInput, setEditCatInput] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCatLabel.trim();
    if (!clean) return;
    addTrousseauCategory(clean);
    setNewCatLabel("");
  };

  const handleSaveRename = (e: React.FormEvent, catId: string) => {
    e.preventDefault();
    const clean = editCatInput.trim();
    if (!clean) return;
    renameTrousseauCategory(catId, clean);
    setEditingCatId(null);
    setEditCatInput("");
  };

  const handleDelete = (cat: TrousseauCategoryDef) => {
    if (data.trousseauCategories.length <= 1) {
      setFeedback(copy.manageCategories.cannotDeleteLast);
      return;
    }
    const label = getLocalizedCategoryLabel(cat, lang);
    if (window.confirm(copy.categoriesView.deleteCategoryConfirm(label))) {
      deleteTrousseauCategory(cat.id);
      if (trousseauNavState.activeCategoryId === cat.id) {
        const nextCat = data.trousseauCategories.find((c) => c.id !== cat.id);
        if (nextCat) setActiveTrousseauCategory(nextCat.id);
      }
    }
  };

  return (
    <div
      dir={copy.dir}
      className="relative grow shrink-0 min-h-full flex flex-col gap-3.5 pb-2"
    >
      <TrousseauFloralDecor dir={copy.dir} />

      <TrousseauScreenHeader
        title={copy.manageCategories.title}
        onBack={() => navigate("trousseau-categories")}
        backLabel={copy.manageCategories.backToCategories}
        dir={copy.dir}
      />

      <div className="relative z-10 space-y-4">
        <p className="text-[12px] text-[#5D665C] leading-snug">
          {copy.manageCategories.subtitle}
        </p>

        {feedback && (
          <div className="rounded-2xl bg-[#FAF0DC] border border-[#E7D4A7] px-3.5 py-2 text-xs font-medium text-[#7D5918]">
            {feedback}
          </div>
        )}

        {/* Ajouter une catégorie */}
        <form
          onSubmit={handleAddCategory}
          className="trousseau-hero-card p-3.5 space-y-2.5"
        >
          <label className="block text-xs font-semibold text-[#233224]">
            {copy.manageCategories.addSectionTitle}
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newCatLabel}
              onChange={(e) => setNewCatLabel(e.target.value)}
              placeholder={copy.categoriesView.newCategoryPlaceholder}
              className="flex-1 min-w-0 min-h-[42px] px-3.5 rounded-full bg-[#FAF4EE] border border-[#E5D7C6] text-xs text-[#2B352C] focus:bg-[#FFFDF9] focus:outline-none focus:border-[var(--farhati-forest)]"
            />
            <button
              type="submit"
              className="farhati-btn-primary min-h-[42px] px-4 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>{copy.categoriesView.createBtn}</span>
            </button>
          </div>
        </form>

        {/* Liste réorganisable des catégories */}
        <section className="space-y-2.5">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[#667065] px-1">
            {copy.manageCategories.listSectionTitle}
          </h2>

          <div className="space-y-2">
            {data.trousseauCategories.map((cat, index) => {
              const label = getLocalizedCategoryLabel(cat, lang);
              const count = data.trousseau.filter(
                (i) => (i.categoryId || "vetements_robes") === cat.id
              ).length;
              const isEditing = editingCatId === cat.id;

              return (
                <div
                  key={cat.id}
                  className="trousseau-category-tile p-2.5 space-y-2"
                >
                  <div className="flex items-center gap-2.5">
                    <CategoryThumbnail
                      category={cat}
                      label={label}
                      className="w-11 h-11 rounded-xl border border-[#EADCD1] shrink-0"
                    />

                    <div className="min-w-0 flex-1">
                      {isEditing ? (
                        <form
                          onSubmit={(e) => handleSaveRename(e, cat.id)}
                          className="flex items-center gap-1.5"
                        >
                          <input
                            type="text"
                            autoFocus
                            value={editCatInput}
                            onChange={(e) => setEditCatInput(e.target.value)}
                            className="flex-1 min-w-0 min-h-[34px] px-2.5 rounded-xl bg-[#FAF4EE] border border-[#C9A35A] text-xs text-[#2B352C] focus:outline-none"
                          />
                          <button
                            type="submit"
                            className="min-h-[34px] px-3 rounded-full bg-[var(--farhati-forest)] text-white text-[11px] font-semibold cursor-pointer"
                          >
                            {copy.form.saveBtn}
                          </button>
                        </form>
                      ) : (
                        <>
                          <div className="text-[13px] font-semibold text-[#222D23] truncate">
                            {label}
                          </div>
                          <div className="text-[10.5px] text-[#6A7468] tabular-nums">
                            {copy.categoriesView.itemsCount(count)}
                          </div>
                        </>
                      )}
                    </div>

                    {!isEditing && (
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          disabled={index === 0}
                          onClick={() => moveTrousseauCategory(cat.id, "up")}
                          aria-label={copy.manageCategories.moveUpAria}
                          className="w-7 h-7 rounded-full bg-[#FAF4EC] border border-[#E5D7C6] flex items-center justify-center text-[#334A34] disabled:opacity-35 cursor-pointer disabled:cursor-default"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={
                            index === data.trousseauCategories.length - 1
                          }
                          onClick={() => moveTrousseauCategory(cat.id, "down")}
                          aria-label={copy.manageCategories.moveDownAria}
                          className="w-7 h-7 rounded-full bg-[#FAF4EC] border border-[#E5D7C6] flex items-center justify-center text-[#334A34] disabled:opacity-35 cursor-pointer disabled:cursor-default"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCatId(cat.id);
                            setEditCatInput(label);
                          }}
                          aria-label={`${copy.detail.editBtn} ${label}`}
                          className="w-7 h-7 rounded-full bg-[#FFFDF9] border border-[#E5D7C6] flex items-center justify-center text-[#4D584C] cursor-pointer"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(cat)}
                          aria-label={`${copy.detail.deleteBtn} ${label}`}
                          className="w-7 h-7 rounded-full bg-[#FCEEEF] border border-[#E7BCC2] flex items-center justify-center text-[#9B3B46] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}

export function TrousseauModuleScreen(props: RouteScreenProps) {
  const { currentRoute } = useNavigation();
  if (currentRoute.id === "trousseau") {
    return <TrousseauDashboardScreen {...props} />;
  }
  if (
    currentRoute.id === "trousseau-categorie" ||
    currentRoute.id === "literie"
  ) {
    return <TrousseauCategoryDetailScreen {...props} />;
  }
  if (currentRoute.id === "trousseau-article") {
    return <TrousseauItemDetailScreen {...props} />;
  }
  if (currentRoute.id === "trousseau-article-edition") {
    return <TrousseauItemFormScreen {...props} />;
  }
  if (currentRoute.id === "trousseau-gerer-categories") {
    return <TrousseauManageCategoriesScreen {...props} />;
  }
  return <TrousseauCategoriesScreen {...props} />;
}

import React, { useEffect, useState } from "react";
import {
  CalendarPlus,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  Heart,
  MapPin,
  MessageCircle,
  Navigation,
  Pencil,
  Phone,
  ShoppingBag,
  Star,
  Store,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import { MARKETPLACE_CATEGORY_MAP } from "../data/marketplaceCategories";
import { getMarketplaceCopy } from "../i18n/marketplace";
import { formatMoneyDA } from "../i18n/modules";
import type { MarketplacePlaceItem } from "../types/marketplace";
import { useFarhatiStore } from "../store/farhatiStore";
import { apiUrl } from "../utils/apiConfig";
import { buildGoogleMapsDirectionsUrl } from "../utils/googleMapsLoader";
import { isListingInTrousseau } from "../utils/marketplaceRecommendations";
import { ProductPhoto } from "./ProductPhoto";

type ActiveIntegrationModal = null | "trousseau" | "budget" | "planning";

export function MarketplaceDetailsSheet({
  place,
  onClose,
  onEdit,
  onDelete,
}: {
  place: MarketplacePlaceItem | null;
  onClose: () => void;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
}) {
  const {
    data,
    isMarketplaceFavorite,
    toggleMarketplaceFavorite,
    addTrousseauItem,
    addEstimatedCost,
    addBudgetExpense,
    addEvent,
  } = useFarhatiStore();

  const lang = data.profil.language || "fr";
  const copy = getMarketplaceCopy(lang);

  const [enriched, setEnriched] = useState<Partial<MarketplacePlaceItem>>({});
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [integrationModal, setIntegrationModal] =
    useState<ActiveIntegrationModal>(null);
  const [feedbackToast, setFeedbackToast] = useState("");

  // Integration form state
  const [itemTitle, setItemTitle] = useState("");
  const [amountDA, setAmountDA] = useState("");
  const [budgetConfirmedPaid, setBudgetConfirmedPaid] = useState(false);
  const [eventDate, setEventDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [eventTime, setEventTime] = useState("15:00");

  useEffect(() => {
    setEnriched({});
    setActivePhotoIdx(0);
    setIntegrationModal(null);
    setFeedbackToast("");

    if (!place || place.source !== "google" || !place.placeId) return;

    let active = true;
    setLoadingDetails(true);
    fetch(
      apiUrl(
        `/api/marketplace/place-details?placeId=${encodeURIComponent(
          place.placeId
        )}&lang=${encodeURIComponent(lang)}`
      )
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((json) => {
        if (!active || !json) return;
        setEnriched({
          phone: json.phone,
          website: json.website,
          googleMapsUrl: json.googleMapsUrl,
          weekdayText: json.weekdayText,
          reviews: json.reviews,
          photos:
            Array.isArray(json.photos) && json.photos.length > 0
              ? (json.photos as string[]).map((photoUrl) =>
                  photoUrl.startsWith("/api/") ? apiUrl(photoUrl) : photoUrl
                )
              : undefined,
          openNow: json.openNow,
          rating: json.rating,
          userRatingsTotal: json.userRatingsTotal,
        });
      })
      .catch(() => {
        // Keep base place info cleanly
      })
      .finally(() => {
        if (active) setLoadingDetails(false);
      });

    return () => {
      active = false;
    };
  }, [place, lang]);

  if (!place) return null;

  const merged: MarketplacePlaceItem = {
    ...place,
    ...enriched,
    photos:
      enriched.photos && enriched.photos.length > 0
        ? enriched.photos
        : place.photos,
  };

  const primaryCat =
    MARKETPLACE_CATEGORY_MAP[merged.categories[0] || "dresses_outfits"];
  const favorited = isMarketplaceFavorite(merged.id);
  const directionsUrl = buildGoogleMapsDirectionsUrl({
    lat: merged.lat,
    lng: merged.lng,
  });

  const openTrousseauIntegration = () => {
    setItemTitle(merged.name);
    setAmountDA(typeof merged.priceDA === "number" ? String(merged.priceDA) : "");
    setIntegrationModal("trousseau");
  };

  const openBudgetIntegration = () => {
    setItemTitle(merged.name);
    setAmountDA(typeof merged.priceDA === "number" ? String(merged.priceDA) : "");
    setBudgetConfirmedPaid(false);
    setIntegrationModal("budget");
  };

  const alreadyInTrousseau = isListingInTrousseau(merged, data.trousseau);
  const currentAccountId = data.session?.accountId || "guest";
  const canManage =
    merged.source === "farhati" &&
    (!merged.ownerAccountId || merged.ownerAccountId === currentAccountId);
  const whatsappClean = (merged.whatsapp || "").replace(/\D/g, "");
  const whatsappUrl = whatsappClean
    ? `https://wa.me/${whatsappClean}`
    : undefined;

  const openPlanningIntegration = () => {
    setItemTitle(`RDV · ${merged.name}`);
    setEventDate(new Date().toISOString().slice(0, 10));
    setEventTime("15:00");
    setIntegrationModal("planning");
  };

  const handleConfirmIntegration = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = itemTitle.trim() || merged.name;
    const numAmount = Math.max(0, Number(amountDA) || 0);

    if (integrationModal === "trousseau") {
      addTrousseauItem({
        name: cleanTitle,
        category: primaryCat?.trousseauCategory || "tenues",
        quantity: 1,
        priceDA: numAmount,
        purchased: false,
        notes: merged.address,
      });
    } else if (integrationModal === "budget") {
      if (budgetConfirmedPaid) {
        addBudgetExpense({
          title: cleanTitle,
          category: primaryCat?.budgetCategory || "autre",
          amountDA: numAmount,
          date: new Date().toISOString().slice(0, 10),
          paid: true,
          vendor: merged.name,
          note: merged.address,
        });
      } else {
        addEstimatedCost({
          title: cleanTitle,
          category: primaryCat?.budgetCategory || "autre",
          estimatedAmountDA: numAmount,
          vendor: merged.name,
          note: merged.address,
          purchased: false,
        });
      }
    } else if (integrationModal === "planning") {
      addEvent({
        title: cleanTitle,
        date: eventDate,
        time: eventTime,
        location: merged.address || merged.name,
        notes: merged.phone ? `${copy.details.phone}: ${merged.phone}` : undefined,
      });
    }

    setIntegrationModal(null);
    setFeedbackToast(copy.details.savedToast);
    window.setTimeout(() => setFeedbackToast(""), 3000);
  };

  const contactHref = merged.phone
    ? `tel:${merged.phone.replace(/\s+/g, "")}`
    : merged.email
      ? `mailto:${merged.email}`
      : merged.website || directionsUrl;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={merged.name}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2B352C]/45 backdrop-blur-[2px] sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[390px] max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] border border-[var(--farhati-card-border)] shadow-2xl pb-6"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cover Image / Photo Gallery */}
        <div className="relative h-52 w-full bg-[#F5EAE7] overflow-hidden">
          {merged.photos.length > 0 ? (
            <img
              src={merged.photos[activePhotoIdx] || merged.photos[0]}
              alt={merged.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <ProductPhoto
              category={primaryCat?.photoCategory || "decoration"}
              alt={merged.name}
              className="w-full h-full rounded-none border-0"
            />
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 text-[var(--farhati-ink)] flex items-center justify-center shadow cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Source Badge */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shadow-xs ${
                merged.source === "farhati"
                  ? "bg-[#355B46] text-white"
                  : "bg-white/95 text-[#355B46]"
              }`}
            >
              {merged.source === "farhati" && (
                <CheckCircle2 className="w-3.5 h-3.5 text-[#C6A66B]" />
              )}
              <span>
                {merged.source === "farhati"
                  ? copy.verifiedBadge
                  : copy.googleBadge}
              </span>
            </span>
          </div>

          {merged.photos.length > 1 && (
            <div className="absolute bottom-2.5 inset-x-0 flex justify-center gap-1.5">
              {merged.photos.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActivePhotoIdx(idx)}
                  aria-label={`Photo ${idx + 1}`}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === activePhotoIdx
                      ? "w-5 bg-white"
                      : "w-2 bg-white/55"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="px-5 pt-4 space-y-4">
          {/* Title, Categories & Rating */}
          <div>
            <div className="flex flex-wrap items-center gap-1.5 mb-1.5">
              {merged.listingType && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#355B46] text-white text-[10.5px] font-bold">
                  {copy.listingTypes[merged.listingType]}
                </span>
              )}
              {merged.categories.map((catId) => {
                const def = MARKETPLACE_CATEGORY_MAP[catId];
                if (!def) return null;
                return (
                  <span
                    key={catId}
                    className="px-2.5 py-0.5 rounded-full bg-[#F5EAE7] border border-[var(--farhati-card-border)] text-[10.5px] font-semibold text-[#355B46]"
                  >
                    {def.labels[lang]}
                  </span>
                );
              })}
            </div>

            <div className="flex items-start justify-between gap-2">
              <h2 className="font-display text-[22px] font-bold text-[var(--farhati-ink)] leading-tight flex-1 min-w-0">
                {merged.name}
              </h2>
              {typeof merged.priceDA === "number" ? (
                <span className="px-3 py-1 rounded-2xl bg-[#FBF4E4] border border-[#DFC37E] text-[14px] font-bold text-[#7D5D1E] shrink-0 tabular-nums">
                  {formatMoneyDA(merged.priceDA, lang)}
                </span>
              ) : merged.source === "farhati" ? (
                <span className="px-2.5 py-1 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[11.5px] font-semibold text-[var(--farhati-ink-muted)] shrink-0">
                  {copy.priceOnRequest}
                </span>
              ) : null}
            </div>

            {merged.sellerName && (
              <p className="mt-1 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#355B46]">
                <Store className="w-3.5 h-3.5 shrink-0" />
                <span>{merged.sellerName}</span>
              </p>
            )}

            {alreadyInTrousseau && (
              <div className="mt-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#DCE4D8] text-[#355B46] text-[11px] font-semibold">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{copy.alreadyInTrousseauBadge}</span>
                </span>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[12.5px]">
              {typeof merged.rating === "number" && (
                <span className="inline-flex items-center gap-1 font-bold text-[#8D6C2C]">
                  <Star className="w-4 h-4 fill-[#C6A66B] text-[#C6A66B]" />
                  <span>{merged.rating.toFixed(1)}</span>
                  {typeof merged.userRatingsTotal === "number" && (
                    <span className="font-normal text-[var(--farhati-ink-muted)]">
                      ({merged.userRatingsTotal} {copy.details.reviews})
                    </span>
                  )}
                </span>
              )}
              {typeof merged.distanceKm === "number" && (
                <span className="text-[var(--farhati-ink-muted)] font-medium tabular-nums">
                  {merged.distanceKm.toFixed(1)} {copy.kmAway}
                </span>
              )}
              {typeof merged.openNow === "boolean" && (
                <span
                  className={`px-2 py-0.5 rounded-full text-[10.5px] font-bold ${
                    merged.openNow
                      ? "bg-[#DCE4D8] text-[#355B46]"
                      : "bg-[#9A3434]/12 text-[#9A3434]"
                  }`}
                >
                  {merged.openNow ? copy.openNowBadge : copy.closedBadge}
                </span>
              )}
            </div>
          </div>

          {merged.description && (
            <p className="text-[13px] text-[var(--farhati-ink-muted)] leading-relaxed">
              {merged.description}
            </p>
          )}

          {/* Primary Actions: Directions, Favorite, Contact */}
          <div className="grid grid-cols-3 gap-2">
            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="h-10 rounded-2xl bg-[#355B46] text-white text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-[#273B28]"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>{copy.details.directionsBtn}</span>
            </a>

            <button
              type="button"
              onClick={() => toggleMarketplaceFavorite(merged)}
              className={`h-10 rounded-2xl border text-[12px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                favorited
                  ? "bg-[#9A3434]/10 border-[#9A3434]/40 text-[#9A3434]"
                  : "bg-[#FAF8F2] border-[var(--farhati-card-border)] text-[var(--farhati-ink)]"
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  favorited ? "fill-[#9A3434] text-[#9A3434]" : ""
                }`}
              />
              <span>
                {favorited ? copy.details.favoritedBtn : copy.details.favoriteBtn}
              </span>
            </button>

            <a
              href={contactHref}
              target={merged.phone || merged.email ? undefined : "_blank"}
              rel="noopener noreferrer"
              className="h-10 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12px] font-semibold text-[#355B46] inline-flex items-center justify-center gap-1.5 hover:border-[#C6A66B]"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{copy.details.contactBtn}</span>
            </a>
          </div>

          {/* Info Card: Address, Coordinates, Phone, Website, Hours */}
          <div className="farhati-blush-card p-3.5 space-y-2.5 text-[12.5px]">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#355B46] shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="font-medium text-[var(--farhati-ink)]">
                  {[merged.commune, merged.wilaya].filter(Boolean).join(", ") ||
                    merged.address}
                </p>
                {merged.address &&
                  merged.address !==
                    [merged.commune, merged.wilaya].filter(Boolean).join(", ") && (
                    <p className="text-[11.5px] text-[var(--farhati-ink-muted)] mt-0.5">
                      {merged.address}
                    </p>
                  )}
                <p className="text-[11px] text-[var(--farhati-ink-muted)] tabular-nums mt-0.5">
                  {merged.lat.toFixed(5)}, {merged.lng.toFixed(5)}
                </p>
              </div>
              {merged.googleMapsUrl && (
                <a
                  href={merged.googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Google Maps"
                  className="text-[#355B46] shrink-0"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>
              )}
            </div>

            {merged.phone && (
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C6A66B] shrink-0" />
                <a
                  href={`tel:${merged.phone.replace(/\s+/g, "")}`}
                  className="font-semibold text-[#355B46] hover:underline tabular-nums"
                >
                  {merged.phone}
                </a>
              </div>
            )}

            {whatsappUrl && (
              <div className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#355B46] shrink-0" />
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#355B46] hover:underline tabular-nums"
                >
                  {copy.details.whatsapp}: {merged.whatsapp}
                </a>
              </div>
            )}

            {merged.website && (
              <div className="flex items-center gap-2.5">
                <Globe className="w-4 h-4 text-[#C6A66B] shrink-0" />
                <a
                  href={
                    merged.website.startsWith("http")
                      ? merged.website
                      : `https://${merged.website}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#355B46] hover:underline truncate"
                >
                  {merged.website}
                </a>
              </div>
            )}

            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#7A9175] shrink-0 mt-0.5" />
              <div className="min-w-0 flex-1">
                {loadingDetails ? (
                  <span className="text-[var(--farhati-ink-muted)]">...</span>
                ) : merged.weekdayText && merged.weekdayText.length > 0 ? (
                  <ul className="space-y-0.5 text-[11.5px] text-[var(--farhati-ink-muted)]">
                    {merged.weekdayText.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                ) : merged.openingHours ? (
                  <span className="text-[var(--farhati-ink)]">
                    {merged.openingHours}
                  </span>
                ) : (
                  <span className="text-[var(--farhati-ink-muted)]">
                    {copy.details.noHoursAvailable}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Google Reviews when available */}
          {merged.reviews && merged.reviews.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-[13.5px] font-bold text-[var(--farhati-ink)]">
                {copy.details.reviews}
              </h3>
              <div className="space-y-2">
                {merged.reviews.slice(0, 3).map((rev, i) => (
                  <div
                    key={`${rev.author_name}-${i}`}
                    className="rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] p-3 text-[12px]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[var(--farhati-ink)]">
                        {rev.author_name}
                      </span>
                      <span className="inline-flex items-center gap-0.5 text-[#8D6C2C] font-bold">
                        <Star className="w-3 h-3 fill-[#C6A66B] text-[#C6A66B]" />
                        {rev.rating}
                      </span>
                    </div>
                    {rev.text && (
                      <p className="text-[var(--farhati-ink-muted)] mt-1 leading-relaxed">
                        {rev.text}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Owner quick edit / delete actions */}
          {canManage && (onEdit || onDelete) && (
            <div className="grid grid-cols-2 gap-2">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEdit(merged.id);
                  }}
                  className="h-9 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12px] font-semibold text-[#355B46] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>{copy.details.editBtn}</span>
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onDelete(merged.id);
                  }}
                  className="h-9 rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] text-[12px] font-semibold text-[#9A3434] inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{copy.details.deleteBtn}</span>
                </button>
              )}
            </div>
          )}

          {/* FARHATI Integration Actions */}
          <div className="farhati-blush-card p-3.5 space-y-2.5">
            <h3 className="text-[13px] font-bold text-[#355B46]">
              {copy.details.integrationsTitle}
            </h3>

            {feedbackToast && (
              <div className="px-3 py-2 rounded-xl bg-[#DCE4D8] text-[#355B46] text-[12px] font-semibold">
                {feedbackToast}
              </div>
            )}

            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={openTrousseauIntegration}
                className="h-9 px-3 rounded-xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12px] font-semibold text-[var(--farhati-ink)] inline-flex items-center gap-2 hover:border-[#C6A66B] cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 text-[#355B46]" />
                <span>{copy.details.addToTrousseauBtn}</span>
              </button>

              <button
                type="button"
                onClick={openBudgetIntegration}
                className="h-9 px-3 rounded-xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12px] font-semibold text-[var(--farhati-ink)] inline-flex items-center gap-2 hover:border-[#C6A66B] cursor-pointer"
              >
                <Wallet className="w-4 h-4 text-[#C6A66B]" />
                <span>{copy.details.planBudgetBtn}</span>
              </button>

              <button
                type="button"
                onClick={openPlanningIntegration}
                className="h-9 px-3 rounded-xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12px] font-semibold text-[var(--farhati-ink)] inline-flex items-center gap-2 hover:border-[#C6A66B] cursor-pointer"
              >
                <CalendarPlus className="w-4 h-4 text-[#355B46]" />
                <span>{copy.details.schedulePlanningBtn}</span>
              </button>
            </div>
          </div>

          {/* Inline Integration Sub-Form */}
          {integrationModal && (
            <form
              onSubmit={handleConfirmIntegration}
              className="rounded-2xl bg-[#FAF8F2] border border-[#C6A66B]/60 p-3.5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-[13.5px] font-bold text-[#355B46]">
                  {integrationModal === "trousseau"
                    ? copy.details.trousseauModalTitle
                    : integrationModal === "budget"
                      ? copy.details.budgetModalTitle
                      : copy.details.planningModalTitle}
                </h4>
                <button
                  type="button"
                  onClick={() => setIntegrationModal(null)}
                  className="text-[var(--farhati-ink-muted)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <label className="block text-[11.5px] font-semibold text-[var(--farhati-ink)] mb-1">
                  {copy.details.itemNameLabel}
                </label>
                <input
                  type="text"
                  required
                  value={itemTitle}
                  onChange={(e) => setItemTitle(e.target.value)}
                  className="w-full h-9 px-3 rounded-xl bg-white border border-[var(--farhati-card-border)] text-[12.5px]"
                />
              </div>

              {(integrationModal === "trousseau" ||
                integrationModal === "budget") && (
                <div>
                  <label className="block text-[11.5px] font-semibold text-[var(--farhati-ink)] mb-1">
                    {copy.details.estimatedAmountLabel}
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={amountDA}
                    onChange={(e) => setAmountDA(e.target.value)}
                    placeholder="0"
                    className="w-full h-9 px-3 rounded-xl bg-white border border-[var(--farhati-card-border)] text-[12.5px] tabular-nums"
                  />
                </div>
              )}

              {integrationModal === "budget" && (
                <div className="space-y-1.5 text-[12px]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={!budgetConfirmedPaid}
                      onChange={() => setBudgetConfirmedPaid(false)}
                      className="accent-[#355B46]"
                    />
                    <span>{copy.details.recordTypePlanned}</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={budgetConfirmedPaid}
                      onChange={() => setBudgetConfirmedPaid(true)}
                      className="accent-[#355B46]"
                    />
                    <span>{copy.details.recordTypePaid}</span>
                  </label>
                </div>
              )}

              {integrationModal === "planning" && (
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="h-9 px-2.5 rounded-xl bg-white border border-[var(--farhati-card-border)] text-[12px]"
                  />
                  <input
                    type="time"
                    value={eventTime}
                    onChange={(e) => setEventTime(e.target.value)}
                    className="h-9 px-2.5 rounded-xl bg-white border border-[var(--farhati-card-border)] text-[12px]"
                  />
                </div>
              )}

              <button
                type="submit"
                className="farhati-btn-primary w-full h-9 text-[12.5px] font-semibold cursor-pointer"
              >
                {copy.details.confirmActionBtn}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

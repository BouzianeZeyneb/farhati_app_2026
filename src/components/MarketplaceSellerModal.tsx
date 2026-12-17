import React, { useRef, useState } from "react";
import { Camera, LocateFixed, MapPin, Trash2, X } from "lucide-react";
import { ALGERIA_WILAYAS } from "../data/algeriaWilayas";
import {
  MARKETPLACE_CATEGORIES,
  type MarketplaceCategoryId,
} from "../data/marketplaceCategories";
import { getMarketplaceCopy } from "../i18n/marketplace";
import { useFarhatiStore } from "../store/farhatiStore";
import type {
  FarhatiRegisteredBusiness,
  MarketplaceListingType,
} from "../types/marketplace";
import { apiUrl } from "../utils/apiConfig";
import { resizeImageFileToDataUrl } from "../utils/imagePicker";

export function MarketplaceSellerModal({
  open,
  editing,
  initialCoords,
  onClose,
  onSaved,
}: {
  open: boolean;
  editing: FarhatiRegisteredBusiness | null;
  initialCoords: { lat: number; lng: number };
  onClose: () => void;
  onSaved: (biz: FarhatiRegisteredBusiness) => void;
}) {
  const { data, upsertMarketplaceBusiness } = useFarhatiStore();
  const lang = data.profil.language || "fr";
  const copy = getMarketplaceCopy(lang);

  const [name, setName] = useState(() => editing?.name || "");
  const [sellerName, setSellerName] = useState(() => editing?.sellerName || "");
  const [listingType, setListingType] = useState<MarketplaceListingType>(
    () => editing?.listingType || "vente"
  );
  const [priceInput, setPriceInput] = useState(() =>
    typeof editing?.priceDA === "number" ? String(editing.priceDA) : ""
  );
  const [description, setDescription] = useState(
    () => editing?.description || ""
  );
  const [categories, setCategories] = useState<MarketplaceCategoryId[]>(
    () => editing?.categories || ["dresses_outfits"]
  );
  const [wilaya, setWilaya] = useState(() => editing?.wilaya || "Alger");
  const [commune, setCommune] = useState(() => editing?.commune || "");
  const [address, setAddress] = useState(() => editing?.address || "");
  const [phone, setPhone] = useState(() => editing?.phone || "");
  const [whatsapp, setWhatsapp] = useState(() => editing?.whatsapp || "");
  const [email, setEmail] = useState(() => editing?.email || "");
  const [website, setWebsite] = useState(() => editing?.website || "");
  const [openingHours, setOpeningHours] = useState(
    () => editing?.openingHours || ""
  );
  const [lat, setLat] = useState(() => editing?.lat ?? initialCoords.lat);
  const [lng, setLng] = useState(() => editing?.lng ?? initialCoords.lng);
  const [photos, setPhotos] = useState<string[]>(() => editing?.photos || []);
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const toggleCategory = (catId: MarketplaceCategoryId) => {
    setCategories((prev) => {
      if (prev.includes(catId)) {
        return prev.length > 1 ? prev.filter((c) => c !== catId) : prev;
      }
      return [...prev, catId];
    });
  };

  const handleWilayaCenter = (selectedWilayaName: string) => {
    setWilaya(selectedWilayaName);
    const match = ALGERIA_WILAYAS.find((w) => w.nameFr === selectedWilayaName);
    if (match) {
      setLat(match.lat);
      setLng(match.lng);
    }
  };

  const handleUseGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setLat(Number(pos.coords.latitude.toFixed(6)));
      setLng(Number(pos.coords.longitude.toFixed(6)));
    });
  };

  const handleAddPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const dataUrl = await resizeImageFileToDataUrl(file, 800, 0.8);
      setPhotos((prev) => [...prev.slice(0, 5), dataUrl]);
    } catch {
      // Ignore invalid image
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    const cleanWilaya = wilaya.trim() || "Alger";
    const cleanCommune = commune.trim();
    const resolvedAddress =
      address.trim() || [cleanCommune, cleanWilaya].filter(Boolean).join(", ");

    if (
      !name.trim() ||
      !resolvedAddress ||
      !phone.trim() ||
      categories.length === 0 ||
      saving
    ) {
      setFormError(copy.seller.validationError);
      return;
    }

    const numericPrice = priceInput.trim()
      ? Math.max(0, Math.round(Number(priceInput)))
      : undefined;

    setSaving(true);
    const now = new Date().toISOString();
    const payload: FarhatiRegisteredBusiness = {
      id:
        editing?.id ||
        `farhati_biz_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ownerAccountId: data.session?.accountId || "guest",
      name: name.trim(),
      sellerName: sellerName.trim() || undefined,
      listingType,
      priceDA:
        numericPrice !== undefined && Number.isFinite(numericPrice)
          ? numericPrice
          : undefined,
      description: description.trim(),
      categories,
      wilaya: cleanWilaya,
      commune: cleanCommune || undefined,
      address: resolvedAddress,
      lat: Number(lat) || 36.7538,
      lng: Number(lng) || 3.0588,
      phone: phone.trim(),
      whatsapp: whatsapp.trim() || undefined,
      email: email.trim() || undefined,
      website: website.trim() || undefined,
      openingHours: openingHours.trim() || undefined,
      photos,
      verified: true,
      createdAt: editing?.createdAt || now,
      updatedAt: now,
    };

    try {
      const endpoint = editing
        ? apiUrl(`/api/marketplace/businesses/${encodeURIComponent(editing.id)}`)
        : apiUrl("/api/marketplace/businesses");
      const res = await fetch(endpoint, {
        method: editing ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          business?: FarhatiRegisteredBusiness;
        };
        if (json.business) {
          upsertMarketplaceBusiness(json.business);
          onSaved(json.business);
          setSaving(false);
          onClose();
          return;
        }
      }
    } catch {
      // Offline / Capacitor fallback below
    }

    upsertMarketplaceBusiness(payload);
    onSaved(payload);
    setSaving(false);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2B352C]/45 backdrop-blur-[2px] sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[390px] max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FFFDF9] border border-[var(--farhati-card-border)] px-4 sm:px-5 pt-4 pb-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3" />
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="font-display text-[20px] font-bold text-[var(--farhati-ink)]">
            {editing
              ? copy.seller.editBusinessTitle
              : copy.seller.newBusinessTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[#F5EAE7] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <div>
            <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
              {copy.seller.nameLabel} *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full h-10 px-3.5 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13px]"
            />
          </div>

          {/* Type: Vente / Location / Service */}
          <div>
            <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1.5">
              {copy.seller.listingTypeLabel} *
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(["vente", "location", "service"] as const).map((t) => {
                const selected = listingType === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setListingType(t)}
                    className={`h-9 rounded-xl text-[12px] font-semibold border cursor-pointer transition-colors ${
                      selected
                        ? "bg-[#355B46] text-white border-[#355B46]"
                        : "bg-[#FAF8F2] text-[var(--farhati-ink)] border-[var(--farhati-card-border)]"
                    }`}
                  >
                    {copy.listingTypes[t]}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Prix en DA & Nom vendeur */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                {copy.seller.priceLabel}
              </label>
              <input
                type="number"
                min={0}
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                placeholder={copy.seller.pricePlaceholder}
                className="w-full h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12.5px] tabular-nums"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                {copy.seller.sellerNameLabel}
              </label>
              <input
                type="text"
                value={sellerName}
                onChange={(e) => setSellerName(e.target.value)}
                className="w-full h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12.5px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1.5">
              {copy.seller.categoriesLabel} *
            </label>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-1">
              {MARKETPLACE_CATEGORIES.map((c) => {
                const selected = categories.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleCategory(c.id)}
                    className={`h-7 px-2.5 rounded-full text-[11px] font-semibold border cursor-pointer ${
                      selected
                        ? "bg-[#355B46] text-white border-[#355B46]"
                        : "bg-[#FAF8F2] text-[var(--farhati-ink)] border-[var(--farhati-card-border)]"
                    }`}
                  >
                    {c.labels[lang]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                {copy.seller.wilayaLabel} *
              </label>
              <select
                value={wilaya}
                onChange={(e) => handleWilayaCenter(e.target.value)}
                className="w-full h-10 px-2.5 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12.5px]"
              >
                {ALGERIA_WILAYAS.map((w) => (
                  <option key={w.code} value={w.nameFr}>
                    {w.code} · {lang === "ar" ? w.nameAr : w.nameFr}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                {copy.seller.communeLabel}
              </label>
              <input
                type="text"
                value={commune}
                onChange={(e) => setCommune(e.target.value)}
                className="w-full h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12.5px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
              {copy.seller.addressLabel}
            </label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder={[commune.trim(), wilaya.trim()].filter(Boolean).join(", ")}
              className="w-full h-10 px-3.5 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[13px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                {copy.seller.phoneLabel} *
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                {copy.seller.whatsappLabel}
              </label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12.5px]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                {copy.seller.emailLabel}
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12.5px]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
                {copy.seller.websiteLabel}
              </label>
              <input
                type="text"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="w-full h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12.5px]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
              {copy.seller.hoursLabel}
            </label>
            <input
              type="text"
              value={openingHours}
              onChange={(e) => setOpeningHours(e.target.value)}
              className="w-full h-10 px-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12.5px]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1">
              {copy.seller.descriptionLabel}
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] text-[12.5px]"
            />
          </div>

          {/* Coordinates */}
          <div className="rounded-2xl bg-[#FAF8F2] border border-[var(--farhati-card-border)] p-3 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11.5px] font-bold text-[var(--farhati-ink)]">
                {copy.seller.coordinatesLabel}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleUseGps}
                  className="h-7 px-2.5 rounded-full bg-[#355B46] text-white text-[10.5px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <LocateFixed className="w-3 h-3" />
                  <span>{copy.seller.useGpsCoordsBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleWilayaCenter(wilaya)}
                  className="h-7 px-2.5 rounded-full bg-white border border-[var(--farhati-card-border)] text-[10.5px] font-semibold text-[#355B46] inline-flex items-center gap-1 cursor-pointer"
                >
                  <MapPin className="w-3 h-3" />
                  <span>{copy.seller.useWilayaCoordsBtn}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.000001"
                value={lat}
                onChange={(e) => setLat(Number(e.target.value))}
                className="h-8 px-2.5 rounded-xl bg-white border border-[var(--farhati-card-border)] text-[12px] tabular-nums"
              />
              <input
                type="number"
                step="0.000001"
                value={lng}
                onChange={(e) => setLng(Number(e.target.value))}
                className="h-8 px-2.5 rounded-xl bg-white border border-[var(--farhati-card-border)] text-[12px] tabular-nums"
              />
            </div>
          </div>

          {/* Photos Upload */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleAddPhoto}
              className="hidden"
            />
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[12px] font-semibold text-[var(--farhati-ink)]">
                {copy.seller.photosLabel}
              </span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="h-8 px-3 rounded-full bg-[#F5EAE7] border border-[var(--farhati-card-border)] text-[11.5px] font-semibold text-[#355B46] inline-flex items-center gap-1 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" />
                <span>{copy.seller.addPhotoBtn}</span>
              </button>
            </div>
            {photos.length > 0 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {photos.map((src, idx) => (
                  <div key={idx} className="relative w-16 h-16 shrink-0">
                    <img
                      src={src}
                      alt=""
                      className="w-full h-full object-cover rounded-xl border border-[var(--farhati-card-border)]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPhotos((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#9A3434] text-white flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-2.5 h-2.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {formError && (
            <div
              role="alert"
              className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3 py-2 text-[12px] font-medium text-[#9A3434]"
            >
              {formError}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="farhati-btn-primary w-full h-11 text-[14px] font-semibold cursor-pointer disabled:opacity-60"
          >
            {saving ? "..." : copy.details.confirmActionBtn}
          </button>
        </form>
      </div>
    </div>
  );
}

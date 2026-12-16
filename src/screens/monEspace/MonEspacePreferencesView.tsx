import React, { useState } from "react";
import {
  ArrowLeft,
  Check,
  Lightbulb,
  Lock,
  Pencil,
  Plus,
  X,
} from "lucide-react";
import {
  FarhatiBlushHeader,
  FarhatiBlushIconButton,
  FarhatiBlushSurface,
} from "../../components/FarhatiBlushUI";
import { Modal } from "../../components/Modal";
import { useMonEspace } from "../../store/monEspaceContext";
import type { MonEspacePreferences } from "../../types/monEspace";

const COLOR_OPTIONS: Array<{ hex: string; name: string }> = [
  { hex: "#334A34", name: "Vert forêt" },
  { hex: "#E8B4B8", name: "Rose poudré" },
  { hex: "#7A9175", name: "Vert sauge" },
  { hex: "#F5ECE0", name: "Crème ivoire" },
  { hex: "#C9A35A", name: "Or doux" },
  { hex: "#D6B7A4", name: "Nude champagne" },
  { hex: "#B9A5C8", name: "Lavande douce" },
  { hex: "#2B352C", name: "Émeraude sombre" },
];

const STYLE_OPTIONS = [
  "Moderne",
  "Classique",
  "Romantique",
  "Traditionnel",
  "Bohème",
];

const SIZE_OPTIONS: Array<MonEspacePreferences["approximateSize"]> = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
];

export function MonEspacePreferencesView({ onBack }: { onBack: () => void }) {
  const { vaultData, lockNow, updatePreferences } = useMonEspace();
  const prefs = vaultData?.preferences;

  const [colorModalOpen, setColorModalOpen] = useState(false);
  const [sizeModalOpen, setSizeModalOpen] = useState(false);
  const [tagModalOpen, setTagModalOpen] = useState(false);

  const [shoeSizeInput, setShoeSizeInput] = useState(prefs?.shoeSize || "38");
  const [dressNotesInput, setDressNotesInput] = useState(prefs?.dressNotes || "");
  const [additionalNotesInput, setAdditionalNotesInput] = useState(
    prefs?.additionalNotes || ""
  );
  const [newTag, setNewTag] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  if (!prefs) return null;

  const flashSaved = () => {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const toggleColor = async (hex: string) => {
    const exists = prefs.favoriteColors.includes(hex);
    const next = exists
      ? prefs.favoriteColors.filter((c) => c !== hex)
      : [...prefs.favoriteColors, hex];
    await updatePreferences({ favoriteColors: next });
    flashSaved();
  };

  const selectStyle = async (style: string) => {
    await updatePreferences({ style });
    flashSaved();
  };

  const selectSize = async (
    approximateSize: MonEspacePreferences["approximateSize"]
  ) => {
    await updatePreferences({ approximateSize });
    flashSaved();
  };

  const removeTag = async (tag: string) => {
    await updatePreferences({
      clothingPreferences: prefs.clothingPreferences.filter((t) => t !== tag),
    });
    flashSaved();
  };

  const handleAddTag = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newTag.trim();
    if (!clean) return;
    if (!prefs.clothingPreferences.includes(clean)) {
      await updatePreferences({
        clothingPreferences: [...prefs.clothingPreferences, clean],
      });
    }
    setNewTag("");
    setTagModalOpen(false);
    flashSaved();
  };

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    await updatePreferences({
      shoeSize: shoeSizeInput.trim(),
      dressNotes: dressNotesInput.trim(),
      additionalNotes: additionalNotesInput.trim(),
    });
    setSizeModalOpen(false);
    flashSaved();
  };

  return (
    <FarhatiBlushSurface className="pb-4">
      <div className="relative z-10 space-y-4">
        {/* Top Bar */}
        <FarhatiBlushHeader
          title="Mes Préférences"
          onBack={onBack}
          backAriaLabel="Retour à Mon Espace"
          rightSlot={
            <FarhatiBlushIconButton
              onClick={lockNow}
              ariaLabel="Verrouiller Mon Espace"
            >
              <Lock className="w-4 h-4" />
            </FarhatiBlushIconButton>
          }
        />

        <div className="text-center">
          <p className="font-display italic text-[16.5px] text-[var(--farhati-ink)] leading-snug px-4">
            Personnalisez votre expérience
            <br />
            et enregistrez vos goûts ♡
          </p>
          {savedNotice && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--farhati-forest)] mt-1">
              <Check className="w-3.5 h-3.5" />
              Enregistré dans votre espace privé
            </span>
          )}
        </div>

        {/* Section 1: Mes couleurs préférées */}
        <section className="farhati-blush-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[14.5px] font-semibold text-[#222D23]">
              Mes couleurs préférées
            </h2>
            <button
              type="button"
              onClick={() => setColorModalOpen(true)}
              aria-label="Modifier mes couleurs"
              className="w-8 h-8 rounded-full bg-[#FAF1EC] flex items-center justify-center text-[#334A34] cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {prefs.favoriteColors.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => setColorModalOpen(true)}
                aria-label={`Couleur ${hex}`}
                className="w-9 h-9 rounded-full border-2 border-[#FFFDF9] ring-1 ring-[#D8C7B8] shadow-xs cursor-pointer"
                style={{ backgroundColor: hex }}
              />
            ))}
            <button
              type="button"
              onClick={() => setColorModalOpen(true)}
              aria-label="Ajouter une couleur"
              className="w-9 h-9 rounded-full border border-dashed border-[#B7A698] flex items-center justify-center text-[#5A6559] hover:bg-[#FAF1EC] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* Section 2: Mon style */}
        <section className="farhati-blush-card p-4 space-y-2.5">
          <h2 className="text-[14.5px] font-semibold text-[#222D23]">
            Mon style
          </h2>
          <div className="flex flex-wrap gap-2">
            {STYLE_OPTIONS.map((style) => {
              const active = prefs.style === style;
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => void selectStyle(style)}
                  className={`min-h-[38px] px-4 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#334A34] text-white shadow-xs"
                      : "bg-[#FAF6EF] border border-[#E5D7CE] text-[#3B463B]"
                  }`}
                >
                  {style}
                </button>
              );
            })}
          </div>
        </section>

        {/* Section 3: Mes tailles (approximatives) */}
        <section className="farhati-blush-card p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-[14.5px] font-semibold text-[#222D23]">
              Mes tailles (approximatives)
            </h2>
            <button
              type="button"
              onClick={() => {
                setShoeSizeInput(prefs.shoeSize);
                setDressNotesInput(prefs.dressNotes);
                setAdditionalNotesInput(prefs.additionalNotes);
                setSizeModalOpen(true);
              }}
              aria-label="Modifier mes tailles et informations"
              className="w-8 h-8 rounded-full bg-[#FAF1EC] flex items-center justify-center text-[#334A34] cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {SIZE_OPTIONS.map((size) => {
              const active = prefs.approximateSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => void selectSize(size)}
                  className={`min-w-[42px] h-[36px] px-3 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#334A34] text-white shadow-xs"
                      : "bg-[#FAF6EF] border border-[#E5D7CE] text-[#3B463B]"
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>

          <div className="pt-1 text-xs text-[#556055] space-y-1">
            {prefs.shoeSize && (
              <div>
                <span className="font-semibold text-[#334A34]">Pointure :</span>{" "}
                {prefs.shoeSize}
              </div>
            )}
            {prefs.dressNotes && (
              <div>
                <span className="font-semibold text-[#334A34]">
                  Préférences vestimentaires :
                </span>{" "}
                {prefs.dressNotes}
              </div>
            )}
          </div>
        </section>

        {/* Section 4: Préférences vestimentaires & mots-clés */}
        <section className="farhati-blush-card p-4 space-y-2.5">
          <h2 className="text-[14.5px] font-semibold text-[#222D23]">
            Mes préférences vestimentaires
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            {prefs.clothingPreferences.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF6EF] border border-[#E5D7CE] text-xs font-medium text-[#2B352C]"
              >
                <span>{tag}</span>
                <button
                  type="button"
                  onClick={() => void removeTag(tag)}
                  aria-label={`Supprimer ${tag}`}
                  className="text-[#7A8479] hover:text-[#9B3B46] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
            <button
              type="button"
              onClick={() => setTagModalOpen(true)}
              aria-label="Ajouter une préférence"
              className="w-8 h-8 rounded-full bg-[#FAF6EF] border border-[#E5D7CE] flex items-center justify-center text-[#334A34] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {prefs.additionalNotes && (
            <p className="text-xs text-[#5A6559] pt-1 leading-relaxed">
              {prefs.additionalNotes}
            </p>
          )}
        </section>

        {/* Soft Blush Hint Card matching Bottom-1 Mockup */}
        <div className="rounded-[18px] bg-[#FBECEE] border border-[#F0D4D8] p-3.5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#FFFDF9] flex items-center justify-center text-[#C9A35A] shrink-0">
            <Lightbulb className="w-4 h-4" />
          </div>
          <p className="text-xs text-[#3B463B] leading-snug">
            Ces préférences restent privées dans votre espace et vous aident à garder tous vos choix de style sous la main ♡
          </p>
        </div>
      </div>

      {/* Colors Modal */}
      <Modal
        open={colorModalOpen}
        onClose={() => setColorModalOpen(false)}
        title="Mes couleurs préférées"
      >
        <div className="space-y-4">
          <p className="text-xs text-[#5A6559]">
            Sélectionnez les teintes qui inspirent votre mariage et vos tenues.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            {COLOR_OPTIONS.map((opt) => {
              const selected = prefs.favoriteColors.includes(opt.hex);
              return (
                <button
                  key={opt.hex}
                  type="button"
                  onClick={() => void toggleColor(opt.hex)}
                  className={`min-h-[44px] px-3 rounded-2xl border flex items-center gap-2.5 text-start cursor-pointer ${
                    selected
                      ? "bg-[#EEF3EC] border-[#334A34] text-[#222D23]"
                      : "bg-[#FAF6EF] border-[#E5D7CE] text-[#5A6559]"
                  }`}
                >
                  <span
                    className="w-6 h-6 rounded-full border border-[#D4C5B6] shrink-0"
                    style={{ backgroundColor: opt.hex }}
                  />
                  <span className="text-xs font-semibold flex-1 truncate">
                    {opt.name}
                  </span>
                  {selected && <Check className="w-4 h-4 text-[#334A34]" />}
                </button>
              );
            })}
          </div>
        </div>
      </Modal>

      {/* Sizes & Clothing Notes Modal */}
      <Modal
        open={sizeModalOpen}
        onClose={() => setSizeModalOpen(false)}
        title="Tailles & informations utiles"
      >
        <form onSubmit={handleSaveDetails} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Pointure
            </label>
            <input
              type="text"
              value={shoeSizeInput}
              onChange={(e) => setShoeSizeInput(e.target.value)}
              placeholder="Ex. 38"
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Coupes & préférences vestimentaires
            </label>
            <textarea
              rows={3}
              value={dressNotesInput}
              onChange={(e) => setDressNotesInput(e.target.value)}
              placeholder="Ex. Manches longues, coupe fluide, tissus respirants..."
              className="w-full p-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Informations complémentaires
            </label>
            <textarea
              rows={3}
              value={additionalNotesInput}
              onChange={(e) => setAdditionalNotesInput(e.target.value)}
              placeholder="Mesures détaillées, matières aimées..."
              className="w-full p-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setSizeModalOpen(false)}
              className="min-h-[44px] px-5 rounded-full border border-[#DFD4C3] text-sm font-medium text-[#5A6559] cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-full bg-[#334A34] text-white text-sm font-medium cursor-pointer"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Preference Tag Modal */}
      <Modal
        open={tagModalOpen}
        onClose={() => setTagModalOpen(false)}
        title="Ajouter une préférence"
      >
        <form onSubmit={handleAddTag} className="space-y-4">
          <input
            type="text"
            required
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            placeholder="Ex. Modestie, Satin, Dentelle..."
            className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
          />
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => setTagModalOpen(false)}
              className="min-h-[44px] px-5 rounded-full border border-[#DFD4C3] text-sm font-medium text-[#5A6559] cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-full bg-[#334A34] text-white text-sm font-medium cursor-pointer"
            >
              Ajouter
            </button>
          </div>
        </form>
      </Modal>
    </FarhatiBlushSurface>
  );
}

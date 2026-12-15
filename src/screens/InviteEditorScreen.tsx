import React, { useRef, useState } from "react";
import {
  AlertCircle,
  Camera,
  CheckSquare,
  ChevronDown,
  ChevronLeft,
  Minus,
  Phone,
  Plus,
  Save,
  User,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import { ProfileAvatarBotanicalFrame } from "../components/ProfilArtwork";
import type { RouteScreenProps } from "../routes";
import {
  FIXED_TABLE_CAPACITY,
  type GuestCategory,
  type GuestStatus,
  useFarhatiStore,
} from "../store/farhatiStore";
import {
  GUEST_CATEGORY_OPTIONS,
  GUEST_STATUS_OPTIONS,
  resizeGuestImageFile,
} from "../utils/guestHelpers";

interface FieldErrors {
  lastName?: string;
  firstName?: string;
  phone?: string;
  tableId?: string;
}

export function InviteEditorScreen({ navigate }: RouteScreenProps) {
  const {
    data,
    activeGuestId,
    setActiveGuestId,
    addGuest,
    updateGuest,
    addTable,
    getTableOccupiedSeats,
  } = useFarhatiStore();

  const editingGuest = activeGuestId
    ? data.invites.find((g) => g.id === activeGuestId) || null
    : null;

  const [lastName, setLastName] = useState(() => editingGuest?.lastName || "");
  const [firstName, setFirstName] = useState(
    () => editingGuest?.firstName || ""
  );
  const [phone, setPhone] = useState(() => editingGuest?.phone || "");
  const [category, setCategory] = useState<GuestCategory>(
    () => editingGuest?.category || "famille"
  );
  const [status, setStatus] = useState<GuestStatus>(
    () => editingGuest?.status || "confirme"
  );
  const [companions, setCompanions] = useState<number>(
    () => editingGuest?.companions ?? 0
  );
  const [tableId, setTableId] = useState<string>(
    () => editingGuest?.tableId || ""
  );
  const [photo, setPhoto] = useState<string>(() => editingGuest?.photo || "");

  const [errors, setErrors] = useState<FieldErrors>({});
  const [photoError, setPhotoError] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Quick table creation modal state (preserves unsaved guest fields)
  const [isQuickTableOpen, setIsQuickTableOpen] = useState(false);
  const [quickTableName, setQuickTableName] = useState("");
  const [quickTableError, setQuickTableError] = useState("");

  const handleBack = () => {
    setActiveGuestId(null);
    navigate("invites");
  };

  const clearError = (field: keyof FieldErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setPhotoError("");
    try {
      const resized = await resizeGuestImageFile(file);
      setPhoto(resized);
    } catch {
      setPhotoError("Impossible de charger cette photo.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: FieldErrors = {};

    if (!lastName.trim()) {
      nextErrors.lastName = "Veuillez entrer le nom.";
    }
    if (!firstName.trim()) {
      nextErrors.firstName = "Veuillez entrer le prénom.";
    }
    if (!phone.trim()) {
      nextErrors.phone = "Veuillez entrer le numéro de téléphone.";
    }

    if (tableId) {
      const targetTable = data.tables.find((t) => t.id === tableId);
      if (targetTable) {
        const occupied = getTableOccupiedSeats(
          tableId,
          editingGuest ? editingGuest.id : undefined
        );
        const needed = 1 + Math.max(0, companions);
        if (needed > FIXED_TABLE_CAPACITY) {
          nextErrors.tableId = `Un invité et ses accompagnants (${needed} personnes) dépassent la capacité maximale de ${FIXED_TABLE_CAPACITY} personnes par table.`;
        } else if (occupied + needed > FIXED_TABLE_CAPACITY) {
          const remaining = Math.max(0, FIXED_TABLE_CAPACITY - occupied);
          nextErrors.tableId =
            remaining === 0
              ? `"${targetTable.name}" est une table complète (${FIXED_TABLE_CAPACITY}/${FIXED_TABLE_CAPACITY}).`
              : `Capacité dépassée pour "${targetTable.name}" : ${remaining} place${remaining > 1 ? "s" : ""} restante${remaining > 1 ? "s" : ""} sur ${FIXED_TABLE_CAPACITY} (${needed} requise${needed > 1 ? "s" : ""}).`;
        }
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const res = editingGuest
      ? updateGuest(editingGuest.id, {
          lastName,
          firstName,
          phone,
          category,
          status,
          companions,
          tableId,
          photo: photo || undefined,
        })
      : addGuest({
          lastName,
          firstName,
          phone,
          category,
          status,
          companions,
          tableId,
          photo: photo || undefined,
        });

    if (!res.ok) {
      setErrors({ tableId: res.error });
      return;
    }

    setActiveGuestId(null);
    navigate("invites");
  };

  return (
    <main className="min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center sm:py-4 sm:px-4">
      <section
        aria-label={editingGuest ? "Modifier l'invité" : "Ajouter un invité"}
        className="relative w-full h-[100dvh] sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_72px_-20px_rgba(110,72,78,0.20)] sm:border sm:border-[var(--farhati-card-border)] farhati-blush-bg flex flex-col"
      >
        <FloralDecor variant="default" />

        {/* Header */}
        <header className="relative z-10 px-4 pt-3 pb-1 shrink-0 flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Retour à la liste des invités"
            className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" strokeWidth={1.9} />
          </button>

          <h1 className="font-display text-[24px] font-semibold text-[var(--farhati-ink)] tracking-tight text-center leading-none">
            {editingGuest ? "Modifier l'invité" : "Ajouter un invité"}
          </h1>

          <span className="w-10" aria-hidden="true" />
        </header>

        {/* Scrollable Form */}
        <div className="relative z-10 flex-1 overflow-y-auto px-4 pt-1 pb-6">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-3.5"
          >
            {/* Avatar Picker inside Botanical Frame */}
            <div className="flex flex-col items-center">
              <ProfileAvatarBotanicalFrame>
                <div className="relative">
                  <div className="w-[92px] h-[92px] rounded-full bg-[#EFE0DE] border-[2.5px] border-[#E6D4C2] shadow-sm overflow-hidden flex items-center justify-center">
                    {photo ? (
                      <img
                        src={photo}
                        alt="Photo de l'invité"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User
                        className="w-11 h-11 text-[#6F6058]"
                        strokeWidth={1.6}
                      />
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    aria-label="Choisir une photo pour l'invité"
                    className="absolute -bottom-0.5 -right-0.5 w-8 h-8 rounded-full bg-[#4A403A] text-white border-2 border-[#FFF9F9] flex items-center justify-center shadow-sm hover:scale-105 transition-transform cursor-pointer"
                  >
                    <Camera className="w-4 h-4" strokeWidth={2} />
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </div>
              </ProfileAvatarBotanicalFrame>

              {photo && (
                <button
                  type="button"
                  onClick={() => setPhoto("")}
                  className="mt-1 text-[11.5px] font-medium text-[var(--farhati-error)] hover:underline cursor-pointer"
                >
                  Retirer la photo
                </button>
              )}
              {photoError && (
                <p className="mt-1 text-[11.5px] font-medium text-[var(--farhati-error)]">
                  {photoError}
                </p>
              )}
            </div>

            {/* Required Fields: Nom, Prénom, Téléphone */}
            <div className="flex flex-col gap-2.5">
              {/* Nom * */}
              <div>
                <div
                  className={`farhati-blush-card px-3.5 py-2.5 flex items-center gap-3 transition-colors ${
                    errors.lastName
                      ? "border-[var(--farhati-error)]"
                      : "focus-within:border-[var(--farhati-forest)]"
                  }`}
                >
                  <User
                    className="w-[18px] h-[18px] text-[var(--farhati-ink)] shrink-0"
                    strokeWidth={1.85}
                  />
                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor="guest-lastname"
                      className="block text-[12px] font-semibold text-[var(--farhati-ink)] leading-tight"
                    >
                      Nom <span className="text-[var(--farhati-error)]">*</span>
                    </label>
                    <input
                      id="guest-lastname"
                      type="text"
                      value={lastName}
                      onChange={(e) => {
                        setLastName(e.target.value);
                        clearError("lastName");
                      }}
                      placeholder="Entrez le nom"
                      className="w-full bg-transparent text-[13.5px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)]/75 focus:outline-none mt-0.5"
                    />
                  </div>
                </div>
                {errors.lastName && (
                  <p className="mt-1 px-1 text-[11.5px] font-medium text-[var(--farhati-error)]">
                    {errors.lastName}
                  </p>
                )}
              </div>

              {/* Prénom * */}
              <div>
                <div
                  className={`farhati-blush-card px-3.5 py-2.5 flex items-center gap-3 transition-colors ${
                    errors.firstName
                      ? "border-[var(--farhati-error)]"
                      : "focus-within:border-[var(--farhati-forest)]"
                  }`}
                >
                  <User
                    className="w-[18px] h-[18px] text-[var(--farhati-ink)] shrink-0"
                    strokeWidth={1.85}
                  />
                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor="guest-firstname"
                      className="block text-[12px] font-semibold text-[var(--farhati-ink)] leading-tight"
                    >
                      Prénom{" "}
                      <span className="text-[var(--farhati-error)]">*</span>
                    </label>
                    <input
                      id="guest-firstname"
                      type="text"
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value);
                        clearError("firstName");
                      }}
                      placeholder="Entrez le prénom"
                      className="w-full bg-transparent text-[13.5px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)]/75 focus:outline-none mt-0.5"
                    />
                  </div>
                </div>
                {errors.firstName && (
                  <p className="mt-1 px-1 text-[11.5px] font-medium text-[var(--farhati-error)]">
                    {errors.firstName}
                  </p>
                )}
              </div>

              {/* Téléphone * */}
              <div>
                <div
                  className={`farhati-blush-card px-3.5 py-2.5 flex items-center gap-3 transition-colors ${
                    errors.phone
                      ? "border-[var(--farhati-error)]"
                      : "focus-within:border-[var(--farhati-forest)]"
                  }`}
                >
                  <Phone
                    className="w-[18px] h-[18px] text-[var(--farhati-ink)] shrink-0"
                    strokeWidth={1.85}
                  />
                  <div className="flex-1 min-w-0">
                    <label
                      htmlFor="guest-phone"
                      className="block text-[12px] font-semibold text-[var(--farhati-ink)] leading-tight"
                    >
                      Téléphone{" "}
                      <span className="text-[var(--farhati-error)]">*</span>
                    </label>
                    <input
                      id="guest-phone"
                      type="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        clearError("phone");
                      }}
                      placeholder="Entrez le numéro"
                      className="w-full bg-transparent text-[13.5px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)]/75 focus:outline-none mt-0.5 tabular-nums"
                    />
                  </div>
                </div>
                {errors.phone && (
                  <p className="mt-1 px-1 text-[11.5px] font-medium text-[var(--farhati-error)]">
                    {errors.phone}
                  </p>
                )}
              </div>
            </div>

            {/* Catégorie */}
            <div>
              <div className="flex items-center gap-2 mb-2 px-0.5">
                <Users
                  className="w-4 h-4 text-[var(--farhati-forest)]"
                  strokeWidth={1.9}
                />
                <span className="text-[13px] font-semibold text-[var(--farhati-ink)]">
                  Catégorie
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {GUEST_CATEGORY_OPTIONS.map((opt) => {
                  const isActive = category === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCategory(opt.id)}
                      aria-pressed={isActive}
                      className={`h-9 px-2.5 rounded-full text-[12.5px] font-medium transition-all cursor-pointer truncate ${
                        isActive
                          ? "bg-[var(--farhati-forest)] text-[var(--farhati-on-primary)] shadow-xs"
                          : "bg-[#FFF9F9]/90 border border-[var(--farhati-card-border)] text-[var(--farhati-ink)] hover:bg-white"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Statut de présence */}
            <div>
              <div className="flex items-center gap-2 mb-2 px-0.5">
                <CheckSquare
                  className="w-4 h-4 text-[var(--farhati-forest)]"
                  strokeWidth={1.9}
                />
                <span className="text-[13px] font-semibold text-[var(--farhati-ink)]">
                  Statut de présence
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {GUEST_STATUS_OPTIONS.map((opt) => {
                  const isActive = status === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setStatus(opt.id)}
                      aria-pressed={isActive}
                      className={`h-9 px-2 rounded-full text-[12.5px] font-medium transition-all cursor-pointer ${
                        isActive
                          ? "bg-[var(--farhati-forest)] text-[var(--farhati-on-primary)] shadow-xs"
                          : "bg-[#FFF9F9]/90 border border-[var(--farhati-card-border)] text-[var(--farhati-ink)] hover:bg-white"
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Nombre d'accompagnants */}
            <div>
              <div className="flex items-center gap-2 mb-2 px-0.5">
                <Users
                  className="w-4 h-4 text-[var(--farhati-forest)]"
                  strokeWidth={1.9}
                />
                <span className="text-[13px] font-semibold text-[var(--farhati-ink)]">
                  Nombre d&apos;accompagnants
                </span>
              </div>
              <div className="flex justify-center">
                <div className="inline-flex items-center gap-4 px-2 py-1.5 rounded-full bg-[#FFF9F9]/92 border border-[var(--farhati-card-border)] shadow-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setCompanions((c) => Math.max(0, c - 1));
                      clearError("tableId");
                    }}
                    disabled={companions <= 0}
                    aria-label="Diminuer le nombre d'accompagnants"
                    className="w-9 h-9 rounded-full bg-[var(--farhati-sage-soft)]/80 text-[var(--farhati-forest)] flex items-center justify-center disabled:opacity-40 hover:bg-[var(--farhati-sage-soft)] transition-colors cursor-pointer"
                  >
                    <Minus className="w-4 h-4" strokeWidth={2.2} />
                  </button>

                  <span
                    aria-live="polite"
                    className="min-w-[28px] text-center text-[16px] font-bold text-[var(--farhati-ink)] tabular-nums"
                  >
                    {companions}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setCompanions((c) => Math.min(20, c + 1));
                      clearError("tableId");
                    }}
                    aria-label="Augmenter le nombre d'accompagnants"
                    className="w-9 h-9 rounded-full bg-[var(--farhati-sage-soft)]/80 text-[var(--farhati-forest)] flex items-center justify-center hover:bg-[var(--farhati-sage-soft)] transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" strokeWidth={2.2} />
                  </button>
                </div>
              </div>
            </div>

            {/* Table assignée */}
            <div>
              <div className="flex items-center justify-between mb-2 px-0.5">
                <div className="flex items-center gap-2">
                  <UtensilsCrossed
                    className="w-4 h-4 text-[var(--farhati-forest)]"
                    strokeWidth={1.9}
                  />
                  <label
                    htmlFor="guest-table"
                    className="text-[13px] font-semibold text-[var(--farhati-ink)]"
                  >
                    Table assignée
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setQuickTableName(`Table ${data.tables.length + 1}`);
                    setQuickTableError("");
                    setIsQuickTableOpen(true);
                  }}
                  className="text-[12px] font-semibold text-[var(--farhati-forest)] hover:underline cursor-pointer"
                >
                  + Nouvelle table
                </button>
              </div>

              <div className="relative">
                <select
                  id="guest-table"
                  value={tableId}
                  onChange={(e) => {
                    setTableId(e.target.value);
                    clearError("tableId");
                  }}
                  className={`w-full h-11 pl-3.5 pr-9 rounded-full bg-[#FFF9F9]/92 border text-[13.5px] text-[var(--farhati-ink)] appearance-none focus:outline-none transition-colors ${
                    errors.tableId
                      ? "border-[var(--farhati-error)]"
                      : "border-[var(--farhati-card-border)] focus:border-[var(--farhati-forest)]"
                  }`}
                >
                  <option value="">Aucune table</option>
                  {data.tables.map((t) => {
                    const occupiedTotal = getTableOccupiedSeats(t.id);
                    const occupiedExcl = getTableOccupiedSeats(
                      t.id,
                      editingGuest ? editingGuest.id : undefined
                    );
                    const needed = 1 + Math.max(0, companions);
                    const remainingTotal = Math.max(
                      0,
                      FIXED_TABLE_CAPACITY - occupiedTotal
                    );
                    const isFull = occupiedTotal >= FIXED_TABLE_CAPACITY;
                    const fits =
                      needed <= FIXED_TABLE_CAPACITY &&
                      occupiedExcl + needed <= FIXED_TABLE_CAPACITY;
                    const isCurrent = editingGuest?.tableId === t.id;

                    return (
                      <option
                        key={t.id}
                        value={t.id}
                        disabled={!isCurrent && !fits}
                      >
                        {t.name} — {occupiedTotal}/{FIXED_TABLE_CAPACITY} (
                        {isFull
                          ? "Table complète"
                          : `${remainingTotal} restante${remainingTotal > 1 ? "s" : ""}`}
                        )
                      </option>
                    );
                  })}
                </select>
                <ChevronDown
                  className="w-4 h-4 text-[var(--farhati-ink-muted)] pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2"
                  strokeWidth={2}
                />
              </div>

              {tableId &&
                (() => {
                  const selectedTable = data.tables.find((t) => t.id === tableId);
                  if (!selectedTable) return null;
                  const occupiedExcl = getTableOccupiedSeats(
                    tableId,
                    editingGuest ? editingGuest.id : undefined
                  );
                  const needed = 1 + Math.max(0, companions);
                  if (occupiedExcl + needed <= FIXED_TABLE_CAPACITY) {
                    return null;
                  }
                  const remaining = Math.max(
                    0,
                    FIXED_TABLE_CAPACITY - occupiedExcl
                  );
                  return (
                    <div className="mt-1.5 px-3 py-2 rounded-2xl bg-[#FCE9C8]/75 border border-[#E6C78A] flex items-start gap-2 text-[12px] font-medium text-[#7B4F14]">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>
                        Attention : {needed} place{needed > 1 ? "s" : ""}{" "}
                        requise{needed > 1 ? "s" : ""}, mais il ne reste que{" "}
                        {remaining} place{remaining > 1 ? "s" : ""} sur{" "}
                        {FIXED_TABLE_CAPACITY} à « {selectedTable.name} ».
                      </span>
                    </div>
                  );
                })()}

              {errors.tableId && (
                <div className="mt-1.5 px-3 py-2 rounded-2xl bg-[var(--farhati-error)]/10 border border-[var(--farhati-error)]/35 flex items-start gap-2 text-[12px] font-medium text-[var(--farhati-error)]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errors.tableId}</span>
                </div>
              )}
            </div>

            {/* Action Buttons: Enregistrer & Annuler */}
            <div className="flex flex-col gap-2.5 pt-2">
              <button
                type="submit"
                className="farhati-btn-primary h-[48px] w-full text-[15px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Save className="w-4 h-4" strokeWidth={2} />
                <span>Enregistrer</span>
              </button>

              <button
                type="button"
                onClick={handleBack}
                className="farhati-btn-secondary h-[46px] w-full text-[14.5px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <X className="w-4 h-4" strokeWidth={2} />
                <span>Annuler</span>
              </button>
            </div>
          </form>
        </div>

        {/* Quick Table Creation Modal */}
        {isQuickTableOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Créer une table"
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2B352C]/35 backdrop-blur-[2px] sm:p-4"
            onClick={() => setIsQuickTableOpen(false)}
          >
            <div
              className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3.5" />
              <div className="flex items-center justify-between mb-3.5">
                <h2 className="font-display text-[21px] font-bold text-[var(--farhati-ink)]">
                  Nouvelle table
                </h2>
                <button
                  type="button"
                  onClick={() => setIsQuickTableOpen(false)}
                  aria-label="Fermer"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-col gap-3.5">
                <div>
                  <label
                    htmlFor="quick-table-name"
                    className="block text-[12.5px] font-semibold text-[var(--farhati-ink)] mb-1.5"
                  >
                    Nom ou numéro de table *
                  </label>
                  <input
                    id="quick-table-name"
                    type="text"
                    value={quickTableName}
                    onChange={(e) => {
                      setQuickTableName(e.target.value);
                      if (quickTableError) setQuickTableError("");
                    }}
                    placeholder="Ex : Table 1, Table Famille..."
                    autoFocus
                    className="w-full h-11 px-3.5 rounded-2xl bg-[var(--farhati-blush-soft)]/50 border border-[var(--farhati-card-border)] text-[14px] text-[var(--farhati-ink)] focus:outline-none focus:border-[var(--farhati-forest)]"
                  />
                </div>

                <div className="px-3.5 py-2.5 rounded-2xl bg-[var(--farhati-sage-soft)]/50 border border-[var(--farhati-card-border)] flex items-center justify-between text-[13px]">
                  <span className="font-medium text-[var(--farhati-ink)]">
                    Capacité maximale
                  </span>
                  <span className="font-bold text-[var(--farhati-forest)] tabular-nums">
                    {FIXED_TABLE_CAPACITY} personnes / table
                  </span>
                </div>

                {quickTableError && (
                  <p className="text-[12px] font-medium text-[var(--farhati-error)]">
                    {quickTableError}
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const res = addTable({
                      name: quickTableName,
                    });
                    if (!res.ok) {
                      setQuickTableError(res.error);
                      return;
                    }
                    setTableId(res.table.id);
                    clearError("tableId");
                    setIsQuickTableOpen(false);
                  }}
                  className="farhati-btn-primary h-11 w-full text-[14.5px] font-medium mt-1 cursor-pointer"
                >
                  Créer et sélectionner
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

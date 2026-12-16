import React, { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  CalendarDays,
  Camera,
  ChevronRight,
  Lock,
  Pencil,
  Settings,
  X,
} from "lucide-react";
import {
  FarhatiBlushHeader,
  FarhatiBlushIconButton,
  FarhatiBlushSurface,
} from "../components/FarhatiBlushUI";
import { Modal } from "../components/Modal";
import { MonEspaceSectionTileIcon } from "../components/MonEspaceArtwork";
import type { RouteScreenProps } from "../routes";
import { useMonEspace } from "../store/monEspaceContext";
import { compressImageFile } from "../utils/monEspaceSecurity";
import { MonEspaceInspirationsView } from "./monEspace/MonEspaceInspirationsView";
import { MonEspaceJournalView } from "./monEspace/MonEspaceJournalView";
import { MonEspaceLockView } from "./monEspace/MonEspaceLockView";
import {
  MonEspaceMemoriesView,
  MonEspacePrivateNotesView,
} from "./monEspace/MonEspaceNotesMemoriesView";
import { MonEspacePreferencesView } from "./monEspace/MonEspacePreferencesView";
import { MonEspaceSettingsView } from "./monEspace/MonEspaceSettingsView";

type MonEspaceSubRoute =
  | "dashboard"
  | "journal"
  | "inspirations"
  | "preferences"
  | "notes"
  | "souvenirs"
  | "parametres";

function formatWeddingDateFr(isoDate: string): string {
  if (!isoDate) return "Date à définir";
  const parsed = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

function getInitials(firstName: string, lastName: string): string {
  const a = firstName.trim().charAt(0).toUpperCase();
  const b = lastName.trim().charAt(0).toUpperCase();
  return `${a}${b}` || "FA";
}

export function MonEspaceScreen({ navigate }: RouteScreenProps) {
  const { isLocked, meta, vaultData, lockNow, updateProfile } = useMonEspace();
  const [subRoute, setSubRoute] = useState<MonEspaceSubRoute>("dashboard");
  const [profileModalOpen, setProfileModalOpen] = useState(false);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [weddingDate, setWeddingDate] = useState("");
  const [welcomeMessage, setWelcomeMessage] = useState("");
  const [avatarPhoto, setAvatarPhoto] = useState("");
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const avatarInputRef = useRef<HTMLInputElement | null>(null);

  const lockOnExitRef = useRef(meta?.lockOnExit ?? true);
  useEffect(() => {
    lockOnExitRef.current = meta?.lockOnExit ?? true;
  }, [meta?.lockOnExit]);

  // Immediately lock Mon Espace when leaving the module if enabled
  useEffect(() => {
    return () => {
      if (lockOnExitRef.current) {
        lockNow();
      }
    };
  }, [lockNow]);

  // Reset sub-screen to dashboard whenever vault locks
  useEffect(() => {
    if (isLocked) {
      setSubRoute("dashboard");
    }
  }, [isLocked]);

  const handleExitModule = () => {
    if (meta?.lockOnExit ?? true) {
      lockNow();
    }
    navigate("plus");
  };

  if (isLocked || !vaultData) {
    return <MonEspaceLockView onExit={handleExitModule} />;
  }

  if (subRoute === "journal") {
    return <MonEspaceJournalView onBack={() => setSubRoute("dashboard")} />;
  }
  if (subRoute === "inspirations") {
    return (
      <MonEspaceInspirationsView onBack={() => setSubRoute("dashboard")} />
    );
  }
  if (subRoute === "preferences") {
    return (
      <MonEspacePreferencesView onBack={() => setSubRoute("dashboard")} />
    );
  }
  if (subRoute === "notes") {
    return (
      <MonEspacePrivateNotesView onBack={() => setSubRoute("dashboard")} />
    );
  }
  if (subRoute === "souvenirs") {
    return <MonEspaceMemoriesView onBack={() => setSubRoute("dashboard")} />;
  }
  if (subRoute === "parametres") {
    return <MonEspaceSettingsView onBack={() => setSubRoute("dashboard")} />;
  }

  const { profile } = vaultData;
  const fullName =
    `${profile.firstName} ${profile.lastName}`.trim() || "Mon Profil";
  const initials = getInitials(profile.firstName, profile.lastName);

  const openProfileEditor = () => {
    setFirstName(profile.firstName);
    setLastName(profile.lastName);
    setWeddingDate(profile.weddingDate);
    setWelcomeMessage(profile.welcomeMessage);
    setAvatarPhoto(profile.avatarPhoto || "");
    setAvatarError(null);
    setProfileModalOpen(true);
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file, 480, 0.8);
      setAvatarPhoto(compressed);
      setAvatarError(null);
    } catch (err) {
      setAvatarError(
        err instanceof Error ? err.message : "Impossible d'importer la photo."
      );
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({
      firstName: firstName.trim() || profile.firstName,
      lastName: lastName.trim(),
      weddingDate,
      welcomeMessage:
        welcomeMessage.trim() ||
        "Un endroit rien qu'à vous pour rêver, planifier et vous souvenir...",
      avatarPhoto: avatarPhoto || undefined,
    });
    setProfileModalOpen(false);
  };

  const sections: Array<{
    id: Exclude<MonEspaceSubRoute, "dashboard" | "parametres">;
    tile: "journal" | "inspirations" | "preferences" | "notes" | "souvenirs";
    title: string;
    subtitle: string;
    metaText: string;
  }> = [
    {
      id: "journal",
      tile: "journal",
      title: "Mon Journal",
      subtitle: "Mes pensées et mes émotions",
      metaText: `${vaultData.journal.length} entrée${vaultData.journal.length > 1 ? "s" : ""}`,
    },
    {
      id: "inspirations",
      tile: "inspirations",
      title: "Mes Inspirations",
      subtitle: "Idées, tendances et coups de cœur",
      metaText: `${vaultData.inspirations.length} idée${vaultData.inspirations.length > 1 ? "s" : ""}`,
    },
    {
      id: "preferences",
      tile: "preferences",
      title: "Mes Préférences",
      subtitle: "Vos goûts et vos choix",
      metaText: vaultData.preferences.style || "Personnalisé",
    },
    {
      id: "notes",
      tile: "notes",
      title: "Mes Notes privées",
      subtitle: "Vos notes en toute confidentialité",
      metaText: `${vaultData.privateNotes.length} note${vaultData.privateNotes.length > 1 ? "s" : ""}`,
    },
    {
      id: "souvenirs",
      tile: "souvenirs",
      title: "Mes Souvenirs",
      subtitle: "Vos moments précieux",
      metaText: `${vaultData.memories.length} souvenir${vaultData.memories.length > 1 ? "s" : ""}`,
    },
  ];

  return (
    <FarhatiBlushSurface className="pb-4">
      <div className="relative z-10 space-y-3.5">
        {/* Top Header matching Accueil's circular blush controls */}
        <FarhatiBlushHeader
          title="Mon Espace"
          onBack={handleExitModule}
          backAriaLabel="Quitter Mon Espace"
          rightSlot={
            <>
              <FarhatiBlushIconButton
                onClick={lockNow}
                ariaLabel="Verrouiller immédiatement"
              >
                <Lock className="w-4 h-4" />
              </FarhatiBlushIconButton>
              <FarhatiBlushIconButton
                onClick={() => setSubRoute("parametres")}
                ariaLabel="Paramètres de confidentialité"
              >
                <Settings className="w-4 h-4" />
              </FarhatiBlushIconButton>
            </>
          }
        />

        {/* Bride Profile Header aligned with Accueil avatar frame */}
        <div className="flex flex-col items-center text-center pt-0.5">
          <div className="relative">
            {profile.avatarPhoto ? (
              <img
                src={profile.avatarPhoto}
                alt={fullName}
                className="w-[74px] h-[74px] rounded-full object-cover border-2 border-[#FFFDFC] shadow-[0_8px_18px_-6px_rgba(120,74,80,0.35)] ring-1 ring-[var(--farhati-champagne)]/40"
              />
            ) : (
              <div className="w-[74px] h-[74px] rounded-full bg-gradient-to-b from-[#9EB096] to-[#7D9175] border-2 border-[#FFFDFC] shadow-[0_8px_18px_-6px_rgba(120,74,80,0.35)] ring-1 ring-[var(--farhati-champagne)]/40 flex items-center justify-center text-white font-display text-[26px] font-semibold">
                {initials}
              </div>
            )}

            <button
              type="button"
              onClick={openProfileEditor}
              aria-label="Modifier mon profil privé"
              className="absolute -bottom-0.5 -end-0.5 w-7 h-7 rounded-full bg-[#FFFDFC] border border-[var(--farhati-blush-border)] text-[var(--farhati-forest)] flex items-center justify-center shadow-xs cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
          </div>

          <h2 className="text-[19px] font-bold text-[var(--farhati-ink)] mt-2 leading-tight">
            {fullName}
          </h2>

          <div className="mt-0.5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--farhati-ink-muted)]">
            <CalendarDays className="w-3.5 h-3.5 text-[var(--farhati-sage)]" />
            <span>{formatWeddingDateFr(profile.weddingDate)}</span>
          </div>
        </div>

        {/* Soft Blush Welcome Card */}
        <div className="farhati-blush-card px-4 py-3.5 text-center">
          <p className="font-display italic text-[17px] font-semibold text-[var(--farhati-ink)]">
            Bienvenue dans votre espace personnel ♡
          </p>
          <p className="text-[12.5px] text-[var(--farhati-ink-muted)] mt-1 leading-snug">
            {profile.welcomeMessage}
          </p>
        </div>

        {/* 5 Private Section Cards matching Accueil's blush card style */}
        <div className="space-y-2.5 pt-0.5">
          {sections.map((sec) => (
            <button
              key={sec.id}
              type="button"
              onClick={() => setSubRoute(sec.id)}
              className="w-full farhati-blush-card hover:border-[var(--farhati-champagne)] hover:bg-[#FFFDFD] active:scale-[0.99] px-3.5 py-2.5 flex items-center justify-between gap-3 text-start transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <MonEspaceSectionTileIcon section={sec.tile} />
                <div className="min-w-0 flex-1">
                  <div className="text-[14.5px] font-semibold text-[var(--farhati-ink)] truncate">
                    {sec.title}
                  </div>
                  <div className="text-[12px] text-[var(--farhati-ink-muted)] truncate">
                    {sec.subtitle} · {sec.metaText}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-[var(--farhati-sage)] shrink-0" />
            </button>
          ))}
        </div>
      </div>

      {/* Edit Bride Profile Modal */}
      <Modal
        open={profileModalOpen}
        onClose={() => setProfileModalOpen(false)}
        title="Mon profil privé"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div className="flex items-center gap-3">
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarUpload}
              className="hidden"
            />
            {avatarPhoto ? (
              <div className="relative">
                <img
                  src={avatarPhoto}
                  alt="Avatar"
                  className="w-16 h-16 rounded-full object-cover border border-[#DFD4C3]"
                />
                <button
                  type="button"
                  onClick={() => setAvatarPhoto("")}
                  aria-label="Supprimer la photo"
                  className="absolute -top-1 -end-1 w-6 h-6 rounded-full bg-white border border-[#DFD4C3] flex items-center justify-center text-[#9B3B46] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ) : (
              <div className="w-16 h-16 rounded-full bg-[#8FA387] text-white font-display text-xl font-semibold flex items-center justify-center shrink-0">
                {getInitials(firstName || profile.firstName, lastName || profile.lastName)}
              </div>
            )}

            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              className="min-h-[42px] px-4 rounded-full border border-dashed border-[#C9B9A6] bg-[#FAF6EF] text-xs font-semibold text-[#334A34] inline-flex items-center gap-2 cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>Choisir une photo</span>
            </button>
          </div>
          {avatarError && (
            <p className="text-xs text-[#9B3B46]">{avatarError}</p>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1">
                Prénom
              </label>
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1">
                Nom
              </label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Date du mariage
            </label>
            <input
              type="date"
              value={weddingDate}
              onChange={(e) => setWeddingDate(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Message de bienvenue
            </label>
            <textarea
              rows={2}
              value={welcomeMessage}
              onChange={(e) => setWelcomeMessage(e.target.value)}
              className="w-full p-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setProfileModalOpen(false)}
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
    </FarhatiBlushSurface>
  );
}

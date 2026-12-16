import React, { useEffect, useRef, useState } from "react";
import {
  Bell,
  CalendarCheck,
  Camera,
  ChevronLeft,
  ChevronRight,
  FileText,
  Globe,
  Heart,
  Info,
  LogOut,
  Settings,
  ShieldCheck,
  Trash2,
  User,
  X,
} from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import { HeartDividerFlourish } from "../components/NotesArtwork";
import {
  ProfileAvatarBotanicalFrame,
  RibbonBowDivider,
} from "../components/ProfilArtwork";
import type { RouteId, RouteScreenProps } from "../routes";
import { useCollaboration } from "../store/collaborationContext";
import { useFarhatiStore } from "../store/farhatiStore";

function resizeAvatarToMax600(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxSide = 600;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error("Canvas context unavailable"));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.8);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to load image"));
    };
    img.src = objectUrl;
  });
}

interface ProfileMenuRow {
  title: string;
  subtitle: string;
  target: RouteId;
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const PROFILE_MENU_ITEMS: ProfileMenuRow[] = [
  {
    title: "Mes informations",
    subtitle: "Voir et modifier mes informations",
    target: "mes-informations",
    icon: User,
  },
  {
    title: "Notifications",
    subtitle: "Rester informée",
    target: "notifications",
    icon: Bell,
  },
  {
    title: "Langue",
    subtitle: "Français · العربية · English",
    target: "langue",
    icon: Globe,
  },
  {
    title: "Confidentialité",
    subtitle: "Vos données en sécurité",
    target: "confidentialite",
    icon: ShieldCheck,
  },
  {
    title: "À propos de Farhati",
    subtitle: "Version 1.0.0",
    target: "a-propos",
    icon: Info,
  },
];

export function ProfilScreen({ navigate }: RouteScreenProps) {
  const { data, stats, updateProfile, logout } = useFarhatiStore();
  const { user: collabUser, sessionRestoring, logoutCollab } =
    useCollaboration();
  const isAuthenticated = Boolean(data.session || collabUser);

  const [photoMenuOpen, setPhotoMenuOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!sessionRestoring && !isAuthenticated) {
      navigate("connexion");
    }
  }, [isAuthenticated, navigate, sessionRestoring]);

  if (!isAuthenticated) {
    return null;
  }

  const activeAccount =
    data.accounts.find((acc) => acc.id === data.session?.accountId) || null;
  const displayName = (
    data.session?.name ||
    activeAccount?.name ||
    collabUser?.name ||
    data.profil.brideName ||
    "Mon compte"
  ).trim();

  const avatarUrl = data.profil.avatar || activeAccount?.avatar || "";

  const handlePhotoSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const resized = await resizeAvatarToMax600(file);
      updateProfile({ avatar: resized });
      setPhotoMenuOpen(false);
    } catch {
      setPhotoMenuOpen(false);
    }
  };

  const handleRemovePhoto = () => {
    updateProfile({ avatar: "" });
    setPhotoMenuOpen(false);
  };

  const handleConfirmLogout = () => {
    setLogoutConfirmOpen(false);
    logout();
    logoutCollab();
    navigate("connexion");
  };

  return (
    <div className="relative grow shrink-0 min-h-full flex flex-col justify-between gap-2.5 pb-1">
      <FloralDecor variant="blush-shell" placement="profil" />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handlePhotoSelected}
        aria-label="Choisir une photo de profil"
        className="hidden"
      />

      {/* Top Content Stack */}
      <div className="relative z-10 flex flex-col gap-3">
        {/* Header: Back to plus | Mon profil + heart flourish | Settings to mes-informations */}
        <header className="pt-0.5 flex flex-col items-center">
          <div className="w-full flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate("plus")}
              aria-label="Retour au menu Plus"
              className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" strokeWidth={1.9} />
            </button>

            <h1 className="font-display text-[26px] font-semibold text-[var(--farhati-ink)] tracking-tight text-center leading-none">
              Mon profil
            </h1>

            <button
              type="button"
              onClick={() => navigate("mes-informations")}
              aria-label="Modifier mes informations"
              className="w-10 h-10 -mr-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer"
            >
              <Settings className="w-[20px] h-[20px]" strokeWidth={1.8} />
            </button>
          </div>

          <HeartDividerFlourish className="mt-1" />
        </header>

        {/* Photo Circle + Botanical Sprigs + Camera Trigger */}
        <div className="flex flex-col items-center">
          <ProfileAvatarBotanicalFrame>
            <div className="relative">
              <div className="w-[108px] h-[108px] rounded-full p-[3px] bg-gradient-to-br from-[#E9CE8B] via-[#C9A35A] to-[#B6893F] shadow-[0_10px_24px_-10px_rgba(120,74,80,0.32)]">
                <div className="w-full h-full rounded-full overflow-hidden bg-[var(--farhati-blush-mid)] flex items-center justify-center border-2 border-[var(--farhati-cream)]">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt={displayName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />
                  ) : (
                    <User
                      className="w-12 h-12 text-[var(--farhati-ink-muted)]"
                      strokeWidth={1.5}
                    />
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => setPhotoMenuOpen(true)}
                aria-label="Modifier la photo de profil"
                className="absolute -bottom-0.5 -right-0.5 w-8 h-8 rounded-full bg-[var(--farhati-forest)] text-[var(--farhati-on-primary)] border-2 border-[var(--farhati-cream)] shadow-md flex items-center justify-center hover:bg-[var(--farhati-forest-hover)] active:scale-95 transition-all cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5" strokeWidth={2} />
              </button>
            </div>
          </ProfileAvatarBotanicalFrame>

          {/* User Name + Heart + Golden Bow Divider */}
          <div className="mt-1.5 flex items-center justify-center gap-1.5 max-w-full px-2">
            <h2 className="font-display text-[23px] font-semibold text-[var(--farhati-ink)] leading-tight truncate">
              {displayName}
            </h2>
            <Heart
              className="w-4 h-4 text-[var(--farhati-champagne)] shrink-0 mt-0.5"
              strokeWidth={1.7}
            />
          </div>

          <RibbonBowDivider className="mt-0.5" />
        </div>

        {/* Cream Stats Card: Mes tâches | Mes notes | Inspirations */}
        <section
          aria-label="Statistiques personnelles"
          className="farhati-blush-card overflow-hidden grid grid-cols-3 divide-x divide-[var(--farhati-card-border)]"
        >
          <button
            type="button"
            onClick={() => navigate("taches")}
            className="py-2.5 px-1.5 flex flex-col items-center justify-center gap-0.5 hover:bg-white/60 active:bg-[var(--farhati-blush-soft)]/70 transition-colors cursor-pointer"
          >
            <CalendarCheck
              className="w-[18px] h-[18px] text-[var(--farhati-forest)]"
              strokeWidth={1.75}
            />
            <span className="font-display text-[20px] font-bold text-[var(--farhati-ink)] leading-tight tabular-nums">
              {stats.tasksTotalCount}
            </span>
            <span className="text-[11.5px] font-medium text-[var(--farhati-ink-muted)] truncate max-w-full">
              Mes tâches
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("notes")}
            className="py-2.5 px-1.5 flex flex-col items-center justify-center gap-0.5 hover:bg-white/60 active:bg-[var(--farhati-blush-soft)]/70 transition-colors cursor-pointer"
          >
            <FileText
              className="w-[18px] h-[18px] text-[var(--farhati-forest)]"
              strokeWidth={1.75}
            />
            <span className="font-display text-[20px] font-bold text-[var(--farhati-ink)] leading-tight tabular-nums">
              {stats.notesCount}
            </span>
            <span className="text-[11.5px] font-medium text-[var(--farhati-ink-muted)] truncate max-w-full">
              Mes notes
            </span>
          </button>

          <button
            type="button"
            onClick={() => navigate("inspiration")}
            className="py-2.5 px-1.5 flex flex-col items-center justify-center gap-0.5 hover:bg-white/60 active:bg-[var(--farhati-blush-soft)]/70 transition-colors cursor-pointer"
          >
            <Heart
              className="w-[18px] h-[18px] text-[var(--farhati-forest)]"
              strokeWidth={1.75}
            />
            <span className="font-display text-[20px] font-bold text-[var(--farhati-ink)] leading-tight tabular-nums">
              {stats.favoriteInspirationsCount}
            </span>
            <span className="text-[11.5px] font-medium text-[var(--farhati-ink-muted)] truncate max-w-full">
              Inspirations
            </span>
          </button>
        </section>

        {/* 4 Cream Rounded Action Cards */}
        <nav
          aria-label="Options du profil"
          className="flex flex-col gap-3"
        >
          {PROFILE_MENU_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.target}
                type="button"
                onClick={() => navigate(item.target)}
                className="w-full rounded-[20px] bg-[var(--farhati-cream)]/95 border border-[var(--farhati-card-border)] shadow-[0_6px_16px_-10px_rgba(130,82,88,0.18)] px-3.5 py-2.5 flex items-center justify-between gap-3 text-left hover:border-[var(--farhati-champagne)] hover:bg-[var(--farhati-cream)] active:scale-[0.99] transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-full bg-[var(--farhati-beige)]/75 border border-[var(--farhati-card-border)] flex items-center justify-center text-[var(--farhati-ink)] shrink-0">
                    <Icon className="w-[17px] h-[17px]" strokeWidth={1.75} />
                  </span>

                  <div className="min-w-0">
                    <p className="text-[14px] font-semibold text-[var(--farhati-ink)] leading-snug truncate">
                      {item.title}
                    </p>
                    <p className="text-[11.5px] font-normal text-[var(--farhati-error)] leading-snug truncate">
                      {item.subtitle}
                    </p>
                  </div>
                </div>

                <ChevronRight
                  className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0 group-hover:translate-x-0.5 transition-transform"
                  strokeWidth={2}
                />
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Blush Logout Button with Decorative Radiating Dashes */}
      <div className="relative z-10 flex items-center justify-center gap-2.5 pt-1">
        {/* Left radiating dashes */}
        <svg
          viewBox="0 0 18 28"
          aria-hidden="true"
          className="w-4 h-6 text-[var(--farhati-error)]/65 shrink-0"
        >
          <path
            d="M15 6 L6 3 M14 14 L3 14 M15 22 L6 25"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>

        <button
          type="button"
          onClick={() => setLogoutConfirmOpen(true)}
          className="min-h-[44px] px-6 rounded-full bg-[var(--farhati-blush-deep)]/65 border border-[var(--farhati-blush)] shadow-[0_8px_18px_-10px_rgba(181,84,106,0.38)] inline-flex items-center justify-center gap-2 text-[14px] font-semibold text-[var(--farhati-ink)] hover:bg-[var(--farhati-blush-deep)]/85 active:scale-[0.98] transition-all cursor-pointer"
        >
          <LogOut
            className="w-4 h-4 text-[var(--farhati-error)]"
            strokeWidth={2}
          />
          <span>Se déconnecter</span>
        </button>

        {/* Right radiating dashes */}
        <svg
          viewBox="0 0 18 28"
          aria-hidden="true"
          className="w-4 h-6 text-[var(--farhati-error)]/65 shrink-0"
        >
          <path
            d="M3 6 L12 3 M4 14 L15 14 M3 22 L12 25"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Bottom Sheet: Photo Actions */}
      {photoMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo de profil"
          className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-[#2B352C]/35 backdrop-blur-[2px] sm:p-4"
          onClick={() => setPhotoMenuOpen(false)}
        >
          <div
            className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] px-5 pt-3.5 pb-6 shadow-[0_-18px_40px_-14px_rgba(45,66,42,0.25)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3.5" />

            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-[21px] font-bold text-[var(--farhati-ink)]">
                Photo de profil
              </h2>
              <button
                type="button"
                onClick={() => setPhotoMenuOpen(false)}
                aria-label="Fermer"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="farhati-btn-primary h-11 w-full text-[14.5px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>Choisir une photo</span>
              </button>

              <button
                type="button"
                onClick={handleRemovePhoto}
                disabled={!avatarUrl}
                className={`h-11 w-full rounded-full border text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-colors ${
                  avatarUrl
                    ? "border-[var(--farhati-error)]/40 text-[var(--farhati-error)] hover:bg-[var(--farhati-error)]/10 cursor-pointer"
                    : "border-[var(--farhati-card-border)] text-[var(--farhati-ink-muted)]/55 cursor-not-allowed"
                }`}
              >
                <Trash2 className="w-4 h-4" />
                <span>Supprimer la photo</span>
              </button>

              <button
                type="button"
                onClick={() => setPhotoMenuOpen(false)}
                className="h-10 w-full rounded-full border border-[var(--farhati-card-border)] bg-white text-[13.5px] font-medium text-[var(--farhati-ink)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog: Se déconnecter */}
      {logoutConfirmOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Confirmation de déconnexion"
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#2B352C]/35 backdrop-blur-[2px] p-5"
          onClick={() => setLogoutConfirmOpen(false)}
        >
          <div
            className="w-full max-w-[320px] rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] p-5 shadow-xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-[22px] font-bold text-[var(--farhati-ink)]">
              Voulez-vous vous déconnecter ?
            </h2>
            <p className="mt-1.5 text-[13px] text-[var(--farhati-ink-muted)] leading-relaxed">
              Vous pourrez vous reconnecter à tout moment avec votre compte.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setLogoutConfirmOpen(false)}
                className="h-10 rounded-full border border-[var(--farhati-card-border)] bg-white text-[13.5px] font-medium text-[var(--farhati-ink)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                className="h-10 rounded-full bg-[var(--farhati-error)] hover:opacity-90 text-[var(--farhati-on-primary)] text-[13.5px] font-medium cursor-pointer"
              >
                Se déconnecter
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

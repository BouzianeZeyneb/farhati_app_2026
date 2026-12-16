import React, { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import { HeartDividerFlourish } from "../components/NotesArtwork";
import type { RouteScreenProps } from "../routes";
import { useCollaboration } from "../store/collaborationContext";
import { useFarhatiStore } from "../store/farhatiStore";

interface FormErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  currentPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function MesInformationsScreen({ navigate }: RouteScreenProps) {
  const { data, updateAccountInfo } = useFarhatiStore();
  const { user: collabUser, sessionRestoring } = useCollaboration();
  const isAuthenticated = Boolean(data.session || collabUser);

  useEffect(() => {
    if (!sessionRestoring && !isAuthenticated) {
      navigate("connexion");
    }
  }, [isAuthenticated, navigate, sessionRestoring]);

  const activeAccount =
    data.accounts.find((acc) => acc.id === data.session?.accountId) || null;

  const [fullName, setFullName] = useState(
    () =>
      activeAccount?.name ||
      data.session?.name ||
      collabUser?.name ||
      data.profil.brideName ||
      ""
  );
  const [email, setEmail] = useState(
    () =>
      activeAccount?.email ||
      activeAccount?.emailOrPhone ||
      collabUser?.email ||
      data.session?.emailOrPhone ||
      ""
  );
  const [phone, setPhone] = useState(
    () => activeAccount?.phone || collabUser?.phone || ""
  );
  const [weddingDate, setWeddingDate] = useState(
    () =>
      data.profil.weddingDate ||
      activeAccount?.weddingDate ||
      collabUser?.weddingDate ||
      ""
  );

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [errors, setErrors] = useState<FormErrors>({});
  const [successMessage, setSuccessMessage] = useState("");

  if (!isAuthenticated) {
    return null;
  }

  const clearError = (field: keyof FormErrors) => {
    if (successMessage) setSuccessMessage("");
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccessMessage("");

    const nextErrors: FormErrors = {};

    if (!fullName.trim()) {
      nextErrors.fullName = "Veuillez saisir votre nom complet";
    }

    if (!email.trim()) {
      nextErrors.email = "Veuillez saisir votre adresse email";
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = "Veuillez saisir un email valide";
    }

    if (!phone.trim()) {
      nextErrors.phone = "Veuillez saisir votre numéro de téléphone";
    }

    const wantsPasswordChange =
      !!currentPassword || !!newPassword || !!confirmPassword;
    if (wantsPasswordChange) {
      if (!currentPassword) {
        nextErrors.currentPassword = "Veuillez saisir votre mot de passe actuel";
      }
      if (!newPassword) {
        nextErrors.newPassword = "Veuillez saisir un nouveau mot de passe";
      } else if (newPassword.length < 6) {
        nextErrors.newPassword =
          "Le mot de passe doit contenir au moins 6 caractères";
      }
      if (!confirmPassword) {
        nextErrors.confirmPassword = "Veuillez confirmer votre mot de passe";
      } else if (confirmPassword !== newPassword) {
        nextErrors.confirmPassword = "Les mots de passe ne correspondent pas";
      }
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const res = updateAccountInfo({
      name: fullName,
      email,
      phone,
      weddingDate,
      currentPassword: wantsPasswordChange ? currentPassword : undefined,
      newPassword: wantsPasswordChange ? newPassword : undefined,
    });

    if (!res.ok) {
      if (res.field && res.field in {
        fullName: true,
        email: true,
        phone: true,
        currentPassword: true,
        newPassword: true,
        confirmPassword: true,
      }) {
        setErrors({ [res.field as keyof FormErrors]: res.error });
      } else {
        setErrors({ fullName: res.error });
      }
      return;
    }

    setErrors({});
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setSuccessMessage("Informations enregistrées ♡");
  };

  return (
    <main className="min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center sm:py-4 sm:px-4">
      <section
        aria-label="Mes informations"
        className="relative w-full h-[100dvh] sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_72px_-20px_rgba(110,72,78,0.20)] sm:border sm:border-[var(--farhati-card-border)] farhati-blush-bg flex flex-col"
      >
        <FloralDecor variant="default" />

        {/* Header: Back to profil | Title + heart flourish */}
        <header className="relative z-10 px-4 pt-3 pb-2 shrink-0 flex flex-col items-center">
          <div className="w-full flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate("profil")}
              aria-label="Retour au profil"
              className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" strokeWidth={1.9} />
            </button>

            <h1 className="font-display text-[25px] font-semibold text-[var(--farhati-ink)] tracking-tight text-center leading-none">
              Mes informations
            </h1>

            <span className="w-10" aria-hidden="true" />
          </div>

          <HeartDividerFlourish className="mt-1.5" />
        </header>

        {/* Scrollable Form */}
        <div className="relative z-10 flex-1 overflow-y-auto px-4 pt-1 pb-6">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="flex flex-col gap-3.5"
          >
            {/* Personal Information Card */}
            <div className="farhati-blush-card p-4 flex flex-col gap-3">
              <div>
                <label
                  htmlFor="info-fullname"
                  className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1"
                >
                  Nom complet *
                </label>
                <div
                  className={`flex items-center h-11 px-3 rounded-2xl bg-[var(--farhati-cream)] border transition-colors ${
                    errors.fullName
                      ? "border-[var(--farhati-error)]"
                      : "border-[var(--farhati-card-border)] focus-within:border-[var(--farhati-forest)]"
                  }`}
                >
                  <User className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0" />
                  <input
                    id="info-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => {
                      setFullName(e.target.value);
                      clearError("fullName");
                    }}
                    placeholder="Nom complet"
                    autoComplete="name"
                    className="w-full bg-transparent px-2.5 text-[13.5px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
                  />
                </div>
                {errors.fullName && (
                  <p className="mt-1 text-[11.5px] font-medium text-[var(--farhati-error)]">
                    {errors.fullName}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="info-email"
                  className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1"
                >
                  Email *
                </label>
                <div
                  className={`flex items-center h-11 px-3 rounded-2xl bg-[var(--farhati-cream)] border transition-colors ${
                    errors.email
                      ? "border-[var(--farhati-error)]"
                      : "border-[var(--farhati-card-border)] focus-within:border-[var(--farhati-forest)]"
                  }`}
                >
                  <Mail className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0" />
                  <input
                    id="info-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      clearError("email");
                    }}
                    placeholder="Email"
                    autoComplete="email"
                    className="w-full bg-transparent px-2.5 text-[13.5px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-[11.5px] font-medium text-[var(--farhati-error)]">
                    {errors.email}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="info-phone"
                  className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1"
                >
                  Téléphone *
                </label>
                <div
                  className={`flex items-center h-11 px-3 rounded-2xl bg-[var(--farhati-cream)] border transition-colors ${
                    errors.phone
                      ? "border-[var(--farhati-error)]"
                      : "border-[var(--farhati-card-border)] focus-within:border-[var(--farhati-forest)]"
                  }`}
                >
                  <Phone className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0" />
                  <input
                    id="info-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      clearError("phone");
                    }}
                    placeholder="Numéro de téléphone"
                    autoComplete="tel"
                    className="w-full bg-transparent px-2.5 text-[13.5px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-[11.5px] font-medium text-[var(--farhati-error)]">
                    {errors.phone}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="info-wedding-date"
                  className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1"
                >
                  Date du mariage
                </label>
                <div className="flex items-center h-11 px-3 rounded-2xl bg-[var(--farhati-cream)] border border-[var(--farhati-card-border)] focus-within:border-[var(--farhati-forest)] transition-colors">
                  <CalendarDays className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0" />
                  <input
                    id="info-wedding-date"
                    type="date"
                    value={weddingDate}
                    onChange={(e) => {
                      setWeddingDate(e.target.value);
                      if (successMessage) setSuccessMessage("");
                    }}
                    className="w-full bg-transparent px-2.5 text-[13.5px] text-[var(--farhati-ink)] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Password Change Card */}
            <div className="farhati-blush-card p-4 flex flex-col gap-3">
              <h2 className="font-display text-[19px] font-bold text-[var(--farhati-ink)]">
                Changer le mot de passe
              </h2>

              <div>
                <label
                  htmlFor="info-current-password"
                  className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1"
                >
                  Mot de passe actuel
                </label>
                <div
                  className={`flex items-center h-11 px-3 rounded-2xl bg-[var(--farhati-cream)] border transition-colors ${
                    errors.currentPassword
                      ? "border-[var(--farhati-error)]"
                      : "border-[var(--farhati-card-border)] focus-within:border-[var(--farhati-forest)]"
                  }`}
                >
                  <Lock className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0" />
                  <input
                    id="info-current-password"
                    type={showCurrent ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => {
                      setCurrentPassword(e.target.value);
                      clearError("currentPassword");
                    }}
                    placeholder="Mot de passe actuel"
                    autoComplete="current-password"
                    className="w-full bg-transparent px-2.5 text-[13.5px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrent((p) => !p)}
                    aria-label={
                      showCurrent
                        ? "Masquer le mot de passe actuel"
                        : "Afficher le mot de passe actuel"
                    }
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:text-[var(--farhati-forest)] cursor-pointer shrink-0"
                  >
                    {showCurrent ? (
                      <Eye className="w-4 h-4" />
                    ) : (
                      <EyeOff className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.currentPassword && (
                  <p className="mt-1 text-[11.5px] font-medium text-[var(--farhati-error)]">
                    {errors.currentPassword}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="info-new-password"
                  className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1"
                >
                  Nouveau mot de passe
                </label>
                <div
                  className={`flex items-center h-11 px-3 rounded-2xl bg-[var(--farhati-cream)] border transition-colors ${
                    errors.newPassword
                      ? "border-[var(--farhati-error)]"
                      : "border-[var(--farhati-card-border)] focus-within:border-[var(--farhati-forest)]"
                  }`}
                >
                  <Lock className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0" />
                  <input
                    id="info-new-password"
                    type={showNew ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => {
                      setNewPassword(e.target.value);
                      clearError("newPassword");
                    }}
                    placeholder="Nouveau mot de passe (min. 6 caractères)"
                    autoComplete="new-password"
                    className="w-full bg-transparent px-2.5 text-[13.5px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((p) => !p)}
                    aria-label={
                      showNew
                        ? "Masquer le nouveau mot de passe"
                        : "Afficher le nouveau mot de passe"
                    }
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:text-[var(--farhati-forest)] cursor-pointer shrink-0"
                  >
                    {showNew ? (
                      <Eye className="w-4 h-4" />
                    ) : (
                      <EyeOff className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.newPassword && (
                  <p className="mt-1 text-[11.5px] font-medium text-[var(--farhati-error)]">
                    {errors.newPassword}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="info-confirm-password"
                  className="block text-[12px] font-semibold text-[var(--farhati-ink)] mb-1"
                >
                  Confirmer le nouveau mot de passe
                </label>
                <div
                  className={`flex items-center h-11 px-3 rounded-2xl bg-[var(--farhati-cream)] border transition-colors ${
                    errors.confirmPassword
                      ? "border-[var(--farhati-error)]"
                      : "border-[var(--farhati-card-border)] focus-within:border-[var(--farhati-forest)]"
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0" />
                  <input
                    id="info-confirm-password"
                    type={showConfirm ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      clearError("confirmPassword");
                    }}
                    placeholder="Confirmer le nouveau mot de passe"
                    autoComplete="new-password"
                    className="w-full bg-transparent px-2.5 text-[13.5px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((p) => !p)}
                    aria-label={
                      showConfirm
                        ? "Masquer la confirmation"
                        : "Afficher la confirmation"
                    }
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:text-[var(--farhati-forest)] cursor-pointer shrink-0"
                  >
                    {showConfirm ? (
                      <Eye className="w-4 h-4" />
                    ) : (
                      <EyeOff className="w-4 h-4" />
                    )}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="mt-1 text-[11.5px] font-medium text-[var(--farhati-error)]">
                    {errors.confirmPassword}
                  </p>
                )}
              </div>
            </div>

            {successMessage && (
              <div
                role="status"
                className="rounded-2xl bg-[var(--farhati-success)]/12 border border-[var(--farhati-success)]/45 px-4 py-2.5 flex items-center justify-center gap-2 text-[13.5px] font-semibold text-[var(--farhati-success)]"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            <button
              type="submit"
              className="farhati-btn-primary h-[48px] w-full text-[15px] font-medium cursor-pointer"
            >
              Enregistrer
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

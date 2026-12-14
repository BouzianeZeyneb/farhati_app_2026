import React, { useRef, useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronLeft,
  Eye,
  EyeOff,
  Heart,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
  User,
} from "lucide-react";
import farhatiWeddingRings from "../assets/images/farhati_wedding_rings_1796687922708.jpg";
import { FloralDecor } from "../components/FloralDecor";
import type { RouteId } from "../routes";
import { useFarhatiStore } from "../store/farhatiStore";

interface InscriptionErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function InscriptionScreen({
  navigate,
}: {
  navigate: (to: RouteId) => void;
  goBack?: () => void;
}) {
  const { registerAccount } = useFarhatiStore();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [weddingDate, setWeddingDate] = useState("");
  const [dateFocused, setDateFocused] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [errors, setErrors] = useState<InscriptionErrors>({});

  const dateInputRef = useRef<HTMLInputElement | null>(null);

  const clearError = (field: keyof InscriptionErrors) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const openDatePicker = () => {
    setDateFocused(true);
    window.requestAnimationFrame(() => {
      try {
        const el = dateInputRef.current as
          | (HTMLInputElement & { showPicker?: () => void })
          | null;
        el?.focus();
        el?.showPicker?.();
      } catch {
        // Native fallback handles focus directly
      }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const nextErrors: InscriptionErrors = {};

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

    if (!password) {
      nextErrors.password = "Veuillez saisir un mot de passe";
    } else if (password.length < 6) {
      nextErrors.password =
        "Le mot de passe doit contenir au moins 6 caractères";
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = "Veuillez confirmer votre mot de passe";
    } else if (confirmPassword !== password) {
      nextErrors.confirmPassword = "Les mots de passe ne correspondent pas";
    }

    if (!acceptedTerms) {
      nextErrors.terms =
        "Veuillez accepter les conditions d'utilisation et la politique de confidentialité";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    const res = registerAccount({
      name: fullName.trim(),
      email: email.trim(),
      emailOrPhone: email.trim(),
      phone: phone.trim(),
      weddingDate: weddingDate || undefined,
      password,
    });

    if (!res.ok) {
      setErrors({ email: res.error });
      return;
    }

    setErrors({});
    navigate("accueil");
  };

  return (
    <main className="min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center sm:py-4 sm:px-4">
      <section
        aria-label="Inscription FARHATI"
        className="relative w-full h-[100dvh] sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_72px_-20px_rgba(110,72,78,0.20)] sm:border sm:border-[var(--farhati-card-border)] farhati-blush-bg flex flex-col"
      >
        <FloralDecor variant="form" />

        {/* Scrollable Inner Container for Mobile Ergonomics */}
        <div className="relative z-10 flex-1 overflow-y-auto px-5 pt-4 pb-5 flex flex-col justify-between">
          {/* Header Bar */}
          <header className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => navigate("connexion")}
              aria-label="Retour à la connexion"
              className="w-9 h-9 -ms-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-[#FFF9F8]/70 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <h1 className="text-[18px] font-semibold text-[var(--farhati-ink)] tracking-tight">
              Inscription
            </h1>

            <span className="w-9" aria-hidden="true" />
          </header>

          {/* Studio Photo of Two Golden Wedding Rings on Floral Blush Backdrop */}
          <div className="relative mt-2 w-full">
            <div className="relative w-full aspect-[16/7.6] rounded-3xl overflow-hidden shadow-[0_10px_24px_-14px_rgba(155,105,110,0.25)]">
              <img
                src={farhatiWeddingRings}
                alt="Deux alliances dorées posées sur de la soie rose poudré entourées de roses blanches"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center select-none pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-[#FCF2F3]/80 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-7 bg-gradient-to-t from-[#F9E3E6]/90 via-[#F9E3E6]/40 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-[#FCF2F3]/70 to-transparent"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-[#FCF2F3]/70 to-transparent"
              />
            </div>

            {/* Overlap Card: Rejoignez FARHATI */}
            <div className="relative z-10 -mt-4 mx-1 rounded-[20px] bg-[#FFF8F8]/92 backdrop-blur-xs border border-[var(--farhati-card-border)] shadow-[0_8px_20px_-12px_rgba(130,82,88,0.20)] px-4 py-2.5 text-center">
              <h2 className="text-[16px] font-bold text-[var(--farhati-ink)] leading-snug">
                Rejoignez FARHATI{" "}
                <Heart
                  className="inline-block w-3.5 h-3.5 text-[var(--farhati-forest)] align-middle ms-0.5 -mt-0.5"
                  strokeWidth={1.9}
                />
              </h2>
              <p className="text-[12px] text-[var(--farhati-ink-muted)] mt-0.5">
                Commencez votre préparation dès maintenant
              </p>
            </div>
          </div>

          {/* Registration Form */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-2.5 flex flex-col gap-2"
          >
            {/* Nom complet */}
            <div>
              <label
                className={`flex items-center h-[45px] w-full rounded-[15px] bg-[#FFF9F8]/95 border px-2.5 shadow-[0_5px_14px_-8px_rgba(130,82,88,0.14)] transition-colors ${
                  errors.fullName
                    ? "border-[var(--farhati-error)]"
                    : "border-[var(--farhati-card-border)] focus-within:border-[var(--farhati-champagne)]"
                }`}
              >
                <span className="w-7 h-7 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[var(--farhati-ink)] shrink-0">
                  <User className="w-3.5 h-3.5" />
                </span>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    clearError("fullName");
                  }}
                  placeholder="Nom complet"
                  autoComplete="name"
                  className="w-full bg-transparent px-2.5 text-[13px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
                />
              </label>
              {errors.fullName && (
                <p className="mt-0.5 ps-2 text-[11px] font-medium text-[var(--farhati-error)]">
                  {errors.fullName}
                </p>
              )}
            </div>

            {/* Email */}
            <div>
              <label
                className={`flex items-center h-[45px] w-full rounded-[15px] bg-[#FFF9F8]/95 border px-2.5 shadow-[0_5px_14px_-8px_rgba(130,82,88,0.14)] transition-colors ${
                  errors.email
                    ? "border-[var(--farhati-error)]"
                    : "border-[var(--farhati-card-border)] focus-within:border-[var(--farhati-champagne)]"
                }`}
              >
                <span className="w-7 h-7 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[var(--farhati-ink)] shrink-0">
                  <Mail className="w-3.5 h-3.5" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearError("email");
                  }}
                  placeholder="Email"
                  autoComplete="email"
                  className="w-full bg-transparent px-2.5 text-[13px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
                />
              </label>
              {errors.email && (
                <p className="mt-0.5 ps-2 text-[11px] font-medium text-[var(--farhati-error)]">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Numéro de téléphone */}
            <div>
              <label
                className={`flex items-center h-[45px] w-full rounded-[15px] bg-[#FFF9F8]/95 border px-2.5 shadow-[0_5px_14px_-8px_rgba(130,82,88,0.14)] transition-colors ${
                  errors.phone
                    ? "border-[var(--farhati-error)]"
                    : "border-[var(--farhati-card-border)] focus-within:border-[var(--farhati-champagne)]"
                }`}
              >
                <span className="w-7 h-7 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[var(--farhati-ink)] shrink-0">
                  <Phone className="w-3.5 h-3.5" />
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    clearError("phone");
                  }}
                  placeholder="Numéro de téléphone"
                  autoComplete="tel"
                  className="w-full bg-transparent px-2.5 text-[13px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
                />
              </label>
              {errors.phone && (
                <p className="mt-0.5 ps-2 text-[11px] font-medium text-[var(--farhati-error)]">
                  {errors.phone}
                </p>
              )}
            </div>

            {/* Date du mariage (facultative, ouvre un sélecteur de date) */}
            <div>
              <label
                onClick={openDatePicker}
                className="flex items-center h-[45px] w-full rounded-[15px] bg-[#FFF9F8]/95 border border-[var(--farhati-card-border)] focus-within:border-[var(--farhati-champagne)] px-2.5 shadow-[0_5px_14px_-8px_rgba(130,82,88,0.14)] transition-colors cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[var(--farhati-ink)] shrink-0">
                  <CalendarDays className="w-3.5 h-3.5" />
                </span>
                <input
                  ref={dateInputRef}
                  type={weddingDate || dateFocused ? "date" : "text"}
                  value={weddingDate}
                  onFocus={() => setDateFocused(true)}
                  onBlur={() => setDateFocused(false)}
                  onChange={(e) => setWeddingDate(e.target.value)}
                  placeholder="Date du mariage"
                  aria-label="Date du mariage"
                  className="w-full bg-transparent px-2.5 text-[13px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none cursor-pointer"
                />
              </label>
            </div>

            {/* Mot de passe */}
            <div>
              <label
                className={`flex items-center h-[45px] w-full rounded-[15px] bg-[#FFF9F8]/95 border px-2.5 shadow-[0_5px_14px_-8px_rgba(130,82,88,0.14)] transition-colors ${
                  errors.password
                    ? "border-[var(--farhati-error)]"
                    : "border-[var(--farhati-card-border)] focus-within:border-[var(--farhati-champagne)]"
                }`}
              >
                <span className="w-7 h-7 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[var(--farhati-ink)] shrink-0">
                  <Lock className="w-3.5 h-3.5" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearError("password");
                  }}
                  placeholder="Mot de passe"
                  autoComplete="new-password"
                  className="w-full bg-transparent px-2.5 text-[13px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? "Masquer le mot de passe"
                      : "Afficher le mot de passe"
                  }
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:text-[var(--farhati-forest)] cursor-pointer shrink-0"
                >
                  {showPassword ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeOff className="w-4 h-4" />
                  )}
                </button>
              </label>
              {errors.password && (
                <p className="mt-0.5 ps-2 text-[11px] font-medium text-[var(--farhati-error)]">
                  {errors.password}
                </p>
              )}
            </div>

            {/* Confirmer le mot de passe */}
            <div>
              <label
                className={`flex items-center h-[45px] w-full rounded-[15px] bg-[#FFF9F8]/95 border px-2.5 shadow-[0_5px_14px_-8px_rgba(130,82,88,0.14)] transition-colors ${
                  errors.confirmPassword
                    ? "border-[var(--farhati-error)]"
                    : "border-[var(--farhati-card-border)] focus-within:border-[var(--farhati-champagne)]"
                }`}
              >
                <span className="w-7 h-7 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[var(--farhati-ink)] shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </span>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    clearError("confirmPassword");
                  }}
                  placeholder="Confirmer le mot de passe"
                  autoComplete="new-password"
                  className="w-full bg-transparent px-2.5 text-[13px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? "Masquer la confirmation"
                      : "Afficher la confirmation"
                  }
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:text-[var(--farhati-forest)] cursor-pointer shrink-0"
                >
                  {showConfirmPassword ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeOff className="w-4 h-4" />
                  )}
                </button>
              </label>
              {errors.confirmPassword && (
                <p className="mt-0.5 ps-2 text-[11px] font-medium text-[var(--farhati-error)]">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            {/* Case J'accepte les conditions d'utilisation et la politique de confidentialité */}
            <div className="pt-0.5">
              <button
                type="button"
                role="checkbox"
                aria-checked={acceptedTerms}
                onClick={() => {
                  setAcceptedTerms((prev) => !prev);
                  clearError("terms");
                }}
                className="flex items-start gap-2.5 text-start cursor-pointer group"
              >
                <span
                  className={`mt-0.5 w-[18px] h-[18px] rounded-[5px] flex items-center justify-center border shrink-0 transition-colors ${
                    acceptedTerms
                      ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)] text-[var(--farhati-on-primary)]"
                      : "bg-[#FFF9F8] border-[var(--farhati-card-border)] text-transparent"
                  }`}
                >
                  <Check className="w-3 h-3 stroke-[2.8]" />
                </span>
                <span className="text-[11.5px] leading-snug text-[var(--farhati-ink)]">
                  J&apos;accepte les{" "}
                  <span className="underline underline-offset-2">
                    conditions d&apos;utilisation
                  </span>{" "}
                  et la{" "}
                  <span className="underline underline-offset-2">
                    politique de confidentialité
                  </span>
                </span>
              </button>
              {errors.terms && (
                <p className="mt-0.5 ps-7 text-[11px] font-medium text-[var(--farhati-error)]">
                  {errors.terms}
                </p>
              )}
            </div>

            {/* Bouton S'inscrire */}
            <button
              type="submit"
              className="farhati-btn-primary w-full h-[46px] mt-1 text-[15px] font-medium inline-flex items-center justify-center cursor-pointer"
            >
              S&apos;inscrire
            </button>
          </form>

          {/* Footer: Déjà un compte ? Se connecter */}
          <footer className="mt-2.5 text-center">
            <p className="text-[12.5px] text-[var(--farhati-ink-muted)]">
              Déjà un compte ?{" "}
              <button
                type="button"
                onClick={() => navigate("connexion")}
                className="font-bold text-[var(--farhati-ink)] hover:text-[var(--farhati-forest)] hover:underline transition-colors cursor-pointer"
              >
                Se connecter
              </button>
            </p>
          </footer>
        </div>
      </section>
    </main>
  );
}

import React, { useEffect, useRef, useState } from "react";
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
import { FloralCorner } from "../components/FarhatiArtwork";
import { Modal } from "../components/Modal";
import type { RouteId } from "../routes";
import { useCollaboration } from "../store/collaborationContext";

interface InscriptionErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeAlgerianPhone(value: string): string | null {
  const trimmed = value.trim();
  if (!/^[+\d\s().-]+$/.test(trimmed)) return null;
  if ((trimmed.match(/\+/g) || []).length > 1 || (trimmed.includes("+") && !trimmed.startsWith("+"))) return null;
  const digits = trimmed.replace(/\D/g, "");
  let normalized: string;
  if (digits.startsWith("00213")) normalized = `+${digits.slice(2)}`;
  else if (digits.startsWith("213")) normalized = `+${digits}`;
  else if (digits.startsWith("0")) normalized = `+213${digits.slice(1)}`;
  else return null;
  return /^\+213[567]\d{8}$/.test(normalized) ? normalized : null;
}

export function InscriptionScreen({
  navigate,
  goBack,
}: {
  navigate: (to: RouteId) => void;
  goBack?: () => void;
}) {
  const {
    selectedProfileType,
    registerAccount,
    loading,
    error: serverError,
    clearError,
  } = useCollaboration();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [weddingDate, setWeddingDate] = useState("");
  const [dateFocused, setDateFocused] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [legalModal, setLegalModal] = useState<"terms" | "privacy" | null>(
    null
  );
  const [errors, setErrors] = useState<InscriptionErrors>({});

  const dateInputRef = useRef<HTMLInputElement | null>(null);

  const hasMinLen = password.length >= 6;
  const hasLetter = /\p{L}/u.test(password);
  const hasDigit = /\d/.test(password);
  const isStrongPass = hasMinLen && hasLetter && hasDigit;

  const isMember = selectedProfileType === "member";

  useEffect(() => {
    clearError();
  }, [clearError]);

  useEffect(() => {
    if (!selectedProfileType) {
      navigate("commencer");
    }
  }, [selectedProfileType, navigate]);

  const clearErrorField = (field: keyof InscriptionErrors) => {
    clearError();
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();

    const nextErrors: InscriptionErrors = {};

    if (!firstName.trim()) {
      nextErrors.firstName = "Prénom requis";
    }
    if (!lastName.trim()) {
      nextErrors.lastName = "Nom requis";
    }

    if (!email.trim()) {
      nextErrors.email = "Veuillez saisir votre adresse email";
    } else if (!EMAIL_REGEX.test(email.trim())) {
      nextErrors.email = "Veuillez saisir un email valide";
    }

    const normalizedPhone = normalizeAlgerianPhone(phone);
    if (!normalizedPhone) {
      nextErrors.phone = "Numéro algérien invalide. Exemple : 0551234567 ou +213551234567";
    }

    if (!password) {
      nextErrors.password = "Veuillez saisir un mot de passe";
    } else if (!isStrongPass) {
      nextErrors.password =
        "Le mot de passe doit contenir au moins 6 caractères, une lettre et un chiffre";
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

    setErrors({});
    const cleanFullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    const ok = await registerAccount({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      name: cleanFullName,
      email: email.trim().toLowerCase(),
      phone: normalizedPhone!,
      emailOrPhone: email.trim().toLowerCase(),
      weddingDate: !isMember && weddingDate ? weddingDate : undefined,
      password,
      profileType: isMember ? "MEMBRE" : "MARIÉE",
      rememberMe: true,
    });

    if (!ok) {
      return;
    }

    navigate("verification-email");
  };

  return (
    <main className="min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center sm:py-4 sm:px-4">
      <section
        aria-label="Inscription FARHATI"
        className="relative w-full min-h-[100dvh] sm:min-h-0 sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_72px_-20px_rgba(110,72,78,0.20)] sm:border sm:border-[var(--farhati-blush-border)] farhati-blush-bg flex flex-col"
      >
        <FloralCorner
          position="bottom-right"
          className="absolute w-24 h-20 opacity-85"
        />

        {/* Scrollable Inner Container for Mobile Ergonomics */}
        <div className="relative z-10 flex-1 overflow-y-auto px-5 pt-4 pb-5 flex flex-col justify-between">
          {/* Header Bar */}
          <header className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => (goBack ? goBack() : navigate("commencer"))}
              aria-label="Retour"
              className="w-9 h-9 -ms-1 rounded-full flex items-center justify-center text-[#222D23] hover:bg-[#FFF9F8]/70 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <h1 className="text-[18px] font-semibold text-[#222D23] tracking-tight">
              Créer un compte
            </h1>

            <span
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-semibold ${
                isMember
                  ? "bg-[#EEF3EC] text-[#334A34]"
                  : "bg-[#FBECEE] text-[#8C5B63]"
              }`}
            >
              {isMember ? "Membre" : "Mariée"}
            </span>
          </header>

          {/* Studio Photo of Two Golden Wedding Rings on Floral Blush Backdrop */}
          <div className="relative mt-1.5 w-full">
            <div className="relative w-full aspect-[16/6.8] rounded-3xl overflow-hidden shadow-[0_10px_24px_-14px_rgba(155,105,110,0.25)]">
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
            </div>

            {/* Overlap Card: Rejoignez FARHATI */}
            <div className="relative z-10 -mt-4 mx-1 rounded-[20px] bg-[#FFF8F8]/92 backdrop-blur-xs border border-[var(--farhati-blush-border)] shadow-[0_8px_20px_-12px_rgba(130,82,88,0.20)] px-4 py-2 text-center">
              <h2 className="text-[15.5px] font-bold text-[#222D23] leading-snug">
                Rejoignez FARHATI{" "}
                <Heart
                  className="inline-block w-3.5 h-3.5 text-[var(--farhati-forest)] align-middle ms-0.5 -mt-0.5"
                  strokeWidth={1.9}
                />
              </h2>
              <p className="text-[11.5px] text-[#354235] mt-0.5">
                {isMember
                  ? "Créez votre compte pour accompagner la mariée"
                  : "Commencez votre préparation dès maintenant"}
              </p>
            </div>
          </div>

          {/* Registration Form (inherits selectedProfileType, never repeats chooser) */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="mt-2.5 flex flex-col gap-2"
          >
            {/* Prénom & Nom */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label
                  className={`flex items-center h-[43px] w-full rounded-[15px] bg-[#FFF9F8]/95 border px-2 shadow-[0_5px_14px_-8px_rgba(130,82,88,0.14)] transition-colors ${
                    errors.firstName
                      ? "border-[#C95A66]"
                      : "border-[var(--farhati-blush-border)] focus-within:border-[var(--farhati-champagne)]"
                  }`}
                >
                  <span className="w-6.5 h-6.5 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[#2B352C] shrink-0">
                    <User className="w-3.5 h-3.5" />
                  </span>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      clearErrorField("firstName");
                    }}
                    placeholder="Prénom"
                    autoComplete="given-name"
                    className="w-full bg-transparent px-2 text-[12.5px] text-[#2B352C] placeholder:text-[#766D6E] focus:outline-none"
                  />
                </label>
                {errors.firstName && (
                  <p className="mt-0.5 ps-2 text-[10.5px] font-medium text-[#9B3B46]">
                    {errors.firstName}
                  </p>
                )}
              </div>

              <div>
                <label
                  className={`flex items-center h-[43px] w-full rounded-[15px] bg-[#FFF9F8]/95 border px-2.5 shadow-[0_5px_14px_-8px_rgba(130,82,88,0.14)] transition-colors ${
                    errors.lastName
                      ? "border-[#C95A66]"
                      : "border-[var(--farhati-blush-border)] focus-within:border-[var(--farhati-champagne)]"
                  }`}
                >
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      clearErrorField("lastName");
                    }}
                    placeholder="Nom"
                    autoComplete="family-name"
                    className="w-full bg-transparent text-[12.5px] text-[#2B352C] placeholder:text-[#766D6E] focus:outline-none"
                  />
                </label>
                {errors.lastName && (
                  <p className="mt-0.5 ps-2 text-[10.5px] font-medium text-[#9B3B46]">
                    {errors.lastName}
                  </p>
                )}
              </div>
            </div>

            {/* Email */}
            <div>
              <label
                className={`flex items-center h-[43px] w-full rounded-[15px] bg-[#FFF9F8]/95 border px-2.5 shadow-[0_5px_14px_-8px_rgba(130,82,88,0.14)] transition-colors ${
                  errors.email
                    ? "border-[#C95A66]"
                    : "border-[var(--farhati-blush-border)] focus-within:border-[var(--farhati-champagne)]"
                }`}
              >
                <span className="w-7 h-7 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[#2B352C] shrink-0">
                  <Mail className="w-3.5 h-3.5" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    clearErrorField("email");
                  }}
                  onBlur={() => {
                    if (email.trim() && !EMAIL_REGEX.test(email.trim())) {
                      setErrors((prev) => ({
                        ...prev,
                        email: "Veuillez saisir une adresse email valide",
                      }));
                    }
                  }}
                  placeholder="Adresse email"
                  autoComplete="email"
                  className="w-full bg-transparent px-2.5 text-[13px] text-[#2B352C] placeholder:text-[#766D6E] focus:outline-none"
                />
              </label>
              {errors.email && (
                <p className="mt-0.5 ps-2 text-[10.5px] font-medium text-[#9B3B46]">
                  {errors.email}
                </p>
              )}
            </div>

            {/* Numéro de téléphone */}
            <div>
              <label
                className={`flex items-center h-[43px] w-full rounded-[15px] bg-[#FFF9F8]/95 border px-2.5 shadow-[0_5px_14px_-8px_rgba(130,82,88,0.14)] transition-colors ${
                  errors.phone
                    ? "border-[#C95A66]"
                    : "border-[var(--farhati-blush-border)] focus-within:border-[var(--farhati-champagne)]"
                }`}
              >
                <span className="w-7 h-7 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[#2B352C] shrink-0">
                  <Phone className="w-3.5 h-3.5" />
                </span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value);
                    clearErrorField("phone");
                  }}
                  onBlur={() => {
                    if (phone && !normalizeAlgerianPhone(phone)) {
                      setErrors((prev) => ({
                        ...prev,
                        phone: "Numéro algérien invalide. Exemple : 0551234567 ou +213551234567",
                      }));
                    }
                  }}
                  placeholder="Numéro de téléphone"
                  autoComplete="tel"
                  className="w-full bg-transparent px-2.5 text-[13px] text-[#2B352C] placeholder:text-[#766D6E] focus:outline-none"
                />
              </label>
              {errors.phone && (
                <p className="mt-0.5 ps-2 text-[10.5px] font-medium text-[#9B3B46]">
                  {errors.phone}
                </p>
              )}
            </div>

            {/* Date du mariage (facultative) */}
            {!isMember && (
              <div>
                <label
                  onClick={openDatePicker}
                  className="flex items-center h-[43px] w-full rounded-[15px] bg-[#FFF9F8]/95 border border-[var(--farhati-blush-border)] focus-within:border-[var(--farhati-champagne)] px-2.5 shadow-[0_5px_14px_-8px_rgba(130,82,88,0.14)] transition-colors cursor-pointer"
                >
                  <span className="w-7 h-7 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[#2B352C] shrink-0">
                    <CalendarDays className="w-3.5 h-3.5" />
                  </span>
                  <input
                    ref={dateInputRef}
                    type={weddingDate || dateFocused ? "date" : "text"}
                    value={weddingDate}
                    onFocus={() => setDateFocused(true)}
                    onBlur={() => setDateFocused(false)}
                    onChange={(e) => setWeddingDate(e.target.value)}
                    placeholder="Date du mariage (facultative)"
                    aria-label="Date du mariage (facultative)"
                    className="w-full bg-transparent px-2.5 text-[13px] text-[#2B352C] placeholder:text-[#766D6E] focus:outline-none cursor-pointer"
                  />
                </label>
              </div>
            )}

            {/* Mot de passe */}
            <div>
              <label
                className={`flex items-center h-[43px] w-full rounded-[15px] bg-[#FFF9F8]/95 border px-2.5 shadow-[0_5px_14px_-8px_rgba(130,82,88,0.14)] transition-colors ${
                  errors.password
                    ? "border-[#C95A66]"
                    : "border-[var(--farhati-blush-border)] focus-within:border-[var(--farhati-champagne)]"
                }`}
              >
                <span className="w-7 h-7 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[#2B352C] shrink-0">
                  <Lock className="w-3.5 h-3.5" />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    clearErrorField("password");
                  }}
                  placeholder="Mot de passe"
                  autoComplete="new-password"
                  className="w-full bg-transparent px-2.5 text-[13px] text-[#2B352C] placeholder:text-[#766D6E] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={
                    showPassword
                      ? "Masquer le mot de passe"
                      : "Afficher le mot de passe"
                  }
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#4D584C] hover:text-[var(--farhati-forest)] cursor-pointer shrink-0"
                >
                  {showPassword ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeOff className="w-4 h-4" />
                  )}
                </button>
              </label>

              {/* Password Strength Rules Indicator */}
              <div className="mt-1 flex flex-wrap gap-x-2.5 gap-y-0.5 ps-1">
                {[
                  { ok: hasMinLen, label: "6 caractères min." },
                  { ok: hasLetter, label: "1 lettre" },
                  { ok: hasDigit, label: "1 chiffre" },
                ].map((rule) => (
                  <span
                    key={rule.label}
                    className={`inline-flex items-center gap-1 text-[10.5px] ${
                      rule.ok
                        ? "text-[#334A34] font-semibold"
                        : "text-[#766D6E]"
                    }`}
                  >
                    <Check
                      className={`w-3 h-3 ${
                        rule.ok ? "opacity-100" : "opacity-35"
                      }`}
                    />
                    {rule.label}
                  </span>
                ))}
              </div>

              {errors.password && (
                <p className="mt-0.5 ps-2 text-[10.5px] font-medium text-[#9B3B46]">
                  {errors.password}
                </p>
              )}
            </div>

            {/* Confirmer le mot de passe */}
            <div>
              <label
                className={`flex items-center h-[43px] w-full rounded-[15px] bg-[#FFF9F8]/95 border px-2.5 shadow-[0_5px_14px_-8px_rgba(130,82,88,0.14)] transition-colors ${
                  errors.confirmPassword
                    ? "border-[#C95A66]"
                    : "border-[var(--farhati-blush-border)] focus-within:border-[var(--farhati-champagne)]"
                }`}
              >
                <span className="w-7 h-7 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[#2B352C] shrink-0">
                  <ShieldCheck className="w-3.5 h-3.5" />
                </span>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value);
                    clearErrorField("confirmPassword");
                  }}
                  placeholder="Confirmer le mot de passe"
                  autoComplete="new-password"
                  className="w-full bg-transparent px-2.5 text-[13px] text-[#2B352C] placeholder:text-[#766D6E] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword
                      ? "Masquer la confirmation"
                      : "Afficher la confirmation"
                  }
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#4D584C] hover:text-[var(--farhati-forest)] cursor-pointer shrink-0"
                >
                  {showConfirmPassword ? (
                    <Eye className="w-4 h-4" />
                  ) : (
                    <EyeOff className="w-4 h-4" />
                  )}
                </button>
              </label>
              {errors.confirmPassword && (
                <p className="mt-0.5 ps-2 text-[10.5px] font-medium text-[#9B3B46]">
                  {errors.confirmPassword}
                </p>
              )}
            </div>

            {/* Case Conditions d'utilisation & Confidentialité */}
            <div className="pt-0.5">
              <div className="flex items-start gap-2.5 text-start">
                <button
                  type="button"
                  role="checkbox"
                  aria-checked={acceptedTerms}
                  onClick={() => {
                    setAcceptedTerms((prev) => !prev);
                    clearErrorField("terms");
                  }}
                  aria-label="Accepter les conditions"
                  className={`mt-0.5 w-[18px] h-[18px] rounded-[5px] flex items-center justify-center border shrink-0 transition-colors cursor-pointer ${
                    acceptedTerms
                      ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)] text-white"
                      : "bg-[#FFF9F8] border-[#C9B7B8] text-transparent"
                  }`}
                >
                  <Check className="w-3 h-3 stroke-[2.8]" />
                </button>
                <span className="text-[11px] leading-snug text-[#2B352C]">
                  J&apos;accepte les{" "}
                  <button
                    type="button"
                    onClick={() => setLegalModal("terms")}
                    className="underline underline-offset-2 font-medium hover:text-[var(--farhati-forest)] cursor-pointer"
                  >
                    conditions d&apos;utilisation
                  </button>{" "}
                  et la{" "}
                  <button
                    type="button"
                    onClick={() => setLegalModal("privacy")}
                    className="underline underline-offset-2 font-medium hover:text-[var(--farhati-forest)] cursor-pointer"
                  >
                    politique de confidentialité
                  </button>
                </span>
              </div>
              {errors.terms && (
                <p className="mt-0.5 ps-7 text-[10.5px] font-medium text-[#9B3B46]">
                  {errors.terms}
                </p>
              )}
            </div>

            {serverError && (
              <div
                role="alert"
                className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3 py-2 text-center text-[11.5px] font-medium text-[#9B3B46]"
              >
                {serverError}
              </div>
            )}

            {/* Bouton Créer mon compte */}
            <button
              type="submit"
              disabled={loading}
              className="farhati-btn-primary w-full h-[46px] mt-1 text-[15px] font-medium inline-flex items-center justify-center cursor-pointer disabled:opacity-70"
            >
              {loading ? "Création du compte..." : "Créer mon compte"}
            </button>
          </form>

          {/* Footer: Déjà un compte ? Se connecter */}
          <footer className="mt-2 text-center">
            <p className="text-[12.5px] text-[#4D584C]">
              Déjà un compte ?{" "}
              <button
                type="button"
                onClick={() => navigate("connexion")}
                className="font-bold text-[#2B352C] hover:text-[var(--farhati-forest)] hover:underline transition-colors cursor-pointer"
              >
                Se connecter
              </button>
            </p>
          </footer>
        </div>
      </section>

      <Modal
        open={legalModal !== null}
        onClose={() => setLegalModal(null)}
        title={
          legalModal === "terms"
            ? "Conditions d'utilisation FARHATI"
            : "Politique de confidentialité FARHATI"
        }
      >
        <div className="space-y-3 text-xs leading-relaxed text-[#4E5A4E]">
          {legalModal === "terms" ? (
            <>
              <p>
                FARHATI met à disposition des futures mariées un espace privé pour
                préparer leur mariage et collaborer sereinement avec leurs proches.
              </p>
              <p>
                La mariée demeure l&apos;unique propriétaire et gestionnaire de son
                espace de collaboration et contrôle individuellement les accès
                accordés à chaque membre.
              </p>
            </>
          ) : (
            <>
              <p>
                Vos informations personnelles (email, numéro de téléphone,
                journal privé dans Mon Espace) sont strictement confidentielles.
              </p>
              <p>
                Aucun membre invité ne peut consulter vos données personnelles
                privées, modifier vos permissions ou inviter des personnes sans
                votre autorisation explicite.
              </p>
            </>
          )}
          <button
            type="button"
            onClick={() => setLegalModal(null)}
            className="w-full min-h-[42px] rounded-full bg-[#334A34] text-white text-xs font-semibold cursor-pointer"
          >
            Fermer
          </button>
        </div>
      </Modal>
    </main>
  );
}

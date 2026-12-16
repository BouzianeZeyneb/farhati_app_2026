import React, { useEffect, useState } from "react";
import { Check, Eye, EyeOff, Heart, Lock, Mail } from "lucide-react";
import { BienvenueCrownLogo } from "../components/BienvenueArtwork";
import { FloralCorner } from "../components/FarhatiArtwork";
import type { RouteId } from "../routes";
import { useCollaboration } from "../store/collaborationContext";

function ConnexionGoldenArchSVG() {
  return (
    <svg
      viewBox="0 0 390 420"
      className="pointer-events-none select-none absolute top-0 inset-x-0 w-full h-[50%]"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="connexionArchGold" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#D5AE5D" stopOpacity="0.92" />
          <stop offset="68%" stopColor="#CFA452" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#CFA452" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="connexionArchGlow" cx="50%" cy="38%" r="52%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.88" />
          <stop offset="65%" stopColor="#FFF7F6" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#FCF2F3" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Luminous Soft Arch Interior */}
      <path
        d="M42 390 L42 186 C42 114, 114 66, 195 34 C276 66, 348 114, 348 186 L348 390 Z"
        fill="url(#connexionArchGlow)"
      />
      {/* Golden Pointed Arch Outline */}
      <path
        d="M42 390 L42 186 C42 114, 114 66, 195 34 C276 66, 348 114, 348 186 L348 390"
        fill="none"
        stroke="url(#connexionArchGold)"
        strokeWidth="1.9"
      />
      <path
        d="M50 385 L50 190 C50 122, 118 76, 195 45 C272 76, 340 122, 340 190 L340 385"
        fill="none"
        stroke="url(#connexionArchGold)"
        strokeWidth="0.7"
        opacity="0.55"
      />
    </svg>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.72 2.88c2.18-2.01 3.7-4.97 3.7-8.7z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
      />
      <path
        fill="#34A853"
        d="M12 23c3.24 0 5.95-1.08 7.93-2.93l-3.72-2.88c-1.08.72-2.45 1.16-4.21 1.16-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#1877F2" />
      <path
        fill="#FFFFFF"
        d="M15.12 13.06l.48-3.1h-2.97V7.95c0-.85.42-1.67 1.75-1.67h1.35V3.64S14.5 3.43 13.33 3.43c-2.45 0-4.05 1.48-4.05 4.17v2.36H6.56v3.1h2.72v7.5a10.9 10.9 0 003.35 0v-7.5h2.49z"
      />
    </svg>
  );
}

export function ConnexionScreen({
  navigate,
}: {
  navigate: (to: RouteId) => void;
  goBack?: () => void;
}) {
  const {
    loginAccount,
    setSelectedProfileType,
    pendingInviteToken,
    loading,
    error,
    clearError,
  } = useCollaboration();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [socialNotice, setSocialNotice] = useState<string | null>(null);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSocialNotice(null);
    clearError();

    if (!identifier.trim() || !password.trim()) {
      setErrorMsg("Veuillez remplir tous les champs");
      return;
    }

    setErrorMsg(null);
    const result = await loginAccount({
      identifier: identifier.trim(),
      password,
      rememberMe,
    });
    if (!result.ok || !result.user) {
      return;
    }

    if (result.user?.profileType === "MEMBRE") {
      if (pendingInviteToken || !result.spaces || result.spaces.length === 0) {
        navigate("rejoindre-espace");
      } else {
        navigate("accueil");
      }
      return;
    }

    navigate("trousseau");
  };

  const handleSocialClick = () => {
    setErrorMsg(null);
    clearError();
    setSocialNotice("Connexion sociale bientôt disponible");
  };

  return (
    <main className="min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center sm:py-4 sm:px-4">
      <section
        aria-label="Connexion FARHATI"
        className="relative w-full min-h-[100dvh] sm:min-h-0 sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_72px_-20px_rgba(110,72,78,0.20)] sm:border sm:border-[var(--farhati-blush-border)] farhati-blush-bg flex flex-col justify-between px-6 pt-8 pb-6"
      >
        {/* Golden Pointed Arch & Corner Florals */}
        <ConnexionGoldenArchSVG />
        <FloralCorner
          position="top-right"
          className="absolute top-2 w-28 h-24 opacity-90"
        />
        <FloralCorner
          position="bottom-left"
          className="absolute w-24 h-20 opacity-85"
        />
        <FloralCorner
          position="bottom-right"
          className="absolute w-28 h-24 opacity-90"
        />

        {/* Header: Crown Logo + Title + Subtitle */}
        <header className="relative z-10 flex flex-col items-center text-center pt-1">
          <BienvenueCrownLogo />

          <h1 className="font-display text-[31px] sm:text-[33px] font-bold text-[#222D23] leading-tight mt-2.5">
            Bienvenue !
          </h1>

          <p className="mt-1.5 text-[13.5px] sm:text-[14px] text-[#354235] leading-snug max-w-[260px]">
            Connectez-vous pour continuer
            <span className="block">
              votre voyage de mariage{" "}
              <Heart
                className="inline-block w-3.5 h-3.5 text-[var(--farhati-forest)] align-middle ms-0.5 -mt-0.5"
                strokeWidth={1.8}
              />
            </span>
          </p>
        </header>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="relative z-10 w-full flex flex-col gap-3 my-auto py-3"
        >
          {/* Email ou numéro de téléphone */}
          <label className="relative flex items-center h-[52px] w-full rounded-[18px] bg-[#FFF9F8]/95 border border-[var(--farhati-blush-border)] shadow-[0_6px_16px_-8px_rgba(130,82,88,0.14)] px-3 focus-within:border-[var(--farhati-champagne)] transition-colors">
            <span className="w-8 h-8 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[#2B352C] shrink-0">
              <Mail className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (errorMsg) setErrorMsg(null);
                if (error) clearError();
              }}
              placeholder="Email ou numéro de téléphone"
              autoComplete="username"
              className="w-full bg-transparent px-3 text-[13.5px] text-[#2B352C] placeholder:text-[#766D6E] focus:outline-none"
            />
          </label>

          {/* Mot de passe */}
          <label className="relative flex items-center h-[52px] w-full rounded-[18px] bg-[#FFF9F8]/95 border border-[var(--farhati-blush-border)] shadow-[0_6px_16px_-8px_rgba(130,82,88,0.14)] px-3 focus-within:border-[var(--farhati-champagne)] transition-colors">
            <span className="w-8 h-8 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[#2B352C] shrink-0">
              <Lock className="w-4 h-4" />
            </span>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (errorMsg) setErrorMsg(null);
                if (error) clearError();
              }}
              placeholder="Mot de passe"
              autoComplete="current-password"
              className="w-full bg-transparent px-3 text-[13.5px] text-[#2B352C] placeholder:text-[#766D6E] focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={
                showPassword
                  ? "Masquer le mot de passe"
                  : "Afficher le mot de passe"
              }
              className="w-9 h-9 rounded-full flex items-center justify-center text-[#4D584C] hover:text-[var(--farhati-forest)] hover:bg-[#FCEEEF]/70 transition-colors cursor-pointer shrink-0"
            >
              {showPassword ? (
                <Eye className="w-4 h-4" />
              ) : (
                <EyeOff className="w-4 h-4" />
              )}
            </button>
          </label>

          {/* Se souvenir de moi */}
          <div className="flex items-center justify-start pt-0.5 ps-0.5">
            <button
              type="button"
              role="checkbox"
              aria-checked={rememberMe}
              onClick={() => setRememberMe((prev) => !prev)}
              className="inline-flex items-center gap-2.5 cursor-pointer group"
            >
              <span
                className={`w-[18px] h-[18px] rounded-[5px] flex items-center justify-center border transition-colors ${
                  rememberMe
                    ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)] text-white"
                    : "bg-[#FFF9F8] border-[#C9B7B8] text-transparent"
                }`}
              >
                <Check className="w-3 h-3 stroke-[2.8]" />
              </span>
              <span className="text-[13px] font-medium text-[#2B352C] group-hover:text-[var(--farhati-forest)]">
                Se souvenir de moi
              </span>
            </button>
          </div>

          {/* Inline Error Message */}
          {(errorMsg || error) && (
            <div
              role="alert"
              className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-center text-[12.5px] font-medium text-[#9B3B46]"
            >
              {errorMsg || error}
            </div>
          )}

          {/* Bouton Se connecter */}
          <button
            type="submit"
            disabled={loading}
            className="farhati-btn-primary w-full h-[48px] mt-1 text-[15px] font-medium inline-flex items-center justify-center cursor-pointer disabled:opacity-70"
          >
            {loading ? "Connexion..." : "Se connecter"}
          </button>

          {/* Séparateur ou */}
          <div className="flex items-center gap-3 py-1">
            <span className="flex-1 h-px bg-[#DFC8CA]" />
            <span className="text-[13px] font-semibold text-[#2B352C]">ou</span>
            <span className="flex-1 h-px bg-[#DFC8CA]" />
          </div>

          {/* Boutons Google & Facebook */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleSocialClick}
              className="h-[46px] rounded-[16px] bg-[#FFFDFC]/95 border border-[var(--farhati-blush-border)] shadow-[0_6px_16px_-10px_rgba(130,82,88,0.18)] hover:border-[var(--farhati-champagne)] flex items-center justify-center gap-2 text-[13.5px] font-semibold text-[#2B352C] active:scale-[0.98] transition-all cursor-pointer"
            >
              <GoogleIcon />
              <span>Google</span>
            </button>

            <button
              type="button"
              onClick={handleSocialClick}
              className="h-[46px] rounded-[16px] bg-[#FFFDFC]/95 border border-[var(--farhati-blush-border)] shadow-[0_6px_16px_-10px_rgba(130,82,88,0.18)] hover:border-[var(--farhati-champagne)] flex items-center justify-center gap-2 text-[13.5px] font-semibold text-[#2854A8] active:scale-[0.98] transition-all cursor-pointer"
            >
              <FacebookIcon />
              <span>Facebook</span>
            </button>
          </div>

          {socialNotice && (
            <p
              role="status"
              className="text-center text-[12px] font-medium text-[var(--farhati-forest)] bg-[#FFF9F8]/90 border border-[var(--farhati-blush-border)] rounded-full py-1 px-3 mx-auto"
            >
              {socialNotice}
            </p>
          )}
        </form>

        {/* Footer Links */}
        <footer className="relative z-10 flex flex-col items-center text-center gap-3 pb-1">
          <button
            type="button"
            onClick={() => navigate("mot-de-passe-oublie")}
            className="text-[13px] font-medium text-[#2B352C] underline underline-offset-2 hover:text-[var(--farhati-forest)] transition-colors cursor-pointer"
          >
            Mot de passe oublié ?
          </button>

          <p className="text-[12.5px] text-[#4D584C]">
            Vous n&apos;avez pas de compte ?{" "}
            <button
              type="button"
              onClick={() => {
                setSelectedProfileType(null);
                navigate("commencer");
              }}
              className="font-bold text-[#2B352C] hover:text-[var(--farhati-forest)] hover:underline transition-colors cursor-pointer"
            >
              Créer un compte
            </button>
          </p>
        </footer>
      </section>
    </main>
  );
}

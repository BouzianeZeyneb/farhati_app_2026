import React, { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  Crown,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import { BienvenueCrownLogo } from "../components/BienvenueArtwork";
import { CollabInviteEnvelopeSVG } from "../components/CollaborationArtwork";
import { FloralCorner } from "../components/FarhatiArtwork";
import type { RouteId } from "../routes";
import { useCollaboration } from "../store/collaborationContext";
import { MemberJoinFlowScreen } from "./member/MemberJoinScreens";

/* =========================================================================
   Shared Decorative Artworks (FARHATI Blush / Ivory / Forest / Gold)
   ========================================================================= */

function ProfilePortraitSVG({ variant }: { variant: "bride" | "member" }) {
  const isBride = variant === "bride";
  const scarfMain = isBride ? "#FBF4F3" : "#F3EBDC";
  const scarfFold = isBride ? "#EED7DA" : "#E3D6C1";
  const haloBg = isBride ? "#FCEEEF" : "#F7F2E8";

  return (
    <svg viewBox="0 0 120 124" className="w-24 h-24 mx-auto" aria-hidden="true">
      <defs>
        <radialGradient id={`halo-${variant}`} cx="50%" cy="48%" r="50%">
          <stop offset="0%" stopColor={haloBg} />
          <stop offset="100%" stopColor="#FFFDFB" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`skin-${variant}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FCE4D4" />
          <stop offset="100%" stopColor="#EDBFA7" />
        </linearGradient>
      </defs>

      <circle cx="60" cy="60" r="54" fill={`url(#halo-${variant})`} />

      {/* Outer Hijab Drape */}
      <path
        d="M28 112 C30 82, 42 74, 60 74 C78 74, 90 82, 92 112 Z"
        fill={scarfMain}
        stroke="#DFCBBF"
        strokeWidth="1"
      />
      <path
        d="M36 52 C36 28, 84 28, 84 52 C86 68, 78 86, 60 88 C42 86, 34 68, 36 52 Z"
        fill={scarfMain}
        stroke="#DFCBBF"
        strokeWidth="1"
      />

      {/* Face */}
      <ellipse
        cx={isBride ? 63 : 60}
        cy="54"
        rx="16"
        ry="19"
        fill={`url(#skin-${variant})`}
      />
      {/* Gentle brows & eyes */}
      <path
        d={isBride ? "M56 49 Q60 46 65 48" : "M50 48 Q54 46 57 48"}
        fill="none"
        stroke="#4B372E"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d={isBride ? "M68 48 Q72 46 75 49" : "M63 48 Q66 46 70 48"}
        fill="none"
        stroke="#4B372E"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx={isBride ? 61 : 54} cy="53" r="1.4" fill="#3D2C24" />
      <circle cx={isBride ? 71 : 66} cy="53" r="1.4" fill="#3D2C24" />
      <path
        d={isBride ? "M63 63 Q67 65.5 71 63" : "M56 63 Q60 65.5 64 63"}
        fill="none"
        stroke="#C57D73"
        strokeWidth="1.4"
        strokeLinecap="round"
      />

      {/* Inner Hijab Fold */}
      <path
        d="M36 52 C39 32, 81 32, 84 52 C74 39, 48 40, 42 58 C39 68, 46 80, 62 84 C50 92, 34 80, 36 52 Z"
        fill="#FFFFFF"
        stroke={scarfFold}
        strokeWidth="0.9"
      />
      <path
        d="M42 84 Q60 96 78 84 Q70 98 60 100 Q50 98 42 84 Z"
        fill={scarfFold}
        opacity="0.7"
      />

      {/* Subtle bridal pearl crown accent for Mariée */}
      {isBride && (
        <g transform="translate(46, 20)">
          <path
            d="M4 14 L8 6 L14 11 L18 4 L22 11 L28 6 L31 14"
            fill="none"
            stroke="#C9A35A"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="18" cy="3.5" r="1.7" fill="#E6C984" />
          <circle cx="8" cy="5.5" r="1.3" fill="#E6C984" />
          <circle cx="28" cy="5.5" r="1.3" fill="#E6C984" />
        </g>
      )}
    </svg>
  );
}

function SmsPhoneIllustrationSVG() {
  return (
    <div className="mx-auto w-[164px] h-[112px] flex items-center justify-center select-none pointer-events-none">
      <svg viewBox="0 0 180 120" className="w-full h-full" aria-hidden="true">
        <ellipse cx="38" cy="78" rx="13" ry="5" transform="rotate(-36 38 78)" fill="#7A9175" opacity="0.82" />
        <ellipse cx="28" cy="62" rx="10" ry="4.5" transform="rotate(-62 28 62)" fill="#94AA8B" opacity="0.8" />
        <ellipse cx="52" cy="92" rx="12" ry="4.8" transform="rotate(-14 52 92)" fill="#627B5E" opacity="0.78" />
        <rect
          x="64"
          y="16"
          width="52"
          height="88"
          rx="11"
          fill="#62735E"
          stroke="#4A5947"
          strokeWidth="1.8"
        />
        <rect x="69" y="23" width="42" height="72" rx="7" fill="#FBF8F3" />
        <rect x="82" y="19" width="16" height="2.4" rx="1.2" fill="#E6DFD3" />
        <g transform="translate(106, 40)">
          <circle cx="22" cy="22" r="21" fill="#F9DDE0" stroke="#DFB4BA" strokeWidth="1.2" />
          <path
            d="M8 34 L2 40 L12 37 Z"
            fill="#F9DDE0"
            stroke="#DFB4BA"
            strokeWidth="1"
          />
          <path
            d="M22 17 C19.5 13.5, 13.5 14.5, 13.5 19.5 C13.5 24, 22 30, 22 30 C22 30, 30.5 24, 30.5 19.5 C30.5 14.5, 24.5 13.5, 22 17 Z"
            fill="#DF8D98"
            stroke="#FFFDF9"
            strokeWidth="1"
          />
        </g>
      </svg>
    </div>
  );
}

function SuccessCheckBadgeSVG() {
  return (
    <div className="mx-auto w-[148px] h-[126px] flex items-center justify-center select-none pointer-events-none">
      <svg viewBox="0 0 160 130" className="w-full h-full" aria-hidden="true">
        <ellipse cx="32" cy="84" rx="13" ry="5" transform="rotate(-48 32 84)" fill="#8FA687" opacity="0.82" />
        <ellipse cx="26" cy="64" rx="10" ry="4.5" transform="rotate(-70 26 64)" fill="#7A9175" opacity="0.78" />
        <ellipse cx="44" cy="98" rx="11" ry="4.6" transform="rotate(-16 44 98)" fill="#A3B69B" opacity="0.8" />
        <ellipse cx="128" cy="84" rx="13" ry="5" transform="rotate(48 128 84)" fill="#8FA687" opacity="0.82" />
        <ellipse cx="134" cy="64" rx="10" ry="4.5" transform="rotate(70 134 64)" fill="#7A9175" opacity="0.78" />
        <ellipse cx="116" cy="98" rx="11" ry="4.6" transform="rotate(16 116 98)" fill="#A3B69B" opacity="0.8" />

        <circle cx="80" cy="64" r="46" fill="#F8F3EC" stroke="#98A990" strokeWidth="2.4" />
        <circle cx="80" cy="64" r="40" fill="#FDF9F4" stroke="#DCE4D8" strokeWidth="1.2" />

        <path
          d="M62 65 L74 77 L99 50"
          fill="none"
          stroke="#486346"
          strokeWidth="6.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <circle cx="80" cy="14" r="2.2" fill="#D5B263" />
        <circle cx="114" cy="30" r="1.8" fill="#D5B263" />
        <circle cx="46" cy="30" r="1.8" fill="#D5B263" />
      </svg>
    </div>
  );
}

function AuthShell({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center sm:py-4 sm:px-4">
      <section
        aria-label={label}
        className="relative w-full min-h-[100dvh] sm:min-h-0 sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_72px_-20px_rgba(110,72,78,0.20)] sm:border sm:border-[var(--farhati-blush-border)] farhati-blush-bg flex flex-col justify-between px-6 pt-6 pb-6"
      >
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
          className="absolute w-24 h-20 opacity-85"
        />
        <div className="relative z-10 flex-1 overflow-y-auto flex flex-col justify-between">
          {children}
        </div>
      </section>
    </main>
  );
}

function formatCountdown(seconds: number): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/* =========================================================================
   1. CommencerScreen ("commencer") — Unique Profile Choice Screen
   ========================================================================= */
export function CommencerScreen({
  navigate,
}: {
  navigate: (to: RouteId) => void;
  goBack?: () => void;
}) {
  const { selectedProfileType, setSelectedProfileType } = useCollaboration();
  const [choiceHint, setChoiceHint] = useState<string | null>(null);

  const chooseRole = (role: "bride" | "member") => {
    setSelectedProfileType(role);
    setChoiceHint(null);
  };

  const handleContinue = () => {
    if (!selectedProfileType) {
      setChoiceHint(
        "Veuillez sélectionner « Je suis la Mariée » ou « Je suis un Membre » pour continuer."
      );
      return;
    }
    navigate(
      sessionStorage.getItem("farhati:auth-mode") === "login"
        ? "connexion"
        : "inscription"
    );
  };

  return (
    <AuthShell label="Choix du profil FARHATI">
      <header className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={() => navigate("connexion")}
          aria-label="Retour à la connexion"
          className="w-9 h-9 -ms-1 rounded-full flex items-center justify-center text-[#222D23] hover:bg-[#FFF9F8]/70 cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <span className="text-[12px] font-semibold text-[#6A7468]">
          Nouveau compte
        </span>
        <span className="w-9" aria-hidden="true" />
      </header>

      <div className="flex flex-col items-center text-center pt-1">
        <BienvenueCrownLogo />
        <h1 className="font-display text-[25px] font-bold text-[#222D23] leading-snug mt-2">
          Choisissez votre profil
        </h1>
        <p className="text-[12.5px] text-[#4E5A4E] mt-1 max-w-[270px]">
          Sélectionnez votre rôle pour créer votre espace FARHATI.
        </p>
      </div>

      {/* Detailed Option 1 (Mariée) & Option 2 (Membre) cards — signup only */}
      <div className="my-auto py-3 space-y-2.5">
        <button
          type="button"
          onClick={() => chooseRole("bride")}
          aria-pressed={selectedProfileType === "bride"}
          className={`relative w-full rounded-[22px] p-3.5 text-start transition-all cursor-pointer border ${
            selectedProfileType === "bride"
              ? "bg-[#FFFDFC] border-[#C9A35A] ring-2 ring-[#C9A35A]/30 shadow-[0_12px_24px_-12px_rgba(169,133,62,0.35)]"
              : "bg-[#FFF9F8]/95 border-[var(--farhati-blush-border)] shadow-[0_8px_18px_-12px_rgba(130,82,88,0.18)] hover:border-[#D7A9B0]"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-[16px] bg-[#FCEEEF]/80 flex items-center justify-center shrink-0 overflow-hidden">
              <div className="scale-[0.65]">
                <ProfilePortraitSVG variant="bride" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14.5px] font-bold text-[#222D23]">
                  Je suis la Mariée
                </span>
                {selectedProfileType === "bride" && (
                  <span className="w-5 h-5 rounded-full bg-[#334A34] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 stroke-[2.8]" />
                  </span>
                )}
              </div>
              <ul className="mt-1.5 space-y-0.5 text-[11px] text-[#4E5A4E] leading-snug">
                <li>• Propriétaire de son espace de préparation</li>
                <li>• Peut créer son espace Collaboration</li>
                <li>• Peut inviter ses proches</li>
                <li>• Peut gérer les membres et leurs permissions</li>
              </ul>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => chooseRole("member")}
          aria-pressed={selectedProfileType === "member"}
          className={`relative w-full rounded-[22px] p-3.5 text-start transition-all cursor-pointer border ${
            selectedProfileType === "member"
              ? "bg-[#FFFDFC] border-[#334A34] ring-2 ring-[#334A34]/25 shadow-[0_12px_24px_-12px_rgba(51,74,52,0.28)]"
              : "bg-[#FFF9F8]/95 border-[var(--farhati-blush-border)] shadow-[0_8px_18px_-12px_rgba(130,82,88,0.18)] hover:border-[#7A9175]"
          }`}
        >
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-[16px] bg-[#F7F1E7]/90 flex items-center justify-center shrink-0 overflow-hidden">
              <div className="scale-[0.65]">
                <ProfilePortraitSVG variant="member" />
              </div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[14.5px] font-bold text-[#222D23]">
                  Je suis un Membre
                </span>
                {selectedProfileType === "member" && (
                  <span className="w-5 h-5 rounded-full bg-[#334A34] text-white flex items-center justify-center shrink-0">
                    <Check className="w-3 h-3 stroke-[2.8]" />
                  </span>
                )}
              </div>
              <ul className="mt-1.5 space-y-0.5 text-[11px] text-[#4E5A4E] leading-snug">
                <li>• Proche de la mariée</li>
                <li>• Souhaite rejoindre un espace existant</li>
                <li>• Participe selon les permissions accordées</li>
              </ul>
            </div>
          </div>
        </button>

        {choiceHint && (
          <p
            role="alert"
            className="text-center text-[12px] font-medium text-[#9B3B46] bg-[#FDF1F2] border border-[#E7B6BC] rounded-2xl px-3 py-2"
          >
            {choiceHint}
          </p>
        )}
      </div>

      <div className="space-y-3 pb-1 text-center">
        <button
          type="button"
          onClick={handleContinue}
          className="farhati-btn-primary w-full h-[50px] text-[15px] font-medium inline-flex items-center justify-center cursor-pointer"
        >
          Continuer
        </button>

        <p className="text-[12.5px] text-[#4D584C]">
          Déjà un compte ?{" "}
          <button
            type="button"
            onClick={() => navigate("connexion")}
            className="font-bold text-[#2B352C] hover:text-[var(--farhati-forest)] hover:underline cursor-pointer"
          >
            Se connecter
          </button>
        </p>
      </div>
    </AuthShell>
  );
}

/* =========================================================================
   2 & 3. OTP Verification Screens (Email & SMS)
   ========================================================================= */
function OtpVerificationView({
  channel,
  navigate,
}: {
  channel: "email" | "sms";
  navigate: (to: RouteId) => void;
}) {
  const {
    user,
    pendingVerification,
    verifyCode,
    resendCode,
    loading,
    error,
    clearError,
  } = useCollaboration();

  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [countdown, setCountdown] = useState<number>(59);
  const [resentMsg, setResentMsg] = useState<string | null>(null);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    setDigits(["", "", "", "", "", ""]);
    setCountdown(59);
    setResentMsg(null);
    clearError();
  }, [channel, clearError]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const handleDigitChange = (idx: number, raw: string) => {
    clearError();
    const cleaned = raw.replace(/\D/g, "");
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[idx] = "";
        return next;
      });
      return;
    }

    if (cleaned.length > 1) {
      const slice = cleaned.slice(0, 6).split("");
      const next = ["", "", "", "", "", ""];
      for (let i = 0; i < 6; i += 1) {
        next[i] = slice[i] || "";
      }
      setDigits(next);
      const focusIdx = Math.min(5, slice.length);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[idx] = cleaned;
      return next;
    });
    if (idx < 5) {
      inputRefs.current[idx + 1]?.focus();
    }
  };

  const handleKeyDown = (
    idx: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !digits[idx] && idx > 0) {
      inputRefs.current[idx - 1]?.focus();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = digits.join("");
    const result = await verifyCode(
      channel,
      code,
      channel === "email" && Boolean(user?.phone)
    );
    if (!result.ok) return;
    if (result.nextChannel === "sms") {
      navigate("verification-telephone");
    } else {
      navigate("confirmation-compte");
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || loading) return;
    setResentMsg(null);
    const ok = await resendCode(channel);
    if (ok) {
      setCountdown(59);
      setResentMsg("Un nouveau code vient d'être généré.");
    }
  };

  const targetDisplay =
    pendingVerification?.channel === channel
      ? pendingVerification.target
      : channel === "email"
        ? user?.email || user?.emailOrPhone
        : user?.phone;

  const previewCode =
    pendingVerification?.channel === channel
      ? pendingVerification.previewCode
      : undefined;

  return (
    <AuthShell
      label={
        channel === "email"
          ? "Vérifiez votre email"
          : "Vérifiez votre numéro"
      }
    >
      <header className="flex items-center justify-between">
        <button
          type="button"
          onClick={() =>
            navigate(
              channel === "sms" && user?.email
                ? "verification-email"
                : "inscription"
            )
          }
          aria-label="Retour"
          className="w-9 h-9 -ms-1 rounded-full flex items-center justify-center text-[#222D23] hover:bg-[#FFF9F8]/70 cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <span className="w-9" aria-hidden="true" />
      </header>

      <div className="text-center space-y-2 mt-1">
        <h1 className="font-display text-[28px] font-bold text-[#222D23] leading-tight">
          {channel === "email"
            ? "Vérifiez votre email"
            : "Vérifiez votre numéro"}
        </h1>
        <p className="text-[13px] text-[#354235] leading-snug max-w-[260px] mx-auto">
          {channel === "email"
            ? "Nous avons envoyé un code à votre adresse email"
            : "Saisissez le code envoyé par SMS"}
        </p>
        {targetDisplay && (
          <p className="text-[12px] font-semibold text-[#334A34]">
            {targetDisplay}
          </p>
        )}
      </div>

      <div className="my-2">
        {channel === "email" ? (
          <CollabInviteEnvelopeSVG />
        ) : (
          <SmsPhoneIllustrationSVG />
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="text-center text-[13px] font-bold text-[#222D23]">
          Entrez le code à 6 chiffres
        </div>

        <div className="grid grid-cols-6 gap-2 max-w-[300px] mx-auto" dir="ltr">
          {digits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => {
                inputRefs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={digit}
              onChange={(e) => handleDigitChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              aria-label={`Chiffre ${idx + 1}`}
              className="h-[52px] w-full rounded-[14px] bg-[#FFFDFB] border border-[#E5D3D5] shadow-[0_6px_14px_-10px_rgba(130,82,88,0.22)] text-center text-[20px] font-semibold text-[#222D23] focus:outline-none focus:border-[#334A34] tabular-nums"
            />
          ))}
        </div>

        {previewCode && (
          <div className="rounded-2xl bg-[#FFFDF9]/90 border border-[#E2D5C1] px-3 py-2 text-center text-[11.5px] text-[#4E5A4E]">
            Aperçu de test (messagerie locale) :{" "}
            <strong className="font-mono text-[#334A34] tracking-wider">
              {previewCode}
            </strong>
          </div>
        )}

        <div className="text-center space-y-0.5 text-[12.5px] text-[#4D584C]">
          <p>Vous n&apos;avez pas reçu le code ?</p>
          <button
            type="button"
            disabled={countdown > 0 || loading}
            onClick={() => void handleResend()}
            className={`font-semibold transition-colors ${
              countdown > 0
                ? "text-[#4D584C] cursor-default"
                : "text-[#334A34] underline cursor-pointer"
            }`}
          >
            {countdown > 0
              ? `Renvoyer (${formatCountdown(countdown)})`
              : "Renvoyer le code"}
          </button>
          {resentMsg && (
            <p className="text-[11.5px] font-medium text-[#334A34] pt-1">
              {resentMsg}
            </p>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-center text-[12px] font-medium text-[#9B3B46]"
          >
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="farhati-btn-primary w-full h-[48px] text-[15px] font-medium inline-flex items-center justify-center cursor-pointer"
        >
          {loading ? "Vérification..." : "Vérifier"}
        </button>
      </form>

      <footer className="text-center pt-2 pb-1">
        <button
          type="button"
          onClick={() => navigate("connexion")}
          className="text-[13px] font-semibold text-[#222D23] hover:text-[var(--farhati-forest)] hover:underline cursor-pointer"
        >
          Retour à la connexion
        </button>
      </footer>
    </AuthShell>
  );
}

export function VerifyEmailScreen({
  navigate,
}: {
  navigate: (to: RouteId) => void;
  goBack?: () => void;
}) {
  return <OtpVerificationView channel="email" navigate={navigate} />;
}

export function VerifyPhoneScreen({
  navigate,
}: {
  navigate: (to: RouteId) => void;
  goBack?: () => void;
}) {
  return <OtpVerificationView channel="sms" navigate={navigate} />;
}

/* =========================================================================
   4. CreatePasswordScreen ("creation-mot-de-passe" & "reinitialisation")
   ========================================================================= */
export function CreatePasswordScreen({
  navigate,
  goBack,
}: {
  navigate: (to: RouteId) => void;
  goBack?: () => void;
}) {
  const { pendingPasswordReset, resetPassword, loading, error, clearError } =
    useCollaboration();

  const [tokenOrCode, setTokenOrCode] = useState(
    () =>
      pendingPasswordReset?.previewResetCode ||
      pendingPasswordReset?.previewResetToken ||
      ""
  );
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const hasMinLen = newPassword.length >= 6;
  const hasLetter = /\p{L}/u.test(newPassword);
  const hasDigit = /\d/.test(newPassword);
  const allRulesValid = hasMinLen && hasLetter && hasDigit;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setLocalError(null);

    if (!allRulesValid) {
      setLocalError(
        "Votre mot de passe doit respecter les trois critères de sécurité."
      );
      return;
    }
    if (newPassword !== confirmPassword) {
      setLocalError("Les mots de passe ne correspondent pas.");
      return;
    }
    if (!tokenOrCode.trim()) {
      setLocalError(
        "Veuillez saisir le code ou lien reçu pour valider la réinitialisation."
      );
      return;
    }

    const ok = await resetPassword({
      tokenOrCode: tokenOrCode.trim(),
      identifier: pendingPasswordReset?.identifier,
      newPassword,
    });
    if (ok) {
      navigate("confirmation-compte");
    }
  };

  return (
    <AuthShell label="Créer un nouveau mot de passe">
      <header className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => (goBack ? goBack() : navigate("connexion"))}
          aria-label="Retour"
          className="w-9 h-9 -ms-1 rounded-full flex items-center justify-center text-[#222D23] hover:bg-[#FFF9F8]/70 cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <span className="w-9" aria-hidden="true" />
      </header>

      <div className="text-center space-y-1.5 mt-2">
        <h1 className="font-display text-[28px] font-bold text-[#222D23] leading-tight">
          Créez un mot de passe
        </h1>
        <p className="text-[13px] text-[#354235]">
          Choisissez un mot de passe sécurisé
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 my-auto py-4">
        {!pendingPasswordReset?.previewResetToken && (
          <label className="relative flex items-center h-[50px] w-full rounded-[18px] bg-[#FFF9F8]/95 border border-[var(--farhati-blush-border)] px-3 shadow-[0_6px_16px_-8px_rgba(130,82,88,0.14)]">
            <span className="w-8 h-8 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[#2B352C] shrink-0">
              <KeyRound className="w-4 h-4" />
            </span>
            <input
              type="text"
              value={tokenOrCode}
              onChange={(e) => {
                setTokenOrCode(e.target.value);
                setLocalError(null);
              }}
              placeholder="Code reçu par email / SMS"
              className="w-full bg-transparent px-3 text-[13.5px] text-[#2B352C] placeholder:text-[#766D6E] focus:outline-none"
            />
          </label>
        )}

        <label className="relative flex items-center h-[50px] w-full rounded-[18px] bg-[#FFF9F8]/95 border border-[var(--farhati-blush-border)] px-3 shadow-[0_6px_16px_-8px_rgba(130,82,88,0.14)] focus-within:border-[var(--farhati-champagne)]">
          <span className="w-8 h-8 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[#2B352C] shrink-0">
            <Lock className="w-4 h-4" />
          </span>
          <input
            type={showPass ? "text" : "password"}
            value={newPassword}
            onChange={(e) => {
              setNewPassword(e.target.value);
              setLocalError(null);
            }}
            placeholder="Nouveau mot de passe"
            autoComplete="new-password"
            className="w-full bg-transparent px-3 text-[13.5px] text-[#2B352C] placeholder:text-[#766D6E] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPass((p) => !p)}
            aria-label={showPass ? "Masquer" : "Afficher"}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#4D584C] cursor-pointer"
          >
            {showPass ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
          </button>
        </label>

        <label className="relative flex items-center h-[50px] w-full rounded-[18px] bg-[#FFF9F8]/95 border border-[var(--farhati-blush-border)] px-3 shadow-[0_6px_16px_-8px_rgba(130,82,88,0.14)] focus-within:border-[var(--farhati-champagne)]">
          <span className="w-8 h-8 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[#2B352C] shrink-0">
            <ShieldCheck className="w-4 h-4" />
          </span>
          <input
            type={showConfirm ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              setLocalError(null);
            }}
            placeholder="Confirmer le mot de passe"
            autoComplete="new-password"
            className="w-full bg-transparent px-3 text-[13.5px] text-[#2B352C] placeholder:text-[#766D6E] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setShowConfirm((p) => !p)}
            aria-label={showConfirm ? "Masquer" : "Afficher"}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#4D584C] cursor-pointer"
          >
            {showConfirm ? (
              <Eye className="w-4 h-4" />
            ) : (
              <EyeOff className="w-4 h-4" />
            )}
          </button>
        </label>

        {/* Live password criteria card */}
        <div className="rounded-[18px] bg-[#FFF9F8]/85 border border-[var(--farhati-blush-border)] p-3.5 space-y-2">
          {[
            { ok: hasMinLen, label: "Au moins 6 caractères" },
            { ok: hasLetter, label: "Une lettre" },
            { ok: hasDigit, label: "Un chiffre" },
          ].map((rule) => (
            <div key={rule.label} className="flex items-center gap-2.5 text-[12.5px]">
              <span
                className={`w-4 h-4 rounded-full flex items-center justify-center transition-colors ${
                  rule.ok
                    ? "bg-[#334A34] text-white"
                    : "bg-[#EFE3E4] text-[#9A8B8C]"
                }`}
              >
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
              <span className={rule.ok ? "text-[#222D23] font-medium" : "text-[#6D6364]"}>
                {rule.label}
              </span>
            </div>
          ))}
        </div>

        {(localError || error) && (
          <div
            role="alert"
            className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-center text-[12px] font-medium text-[#9B3B46]"
          >
            {localError || error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="farhati-btn-primary w-full h-[48px] text-[15px] font-medium inline-flex items-center justify-center cursor-pointer"
        >
          {loading ? "Enregistrement..." : "Continuer"}
        </button>
      </form>

      <footer className="text-center pb-2">
        <button
          type="button"
          onClick={() => navigate("connexion")}
          className="text-[13px] font-semibold text-[#222D23] hover:text-[var(--farhati-forest)] hover:underline cursor-pointer"
        >
          Retour à la connexion
        </button>
      </footer>
    </AuthShell>
  );
}

/* =========================================================================
   5. AccountConfirmedScreen ("confirmation-compte")
   ========================================================================= */
export function AccountConfirmedScreen({
  navigate,
}: {
  navigate: (to: RouteId) => void;
  goBack?: () => void;
}) {
  const {
    user,
    spaces,
    passwordResetCompleted,
    setPasswordResetCompleted,
  } = useCollaboration();

  const isResetFlow = passwordResetCompleted;
  const isMember = !isResetFlow && user?.profileType === "MEMBRE";

  const handlePrimaryAction = () => {
    if (isResetFlow) {
      setPasswordResetCompleted(false);
      navigate("connexion");
      return;
    }
    if (isMember) {
      navigate(spaces.length > 0 ? "accueil" : "rejoindre-espace");
      return;
    }
    navigate("trousseau");
  };

  return (
    <AuthShell label="Confirmation FARHATI">
      <div />

      <div className="my-auto text-center space-y-5 px-2">
        <SuccessCheckBadgeSVG />

        <div className="space-y-2">
          <h1 className="font-display text-[29px] font-bold text-[#222D23] leading-tight">
            {isResetFlow
              ? "Mot de passe modifié !"
              : "Compte créé avec succès !"}
          </h1>

          <p className="text-[13.5px] text-[#354235] leading-relaxed max-w-[260px] mx-auto">
            {isResetFlow
              ? "Votre mot de passe a été mis à jour en toute sécurité."
              : isMember
                ? "Bienvenue sur FARHATI. Rejoignez maintenant l'espace partagé de la mariée."
                : "Votre espace FARHATI a été créé avec succès !"}
          </p>
        </div>

        <div className="pt-2 space-y-3">
          <button
            type="button"
            onClick={handlePrimaryAction}
            className="farhati-btn-primary w-full h-[50px] text-[15px] font-medium inline-flex items-center justify-center cursor-pointer"
          >
            {isResetFlow
              ? "Se connecter"
              : isMember
                ? spaces.length > 0
                  ? "Accéder à l'espace partagé"
                  : "Rejoindre un espace"
                : "Accéder à mon espace"}
          </button>

          {!isResetFlow && !isMember && (
            <button
              type="button"
              onClick={() => navigate("collaboration")}
              className="w-full h-[46px] rounded-full bg-[#FFFDFB]/95 border border-[var(--farhati-blush-border)] text-[13.5px] font-semibold text-[#334A34] inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Crown className="w-4 h-4 text-[#C9A35A]" />
              <span>Ouvrir mon espace Collaboration</span>
            </button>
          )}
        </div>
      </div>

      <div />
    </AuthShell>
  );
}

/* =========================================================================
   6. ForgotPasswordScreen ("mot-de-passe-oublie")
   ========================================================================= */
export function ForgotPasswordScreen({
  navigate,
}: {
  navigate: (to: RouteId) => void;
  goBack?: () => void;
}) {
  const { forgotPassword, loading, error, clearError } = useCollaboration();
  const [identifier, setIdentifier] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    clearError();
  }, [clearError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    setLocalError(null);
    if (!identifier.trim()) {
      setLocalError(
        "Veuillez saisir votre adresse email ou numéro de téléphone."
      );
      return;
    }
    const ok = await forgotPassword(identifier.trim());
    if (ok) {
      navigate("lien-envoye");
    }
  };

  return (
    <AuthShell label="Réinitialiser le mot de passe">
      <header className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate("connexion")}
          aria-label="Retour à la connexion"
          className="w-9 h-9 -ms-1 rounded-full flex items-center justify-center text-[#222D23] hover:bg-[#FFF9F8]/70 cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <span className="w-9" aria-hidden="true" />
      </header>

      <div className="text-center space-y-2 mt-2">
        <h1 className="font-display text-[28px] font-bold text-[#222D23] leading-tight">
          Réinitialiser le mot de passe
        </h1>
        <p className="text-[13px] text-[#354235] max-w-[260px] mx-auto leading-snug">
          Entrez votre email ou numéro de téléphone pour recevoir un lien de réinitialisation
        </p>
      </div>

      <div className="my-2">
        <CollabInviteEnvelopeSVG />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 my-auto">
        <label className="relative flex items-center h-[52px] w-full rounded-[18px] bg-[#FFF9F8]/95 border border-[var(--farhati-blush-border)] px-3 shadow-[0_6px_16px_-8px_rgba(130,82,88,0.14)] focus-within:border-[var(--farhati-champagne)]">
          <span className="w-8 h-8 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[#2B352C] shrink-0">
            <Mail className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={identifier}
            onChange={(e) => {
              setIdentifier(e.target.value);
              setLocalError(null);
            }}
            placeholder="Email ou numéro de téléphone"
            autoComplete="username"
            className="w-full bg-transparent px-3 text-[13.5px] text-[#2B352C] placeholder:text-[#766D6E] focus:outline-none"
          />
        </label>

        {(localError || error) && (
          <div
            role="alert"
            className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-center text-[12px] font-medium text-[#9B3B46]"
          >
            {localError || error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="farhati-btn-primary w-full h-[50px] text-[15px] font-medium inline-flex items-center justify-center cursor-pointer"
        >
          {loading ? "Envoi..." : "Envoyer le lien"}
        </button>
      </form>

      <footer className="text-center pb-2">
        <button
          type="button"
          onClick={() => navigate("connexion")}
          className="text-[13px] font-semibold text-[#222D23] underline underline-offset-2 hover:text-[var(--farhati-forest)] cursor-pointer"
        >
          Retour à la connexion
        </button>
      </footer>
    </AuthShell>
  );
}

/* =========================================================================
   7. ResetLinkSentScreen ("lien-envoye")
   ========================================================================= */
export function ResetLinkSentScreen({
  navigate,
}: {
  navigate: (to: RouteId) => void;
  goBack?: () => void;
}) {
  const { pendingPasswordReset } = useCollaboration();

  return (
    <AuthShell label="Lien envoyé">
      <div />

      <div className="my-auto text-center space-y-5 px-2">
        <SuccessCheckBadgeSVG />

        <div className="space-y-2">
          <h1 className="font-display text-[30px] font-bold text-[#222D23] leading-tight">
            Lien envoyé !
          </h1>
          <p className="text-[13.5px] text-[#354235] leading-relaxed max-w-[260px] mx-auto">
            Vérifiez votre boîte mail ou SMS pour réinitialiser votre mot de passe.
          </p>
        </div>

        {pendingPasswordReset?.previewResetCode && (
          <div className="rounded-2xl bg-[#FFFDF9]/92 border border-[#E2D5C1] p-3.5 space-y-2 text-center">
            <p className="text-[11.5px] text-[#4E5A4E]">
              Aperçu local — code de réinitialisation :{" "}
              <strong className="font-mono text-[#334A34]">
                {pendingPasswordReset.previewResetCode}
              </strong>
            </p>
            <button
              type="button"
              onClick={() => navigate("creation-mot-de-passe")}
              className="text-[12.5px] font-semibold text-[#334A34] underline cursor-pointer"
            >
              Ouvrir le formulaire de réinitialisation
            </button>
          </div>
        )}

        <div className="space-y-3 pt-1">
          <button
            type="button"
            onClick={() => navigate("connexion")}
            className="farhati-btn-primary w-full h-[50px] text-[15px] font-medium inline-flex items-center justify-center cursor-pointer"
          >
            Retour à la connexion
          </button>

          {!pendingPasswordReset?.previewResetCode && (
            <button
              type="button"
              onClick={() => navigate("creation-mot-de-passe")}
              className="w-full text-[12.5px] font-semibold text-[#334A34] hover:underline cursor-pointer"
            >
              J&apos;ai déjà un code de réinitialisation
            </button>
          )}
        </div>
      </div>

      <div />
    </AuthShell>
  );
}

/* =========================================================================
   8. JoinSpaceOnboardingScreen ("rejoindre-espace") — Member Onboarding
   ========================================================================= */
export function JoinSpaceOnboardingScreen({
  navigate,
  goBack,
}: {
  navigate: (to: RouteId) => void;
  goBack?: () => void;
}) {
  return <MemberJoinFlowScreen navigate={navigate} goBack={goBack} />;
}

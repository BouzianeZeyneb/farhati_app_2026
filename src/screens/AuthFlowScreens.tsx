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
import { FarhatiHeartLogo } from "../components/BienvenueArtwork";
import { CollabInviteEnvelopeSVG } from "../components/CollaborationArtwork";
import type { RouteId } from "../routes";
import { useCollaboration } from "../store/collaborationContext";
import { MemberJoinFlowScreen } from "./member/MemberJoinScreens";
import brideProfileImage from "../assets/images/profile_choice_bride.jpg";
import memberProfileImage from "../assets/images/profile_choice_member_photo.png";
import topRoses from "../assets/images/floral_roses_top_right.png";
import bottomRoses from "../assets/images/floral_roses_bottom_left.png";

/* =========================================================================
   Shared Decorative Artworks (FARHATI Blush / Ivory / Forest / Gold)
   ========================================================================= */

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
  wide = false,
}: {
  label: string;
  children: React.ReactNode;
  wide?: boolean;
}) {
  return (
    <main className="min-h-[100dvh] w-full farhati-blush-bg flex items-center justify-center sm:py-4 sm:px-4">
      <section
        aria-label={label}
        className={`relative w-full min-h-[100dvh] overflow-hidden sm:shadow-[0_28px_72px_-20px_rgba(110,72,78,0.20)] sm:border sm:border-[var(--border)] farhati-blush-bg flex flex-col justify-between px-6 pt-6 pb-6 ${wide ? "sm:min-h-[min(1000px,calc(100dvh-32px))] sm:w-[min(560px,94vw)] sm:rounded-[36px] sm:px-8 sm:py-8" : "sm:min-h-0 sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] sm:rounded-[34px]"}`}
      >
        <img src={topRoses} alt="" className="pointer-events-none absolute -right-12 -top-10 z-0 w-56 opacity-95 sm:w-72 lg:w-80" />
        <img src={bottomRoses} alt="" className="pointer-events-none absolute -bottom-12 -left-10 z-0 w-48 opacity-95 sm:w-64 lg:w-72" />
        <img src={bottomRoses} alt="" className="pointer-events-none absolute -bottom-12 -right-10 z-0 w-44 scale-x-[-1] opacity-90 sm:w-60 lg:w-64" />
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
  const { setSelectedProfileType } = useCollaboration();
  const continueAs = (role: "bride" | "member") => {
    setSelectedProfileType(role);
    navigate("inscription");
  };

  return (
    <AuthShell label="Choix du profil FARHATI" wide>
      <header className="relative z-10 flex items-center justify-between pt-1">
        <button type="button" onClick={() => navigate("connexion")} aria-label="Retour &agrave; la connexion" className="grid h-10 w-10 place-items-center rounded-full text-[var(--dark-green)] hover:bg-[var(--primary)] cursor-pointer">
          <ChevronLeft className="h-6 w-6" />
        </button>
        <span className="text-xs font-semibold tracking-wide text-[var(--text-secondary)]">Nouveau compte</span>
        <span className="w-10" aria-hidden="true" />
      </header>

      <div className="relative z-10 flex flex-col items-center text-center pt-2 pb-3 lg:pt-0">
        <FarhatiHeartLogo />
        <h1 className="font-display mt-3 max-w-3xl text-[30px] font-semibold leading-tight text-[var(--dark-green)] sm:text-[36px] lg:text-[44px]">Bienvenue dans votre espace FARHATI</h1>
        <div className="mx-auto mt-3 flex w-full max-w-md items-center gap-3 text-[var(--secondary)]" aria-hidden="true"><span className="h-px flex-1 bg-[var(--secondary)]" /><span className="text-2xl leading-none">&#9825;</span><span className="h-px flex-1 bg-[var(--secondary)]" /></div>
        <p className="mt-2 text-[15px] text-[var(--dark-green)] sm:text-[17px]">Comment souhaitez-vous rejoindre FARHATI ?</p>
      </div>

      <div className="relative z-10 my-auto space-y-4 py-3 md:space-y-4">
        <section className="overflow-hidden rounded-[26px] border border-white/90 bg-[var(--background)] shadow-[0_16px_36px_-18px_rgba(95,56,61,0.32)]">
          <div className="flex min-h-[210px] items-stretch sm:min-h-[245px] lg:min-h-[330px]">
            <div className="w-[40%] min-w-[120px] overflow-hidden bg-[var(--light-pink)] md:w-[42%]">
              <img src={brideProfileImage} alt="Illustration d&apos;une mari&eacute;e en robe blanche avec son bouquet" className="h-full min-h-[210px] w-full object-cover object-center sm:min-h-[245px] lg:min-h-[330px]" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center p-4 sm:p-5 lg:p-7">
              <h2 className="font-display text-[20px] font-semibold text-[var(--dark-green)] lg:text-[27px]">Je suis la mari&eacute;e</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)] lg:text-[16px]">Cr&eacute;ez et g&eacute;rez votre espace mariage.</p>
              <button type="button" onClick={() => continueAs("bride")} className="mt-4 min-h-11 w-full rounded-full bg-[var(--dark-green)] px-3 whitespace-nowrap text-[10px] font-semibold text-[var(--background)] shadow-md transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--secondary)] lg:text-[14px]">
                Continuer comme mari&eacute;e <span aria-hidden="true">&#8594;</span>
              </button>
            </div>
          </div>
        </section>

        <section className="overflow-hidden rounded-[26px] border border-white/90 bg-[var(--background)] shadow-[0_16px_36px_-18px_rgba(95,56,61,0.32)]">
          <div className="flex min-h-[210px] items-stretch sm:min-h-[245px] lg:min-h-[330px]">
            <div className="w-[40%] min-w-[120px] overflow-hidden bg-[var(--primary)] md:w-[42%]">
              <img src={memberProfileImage} alt="Trois amies de la mari&eacute;e, vues de dos, en robes longues devant des fleurs" className="h-[210px] w-full object-cover sm:h-[245px] lg:h-[330px]" />
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center p-4 sm:p-5 lg:p-7">
              <h2 className="font-display text-[20px] font-semibold text-[var(--dark-green)] lg:text-[27px]">Je suis un membre</h2>
              <p className="mt-2 text-[14px] leading-relaxed text-[var(--text-secondary)] lg:text-[16px]">Rejoignez l&apos;espace d&apos;une mari&eacute;e pour l&apos;accompagner.</p>
              <button type="button" onClick={() => continueAs("member")} className="mt-4 min-h-11 w-full rounded-full border border-[var(--border)] bg-[var(--primary)] px-3 whitespace-nowrap text-[10px] font-semibold text-[var(--dark-green)] shadow-md transition hover:brightness-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--secondary)] lg:text-[14px]">
                Continuer comme membre <span aria-hidden="true">&#8594;</span>
              </button>
            </div>
          </div>
        </section>
      </div>

      <footer className="relative z-10 pb-1 pt-2 text-center lg:pt-4">
        <div className="mx-auto mb-2 flex max-w-md items-center gap-3 text-[var(--secondary)]" aria-hidden="true"><span className="h-px flex-1 bg-[var(--secondary)]" /><span className="text-2xl leading-none">&#9825;</span><span className="h-px flex-1 bg-[var(--secondary)]" /></div>
        <p className="font-display mb-3 text-[16px] italic text-[var(--dark-green)] lg:text-[20px]">Organisons ensemble les plus beaux d&eacute;tails de votre mariage.</p>
        <p className="text-[12.5px] text-[var(--text-secondary)]">D&eacute;j&agrave; un compte ?{" "}<button type="button" onClick={() => navigate("connexion")} className="font-bold text-[var(--dark-green)] hover:underline cursor-pointer">Se connecter</button></p>
      </footer>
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

  const hasMinLen = newPassword.length >= 8;
  const hasUppercase = /[A-Z]/.test(newPassword);
  const hasDigit = /\d/.test(newPassword);
  const allRulesValid = hasMinLen && hasUppercase && hasDigit;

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
            { ok: hasMinLen, label: "Au moins 8 caractères" },
            { ok: hasUppercase, label: "Une lettre majuscule" },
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

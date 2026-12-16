import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Delete,
  Fingerprint,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { BienvenueCrownLogo } from "../../components/BienvenueArtwork";
import { FarhatiBlushSurface } from "../../components/FarhatiBlushUI";
import { Modal } from "../../components/Modal";
import { MonEspaceFloralLockSVG } from "../../components/MonEspaceArtwork";
import { useFarhatiStore } from "../../store/farhatiStore";
import { useMonEspace } from "../../store/monEspaceContext";

const KEYPAD_ROWS: Array<Array<string | "bio" | "back">> = [
  ["1", "2", "3"],
  ["4", "5", "6"],
  ["7", "8", "9"],
  ["bio", "0", "back"],
];

export function MonEspaceLockView({ onExit }: { onExit: () => void }) {
  const { data: farhatiData } = useFarhatiStore();
  const {
    loadingMeta,
    hasPinConfigured,
    meta,
    biometricCapability,
    setupPin,
    unlockWithPin,
    unlockWithBiometrics,
    wipeAllData,
  } = useMonEspace();

  // Setup state (when no PIN exists yet)
  const [setupStep, setSetupStep] = useState<"create" | "confirm">("create");
  const [firstPin, setFirstPin] = useState("");
  const [pinInput, setPinInput] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [forgotModalOpen, setForgotModalOpen] = useState(false);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [lockoutSeconds, setLockoutSeconds] = useState(0);

  // Countdown if temporarily locked out after 5 wrong PINs
  useEffect(() => {
    if (!meta?.lockoutUntil) {
      setLockoutSeconds(0);
      return;
    }
    const updateRemaining = () => {
      const diff = Math.ceil(((meta.lockoutUntil || 0) - Date.now()) / 1000);
      setLockoutSeconds(diff > 0 ? diff : 0);
    };
    updateRemaining();
    const timer = window.setInterval(updateRemaining, 500);
    return () => window.clearInterval(timer);
  }, [meta?.lockoutUntil]);

  // Reset local buffer when switching between setup/unlock
  useEffect(() => {
    setPinInput("");
    setFirstPin("");
    setSetupStep("create");
    setErrorMsg(null);
    setInfoMsg(null);
  }, [hasPinConfigured]);

  const submitPin = async (digits: string) => {
    if (busy || digits.length !== 4) return;
    setBusy(true);
    setErrorMsg(null);
    setInfoMsg(null);

    try {
      if (!hasPinConfigured) {
        if (setupStep === "create") {
          setFirstPin(digits);
          setPinInput("");
          setSetupStep("confirm");
          setBusy(false);
          return;
        }
        if (digits !== firstPin) {
          setErrorMsg("Les deux codes PIN ne correspondent pas. Recommencez.");
          setPinInput("");
          setFirstPin("");
          setSetupStep("create");
          setBusy(false);
          return;
        }
        const brideName =
          farhatiData.profil.brideName || farhatiData.session?.name || "";
        const weddingDate = farhatiData.profil.weddingDate || "";
        const res = await setupPin(digits, brideName, weddingDate);
        if (!res.ok) {
          setErrorMsg(res.error);
          setPinInput("");
        }
        setBusy(false);
        return;
      }

      const res = await unlockWithPin(digits);
      if (!res.ok) {
        setErrorMsg(res.error);
        setPinInput("");
      }
    } finally {
      setBusy(false);
    }
  };

  const handleDigit = (digit: string) => {
    if (busy || lockoutSeconds > 0) return;
    if (pinInput.length >= 4) return;
    setErrorMsg(null);
    setInfoMsg(null);
    const next = pinInput + digit;
    setPinInput(next);
    if (next.length === 4) {
      void submitPin(next);
    }
  };

  const handleBackspace = () => {
    if (busy) return;
    setErrorMsg(null);
    setPinInput((prev) => prev.slice(0, -1));
  };

  const handleBiometricTap = async () => {
    if (busy) return;
    setErrorMsg(null);
    setInfoMsg(null);

    if (!hasPinConfigured) {
      setInfoMsg("Créez d'abord votre code PIN, puis activez l'empreinte dans les paramètres.");
      return;
    }

    if (!biometricCapability.available) {
      setInfoMsg(
        biometricCapability.reason ||
          "L'empreinte digitale n'est pas disponible sur cet appareil. Utilisez votre code PIN."
      );
      return;
    }

    if (!meta?.biometricEnabled) {
      setInfoMsg(
        "Activez l'empreinte digitale dans Paramètres Mon Espace après déverrouillage."
      );
      return;
    }

    setBusy(true);
    try {
      const res = await unlockWithBiometrics();
      if (!res.ok) {
        setErrorMsg(res.error);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleKeyboardInput = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (/^\d$/.test(e.key)) {
      e.preventDefault();
      handleDigit(e.key);
    } else if (e.key === "Backspace") {
      e.preventDefault();
      handleBackspace();
    }
  };

  const handleWipeReset = async () => {
    await wipeAllData();
    setConfirmWipe(false);
    setForgotModalOpen(false);
    setPinInput("");
    setFirstPin("");
    setSetupStep("create");
    setErrorMsg(null);
    setInfoMsg("Mon Espace a été réinitialisé. Choisissez un nouveau code PIN.");
  };

  const biometricReady =
    hasPinConfigured && Boolean(meta?.biometricEnabled) && biometricCapability.available;

  if (loadingMeta) {
    return (
      <div className="min-h-[540px] flex flex-col items-center justify-center text-center gap-3">
        <div className="w-12 h-12 rounded-full bg-[#DCE4D8] flex items-center justify-center text-[var(--farhati-forest)] animate-pulse">
          <Lock className="w-5 h-5" />
        </div>
        <p className="text-sm text-[var(--farhati-ink-muted)]">
          Vérification de votre espace privé...
        </p>
      </div>
    );
  }

  return (
    <FarhatiBlushSurface
      tabIndex={0}
      onKeyDown={handleKeyboardInput}
      className="justify-between px-1 pb-4"
    >
      {/* Top Back Button */}
      <div className="relative z-10 flex items-center justify-between pt-0.5">
        <button
          type="button"
          onClick={onExit}
          aria-label="Retour au menu Plus"
          className="w-9 h-9 rounded-full border border-[var(--farhati-blush-border)] bg-[var(--farhati-cream)]/80 flex items-center justify-center text-[var(--farhati-forest)] hover:bg-[var(--farhati-cream)] hover:border-[var(--farhati-champagne)] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-[18px] h-[18px]" strokeWidth={1.9} />
        </button>
        <span className="text-[11px] font-medium text-[var(--farhati-ink-muted)] inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[var(--farhati-cream)]/70 border border-[var(--farhati-blush-border)]">
          <ShieldCheck className="w-3.5 h-3.5 text-[var(--farhati-sage)]" />
          Chiffrement local privé
        </span>
        <span className="w-9" aria-hidden="true" />
      </div>

      {/* Center Lock Identity & PIN Dots */}
      <div className="relative z-10 flex flex-col items-center text-center mt-1">
        <BienvenueCrownLogo />
        <p className="text-[11.5px] font-medium text-[#6B7468] tracking-wide -mt-0.5">
          Wedding Planner
        </p>

        {hasPinConfigured ? (
          <div className="mt-3 w-16 h-16 rounded-full bg-[#E3EBDF] border border-[#C9D6C3] flex items-center justify-center text-[#334A34] shadow-xs">
            <Lock className="w-7 h-7 stroke-[2]" />
          </div>
        ) : (
          <div className="mt-1">
            <MonEspaceFloralLockSVG className="w-24 h-20 mx-auto" />
          </div>
        )}

        <h1 className="font-display text-[28px] font-semibold text-[#222D23] mt-2 leading-tight">
          {hasPinConfigured
            ? "Mon Espace"
            : setupStep === "create"
              ? "Créer votre code PIN"
              : "Confirmer le code PIN"}
        </h1>

        <p className="text-[13px] text-[#4E5A4E] mt-1 max-w-[260px] leading-snug">
          {hasPinConfigured
            ? "Cet espace est privé. Veuillez vous authentifier pour y accéder."
            : setupStep === "create"
              ? "Choisissez un code PIN à 4 chiffres pour protéger vos journaux, souvenirs et notes."
              : "Saisissez une seconde fois votre code PIN à 4 chiffres."}
        </p>

        {/* 4 PIN Indicator Circles */}
        <div
          className="flex items-center justify-center gap-4 mt-4 mb-2"
          aria-label={`Code saisi : ${pinInput.length} sur 4 chiffres`}
        >
          {[0, 1, 2, 3].map((idx) => {
            const filled = idx < pinInput.length;
            return (
              <span
                key={idx}
                className={`w-4 h-4 rounded-full border-2 transition-all duration-150 ${
                  filled
                    ? "bg-[#334A34] border-[#334A34] scale-110"
                    : "bg-transparent border-[#5E6D5D]"
                }`}
              />
            );
          })}
        </div>

        {/* Error / Info Feedback */}
        <div className="min-h-[28px] flex items-center justify-center px-2">
          {lockoutSeconds > 0 ? (
            <p className="text-xs font-medium text-[#9B3B46] bg-[#FDF1F2] border border-[#E7B6BC] rounded-full px-3 py-1">
              Patientez {lockoutSeconds} s avant un nouvel essai
            </p>
          ) : errorMsg ? (
            <p
              role="alert"
              className="text-xs font-medium text-[#9B3B46] bg-[#FDF1F2] border border-[#E7B6BC] rounded-2xl px-3 py-1"
            >
              {errorMsg}
            </p>
          ) : infoMsg ? (
            <p className="text-xs font-medium text-[#334A34] bg-[#EEF3EC] border border-[#CCD9C8] rounded-2xl px-3 py-1">
              {infoMsg}
            </p>
          ) : null}
        </div>
      </div>

      {/* Numeric Keypad */}
      <div className="relative z-10 w-full max-w-[270px] mx-auto mt-1">
        <div className="grid grid-cols-3 gap-x-5 gap-y-2.5 justify-items-center">
          {KEYPAD_ROWS.flat().map((cell) => {
            if (cell === "bio") {
              return (
                <button
                  key="bio"
                  type="button"
                  onClick={handleBiometricTap}
                  aria-label="Authentification par empreinte digitale"
                  style={{ touchAction: "manipulation" }}
                  className={`w-[58px] h-[58px] rounded-full border flex items-center justify-center transition-all cursor-pointer active:scale-95 ${
                    biometricReady
                      ? "bg-[#E2ECDE] border-[#9DB398] text-[#2F482F] shadow-sm"
                      : "bg-[var(--farhati-blush-card)] border-[var(--farhati-blush-border)] text-[var(--farhati-ink-muted)]"
                  }`}
                >
                  <Fingerprint className="w-6 h-6" />
                </button>
              );
            }

            if (cell === "back") {
              return (
                <button
                  key="back"
                  type="button"
                  onClick={handleBackspace}
                  aria-label="Effacer le dernier chiffre"
                  style={{ touchAction: "manipulation" }}
                  className="w-[58px] h-[58px] rounded-full bg-[var(--farhati-blush-card)] border border-[var(--farhati-blush-border)] text-[var(--farhati-ink)] flex items-center justify-center shadow-[0_8px_18px_-10px_rgba(130,82,88,0.25)] hover:bg-[#FFFDFD] hover:border-[var(--farhati-champagne)] active:scale-95 transition-all cursor-pointer"
                >
                  <Delete className="w-5 h-5" />
                </button>
              );
            }

            return (
              <button
                key={cell}
                type="button"
                disabled={busy || lockoutSeconds > 0}
                onClick={() => handleDigit(cell)}
                style={{ touchAction: "manipulation" }}
                className="w-[58px] h-[58px] rounded-full bg-[var(--farhati-blush-card)] border border-[var(--farhati-blush-border)] text-[22px] font-medium text-[var(--farhati-ink)] tabular-nums flex items-center justify-center shadow-[0_8px_18px_-10px_rgba(130,82,88,0.25)] hover:bg-[#FFFDFD] hover:border-[var(--farhati-champagne)] active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
              >
                {cell}
              </button>
            );
          })}
        </div>

        <div className="mt-3 text-center">
          {hasPinConfigured ? (
            <button
              type="button"
              onClick={() => {
                setConfirmWipe(false);
                setForgotModalOpen(true);
              }}
              className="text-xs font-medium text-[#334A34] underline underline-offset-2 hover:text-[#233524] cursor-pointer py-1.5 px-3"
            >
              Code oublié ?
            </button>
          ) : (
            <p className="text-[11px] text-[#6B7468]">
              Votre code PIN n&apos;est jamais enregistré en texte brut.
            </p>
          )}
        </div>
      </div>

      {/* Forgot PIN Modal */}
      <Modal
        open={forgotModalOpen}
        onClose={() => setForgotModalOpen(false)}
        title="Code PIN oublié"
      >
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#FAF4EC] border border-[#E8D8C6] p-4 flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-[#A56D34] shrink-0 mt-0.5" />
            <p className="text-xs sm:text-sm text-[#4F594E] leading-relaxed">
              Par mesure de confidentialité, votre code PIN n&apos;est jamais stocké en clair et toutes les données de Mon Espace sont chiffrées localement. Il est donc impossible de récupérer l&apos;ancien code.
            </p>
          </div>

          {!confirmWipe ? (
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmWipe(true)}
                className="min-h-[44px] w-full rounded-full border border-[#C86A72] text-[#9B3B46] hover:bg-[#FDF1F2] text-sm font-medium cursor-pointer"
              >
                Réinitialiser Mon Espace et créer un nouveau PIN
              </button>
              <button
                type="button"
                onClick={() => setForgotModalOpen(false)}
                className="min-h-[44px] w-full rounded-full bg-[#334A34] text-white text-sm font-medium cursor-pointer"
              >
                Retour à la saisie du code
              </button>
            </div>
          ) : (
            <div className="space-y-3 rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] p-4">
              <p className="text-xs font-semibold text-[#9B3B46]">
                Attention : cette action supprimera définitivement votre journal, vos inspirations, vos notes privées et vos souvenirs actuels.
              </p>
              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmWipe(false)}
                  className="min-h-[40px] px-4 rounded-full border border-[#DFD4C3] bg-white text-xs font-medium text-[#5A6559] cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={() => void handleWipeReset()}
                  className="min-h-[40px] px-4 rounded-full bg-[#9B3B46] text-white text-xs font-semibold cursor-pointer"
                >
                  Confirmer la réinitialisation
                </button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </FarhatiBlushSurface>
  );
}

import React, { useEffect, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  KeyRound,
  Link2,
  Lock,
} from "lucide-react";
import { BienvenueCrownLogo } from "../../components/BienvenueArtwork";
import {
  CollabAvatar,
  CollabInviteEnvelopeSVG,
} from "../../components/CollaborationArtwork";
import { FloralCorner } from "../../components/FarhatiArtwork";
import type { RouteId } from "../../routes";
import {
  extractTokenFromInput,
  useCollaboration,
} from "../../store/collaborationContext";
import { MEMBER_HERO_BRIDE_IMG } from "./memberHelpers";

type JoinStep = "choose" | "enter-code" | "confirmed";

function MemberJoinShell({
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

export function MemberJoinFlowScreen({
  navigate,
}: {
  navigate: (to: RouteId) => void;
  goBack?: () => void;
}) {
  const {
    user,
    spaces,
    snapshot,
    invitePreview,
    pendingInviteToken,
    inspectInviteToken,
    acceptPendingInvite,
    clearPendingInvite,
    setSelectedProfileType,
    loading,
    error,
    clearError,
  } = useCollaboration();

  const [step, setStep] = useState<JoinStep>(() =>
    pendingInviteToken || invitePreview ? "enter-code" : "choose"
  );
  const [entryMode, setEntryMode] = useState<"code" | "link">("code");
  const [codeInput, setCodeInput] = useState(pendingInviteToken || "");
  const [joinedOwnerName, setJoinedOwnerName] = useState<string>("");
  const [joinedSpaceTitle, setJoinedSpaceTitle] = useState<string>("");

  useEffect(() => {
    if (pendingInviteToken && !codeInput) {
      setCodeInput(pendingInviteToken);
      setStep("enter-code");
    }
  }, [pendingInviteToken, codeInput]);

  const handleInspect = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    const cleaned = extractTokenFromInput(codeInput);
    if (!cleaned) return;
    await inspectInviteToken(cleaned);
  };

  const handleConfirmJoin = async () => {
    clearError();
    const targetToken =
      invitePreview?.token || extractTokenFromInput(codeInput);
    if (!targetToken) return;

    const previewOwner = invitePreview?.ownerName || "";
    const previewTitle = invitePreview?.spaceTitle || "";

    const ok = await acceptPendingInvite(targetToken);
    if (ok) {
      setJoinedOwnerName(previewOwner || snapshot?.space.ownerName || "la mariée");
      setJoinedSpaceTitle(previewTitle || snapshot?.space.title || "Espace partagé");
      setStep("confirmed");
    }
  };

  /* =======================================================================
     ÉCRAN 3 – Confirmation (Bienvenue dans l'espace de la mariée)
     ======================================================================= */
  if (step === "confirmed") {
    const brideName = joinedOwnerName || snapshot?.space.ownerName || "la mariée";
    const spaceName = joinedSpaceTitle || snapshot?.space.title || `Espace de ${brideName}`;

    return (
      <MemberJoinShell label="Bienvenue dans l'espace">
        <div />

        <div className="my-auto text-center space-y-5 px-1">
          <div className="mx-auto w-24 h-24 rounded-full bg-[#EEF3EC] border-4 border-[#DCE6D8] flex items-center justify-center shadow-sm">
            <div className="w-16 h-16 rounded-full bg-[#334A34] text-white flex items-center justify-center">
              <Check className="w-9 h-9 stroke-[2.6]" />
            </div>
          </div>

          <div className="space-y-1.5">
            <h1 className="font-display text-[30px] font-bold text-[#222D23] leading-tight">
              Bienvenue !
            </h1>
            <p className="text-[13.5px] text-[#354235] leading-relaxed max-w-[260px] mx-auto">
              Vous faites maintenant partie de l&apos;espace de collaboration.
            </p>
          </div>

          <div className="rounded-[24px] bg-[#FFFDF9]/95 border border-[#EADAD3] p-4 flex items-center gap-3.5 text-start shadow-xs">
            <CollabAvatar variant="bride" isOwner size="lg" />
            <div className="min-w-0 flex-1">
              <div className="font-display text-[20px] font-bold text-[#222D23] truncate">
                {spaceName}
              </div>
              <div className="text-[12px] text-[#5A6559] truncate">
                Espace de {brideName}
              </div>
              <div className="mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EEF3EC] border border-[#CAD7C5] text-[11px] font-semibold text-[#334A34]">
                <span>Votre rôle : Membre</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate("accueil")}
            className="farhati-btn-primary w-full h-[50px] text-[15px] font-medium inline-flex items-center justify-center cursor-pointer"
          >
            Accéder à l&apos;espace
          </button>
        </div>

        <div />
      </MemberJoinShell>
    );
  }

  /* =======================================================================
     ÉCRAN 2 – Entrer le code ou ouvrir un lien d'invitation
     ======================================================================= */
  if (step === "enter-code") {
    return (
      <MemberJoinShell label="Entrer le code d'invitation">
        <header className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => {
              clearError();
              setStep("choose");
            }}
            aria-label="Retour"
            className="w-11 h-11 -ms-2 rounded-full flex items-center justify-center text-[#222D23] hover:bg-[#FFF9F8]/70 cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <span className="px-3 py-1 rounded-full bg-[#EEF3EC] text-[#334A34] text-[11px] font-semibold">
            Membre
          </span>
        </header>

        <div className="text-center space-y-1.5 mt-1">
          <CollabInviteEnvelopeSVG />
          <h1 className="font-display text-[26px] font-bold text-[#222D23] leading-tight">
            {entryMode === "link"
              ? "Ouvrir un lien d'invitation"
              : "Entrez le code d'invitation"}
          </h1>
          <p className="text-[12.5px] text-[#4E5A4E] max-w-[265px] mx-auto leading-snug">
            {entryMode === "link"
              ? "Collez le lien d'invitation partagé par la mariée."
              : "Ce code vous permettra de rejoindre l'espace de collaboration."}
          </p>
        </div>

        <div className="my-auto py-3 space-y-3.5">
          <form onSubmit={handleInspect} className="space-y-3">
            <label className="relative flex items-center h-[52px] w-full rounded-[18px] bg-[#FFF9F8]/95 border border-[var(--farhati-blush-border)] px-3 shadow-[0_6px_16px_-8px_rgba(130,82,88,0.14)] focus-within:border-[var(--farhati-champagne)]">
              <span className="w-8 h-8 rounded-full bg-[#FCEEEF] flex items-center justify-center text-[#2B352C] shrink-0">
                {entryMode === "link" ? (
                  <Link2 className="w-4 h-4" />
                ) : (
                  <KeyRound className="w-4 h-4" />
                )}
              </span>
              <input
                type="text"
                value={codeInput}
                onChange={(e) => {
                  setCodeInput(e.target.value);
                  clearError();
                }}
                placeholder={
                  entryMode === "link"
                    ? "Ex : https://farhati.../?invite=inv_..."
                    : "Ex : FAR-XXXXXX"
                }
                className="w-full bg-transparent px-3 text-[13.5px] text-[#2B352C] placeholder:text-[#766D6E] focus:outline-none"
              />
            </label>

            {!invitePreview && (
              <button
                type="submit"
                disabled={loading || !codeInput.trim()}
                className="farhati-btn-primary w-full h-[50px] text-[15px] font-medium inline-flex items-center justify-center cursor-pointer disabled:opacity-60"
              >
                {loading ? "Vérification..." : "Rejoindre"}
              </button>
            )}
          </form>

          {invitePreview && (
            <div className="rounded-[22px] bg-[#FFFDF9]/96 border border-[#E5D3D5] p-4 space-y-3 shadow-xs">
              <div className="flex items-center gap-3">
                <CollabAvatar variant="bride" isOwner size="md" />
                <div className="min-w-0 flex-1">
                  <div className="font-display text-[19px] font-bold text-[#222D23] truncate">
                    {invitePreview.spaceTitle}
                  </div>
                  <p className="text-[11.5px] text-[#5A6559] truncate">
                    Par {invitePreview.ownerName} · {invitePreview.relation}
                  </p>
                </div>
              </div>

              {invitePreview.status !== "pending" ? (
                <div className="rounded-xl bg-[#FDF1F2] border border-[#E7B6BC] px-3 py-2 text-xs font-medium text-[#9B3B46]">
                  Cette invitation n&apos;est plus active ({invitePreview.status}).
                </div>
              ) : user ? (
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void handleConfirmJoin()}
                  className="farhati-btn-primary w-full h-[48px] text-[14.5px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{loading ? "Connexion..." : "Rejoindre"}</span>
                </button>
              ) : (
                <div className="space-y-2 pt-1">
                  <p className="text-[11.5px] text-[#4E5A4E] text-center">
                    Connectez-vous ou créez votre compte Membre pour finaliser votre accès :
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProfileType("member");
                        navigate("connexion");
                      }}
                      className="min-h-[44px] rounded-full bg-[#334A34] text-white text-xs font-semibold cursor-pointer"
                    >
                      Se connecter
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedProfileType("member");
                        navigate("inscription");
                      }}
                      className="min-h-[44px] rounded-full bg-[#FFFDF9] border border-[#334A34] text-[#334A34] text-xs font-semibold cursor-pointer"
                    >
                      Créer un compte
                    </button>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  clearPendingInvite();
                  setCodeInput("");
                }}
                className="w-full text-[12px] font-medium text-[#6A7468] hover:text-[#222D23] cursor-pointer"
              >
                Changer de code ou de lien
              </button>
            </div>
          )}

          <div className="flex items-center gap-3 py-0.5">
            <span className="flex-1 h-px bg-[#DFC8CA]" />
            <span className="text-[12px] font-semibold text-[#5A6559]">Ou</span>
            <span className="flex-1 h-px bg-[#DFC8CA]" />
          </div>

          <button
            type="button"
            onClick={() =>
              setEntryMode((prev) => (prev === "link" ? "code" : "link"))
            }
            className="w-full h-[46px] rounded-full bg-[#FFFDF9]/95 border border-[var(--farhati-blush-border)] text-[13px] font-semibold text-[#2B352C] inline-flex items-center justify-center gap-2 hover:border-[#334A34] transition-colors cursor-pointer"
          >
            <Link2 className="w-4 h-4 text-[#334A34]" />
            <span>
              {entryMode === "link"
                ? "Entrer un code d'invitation"
                : "Ouvrir un lien d'invitation"}
            </span>
          </button>

          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-center text-[12px] font-medium text-[#9B3B46]"
            >
              {error}
            </div>
          )}
        </div>

        <footer className="text-center pb-1">
          {spaces.length > 0 && user ? (
            <button
              type="button"
              onClick={() => navigate("accueil")}
              className="text-[12.5px] font-medium text-[#334A34] hover:underline cursor-pointer"
            >
              Retour à mon espace
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate("connexion")}
              className="text-[12.5px] font-medium text-[#4D584C] hover:text-[#334A34] hover:underline cursor-pointer"
            >
              Vous avez déjà un compte ? Se connecter
            </button>
          )}
        </footer>
      </MemberJoinShell>
    );
  }

  /* =======================================================================
     ÉCRAN 1 – Rejoindre un espace (Accueil Membre / Invitation)
     ======================================================================= */
  return (
    <MemberJoinShell label="Rejoindre un espace FARHATI">
      <header className="flex items-center justify-between pt-1">
        <button
          type="button"
          onClick={() =>
            navigate(spaces.length > 0 && user ? "accueil" : "connexion")
          }
          aria-label="Retour"
          className="w-11 h-11 -ms-2 rounded-full flex items-center justify-center text-[#222D23] hover:bg-[#FFF9F8]/70 cursor-pointer"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <span className="px-3 py-1 rounded-full bg-[#EEF3EC] text-[#334A34] text-[11px] font-semibold">
          Espace Membre
        </span>
      </header>

      <div className="flex flex-col items-center text-center pt-1">
        <BienvenueCrownLogo />
        <p className="mt-1.5 font-display italic text-[15px] text-[#4E5A4E]">
          Ensemble, préparons le plus beau jour ♡
        </p>

        {/* Modest bridal floral portrait in soft champagne arch */}
        <div className="mt-3 w-[156px] h-[168px] rounded-t-full rounded-b-[28px] overflow-hidden border-2 border-[#E4C9A5] shadow-[0_12px_28px_-14px_rgba(130,82,88,0.28)] bg-[#FFFDF9]">
          <img
            src={MEMBER_HERO_BRIDE_IMG}
            alt="Illustration de mariage modeste et fleurie"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top select-none pointer-events-none"
          />
        </div>
      </div>

      <div className="rounded-[24px] bg-[#FFFDF9]/94 border border-[var(--farhati-blush-border)] p-4 space-y-2.5 shadow-[0_12px_28px_-16px_rgba(130,82,88,0.22)] my-2">
        <h1 className="font-display text-[22px] font-bold text-[#222D23] text-center leading-snug">
          Rejoindre un espace de collaboration
        </h1>

        <button
          type="button"
          onClick={() => {
            setEntryMode("link");
            setStep("enter-code");
          }}
          className="w-full min-h-[54px] rounded-[18px] bg-[#FFF8F6] hover:bg-[#FAF1EE] border border-[#E7D8D0] px-3.5 py-2.5 flex items-center justify-between gap-3 text-start transition-colors cursor-pointer"
        >
          <span className="w-10 h-10 rounded-full bg-[#EEF3EC] text-[#334A34] flex items-center justify-center shrink-0">
            <Link2 className="w-5 h-5" />
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-[13.5px] font-bold text-[#222D23]">
              Rejoindre avec un lien d&apos;invitation
            </div>
            <div className="text-[11px] text-[#6A7468]">
              Ouvrir le lien reçu par votre proche
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#7A9175] shrink-0" />
        </button>

        <button
          type="button"
          onClick={() => {
            setEntryMode("code");
            setStep("enter-code");
          }}
          className="w-full min-h-[54px] rounded-[18px] bg-[#FFF8F6] hover:bg-[#FAF1EE] border border-[#E7D8D0] px-3.5 py-2.5 flex items-center justify-between gap-3 text-start transition-colors cursor-pointer"
        >
          <span className="w-10 h-10 rounded-full bg-[#EEF3EC] text-[#334A34] flex items-center justify-center shrink-0">
            <Lock className="w-5 h-5" />
          </span>
          <div className="flex-1 min-w-0">
            <div className="text-[13.5px] font-bold text-[#222D23]">
              Rejoindre avec un code
            </div>
            <div className="text-[11px] text-[#6A7468]">
              Entrer le code fourni par la mariée
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#7A9175] shrink-0" />
        </button>
      </div>

      <footer className="text-center pb-1">
        {user ? (
          <button
            type="button"
            onClick={() => navigate(spaces.length > 0 ? "accueil" : "connexion")}
            className="text-[12.5px] font-semibold text-[#334A34] hover:underline cursor-pointer"
          >
            {spaces.length > 0 ? "Accéder à mon espace" : "Changer de compte"}
          </button>
        ) : (
          <p className="text-[12px] text-[#4D584C]">
            Vous avez déjà un compte ?{" "}
            <button
              type="button"
              onClick={() => navigate("connexion")}
              className="font-bold text-[#2B352C] hover:text-[var(--farhati-forest)] hover:underline cursor-pointer"
            >
              Se connecter
            </button>
          </p>
        )}
      </footer>
    </MemberJoinShell>
  );
}

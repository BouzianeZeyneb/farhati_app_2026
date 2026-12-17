import React, { useState } from "react";
import {
  ArrowLeft,
  Check,
  Crown,
  Link2,
  LogIn,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { CollabHeaderIllustration } from "../../components/CollaborationArtwork";
import {
  CollabSyncAlertBanner,
  CollabSyncPill,
} from "../../components/CollabSyncStatus";
import {
  FarhatiBlushHeader,
  FarhatiBlushSurface,
} from "../../components/FarhatiBlushUI";
import { useNavigation } from "../../navigationContext";
import { useCollaboration } from "../../store/collaborationContext";

const ROLE_LABELS: Record<"admin" | "member" | "viewer", string> = {
  admin: "Administratrice (assistante)",
  member: "Membre (accès standard)",
  viewer: "Invitée (lecture seule)",
};

export function CollabAuthAndInviteView({
  onBack,
}: {
  onBack: () => void;
}) {
  const { navigate } = useNavigation();
  const {
    user,
    spaces,
    invitePreview,
    loading,
    error,
    syncStatus,
    syncError,
    isOfflineMode,
    clearError,
    setSelectedProfileType,
    initBrideSpace,
    inspectInviteToken,
    clearPendingInvite,
    acceptPendingInvite,
    declinePendingInvite,
    selectSpace,
    retrySync,
  } = useCollaboration();

  const [inviteInput, setInviteInput] = useState("");

  const handleCheckInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    if (!inviteInput.trim()) return;
    await inspectInviteToken(inviteInput);
  };

  const isBride = user?.profileType !== "MEMBRE";

  return (
    <FarhatiBlushSurface className="pb-4">
      <div className="relative z-10 space-y-4">
        <FarhatiBlushHeader
          title="Collaboration"
          onBack={onBack}
          backAriaLabel="Retour au menu Plus"
        />

        <CollabHeaderIllustration />

        <CollabSyncAlertBanner
          syncStatus={syncStatus}
          syncError={syncError}
          isOfflineMode={isOfflineMode}
          onRetry={() => void retrySync()}
        />

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-4 py-2.5 text-xs font-medium text-[#9B3B46] flex items-center justify-between gap-2"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={clearError}
              aria-label="Fermer"
              className="p-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Invitation Preview Card — shown when a member (or visitor) checks/opens an invite */}
        {invitePreview && (!user || !isBride) && (
          <div className="farhati-blush-card p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-[#8C5B63]">
                  Invitation à collaborer
                </div>
                <h2 className="font-display text-[20px] font-semibold text-[#222D23] mt-0.5">
                  Espace de {invitePreview.ownerName} ♡
                </h2>
                <p className="text-xs text-[#5A6559] mt-0.5">
                  Rôle proposé : {ROLE_LABELS[invitePreview.presetRole]} ·{" "}
                  {invitePreview.relation}
                </p>
              </div>
              <button
                type="button"
                onClick={clearPendingInvite}
                aria-label="Fermer l'invitation"
                className="w-7 h-7 rounded-full bg-white/80 flex items-center justify-center text-[#5A6559] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            {invitePreview.status !== "pending" ? (
              <div className="rounded-xl bg-white/80 px-3 py-2 text-xs font-medium text-[#8C5B63]">
                Statut de cette invitation :{" "}
                {invitePreview.status === "accepted"
                  ? "Déjà utilisée"
                  : invitePreview.status === "expired"
                    ? "Expirée"
                    : invitePreview.status === "cancelled"
                      ? "Annulée"
                      : "Refusée"}
              </div>
            ) : user ? (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void acceptPendingInvite()}
                  className="flex-1 min-h-[42px] rounded-full bg-[#334A34] hover:bg-[#273B28] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Accepter et rejoindre</span>
                </button>
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void declinePendingInvite()}
                  className="min-h-[42px] px-4 rounded-full bg-white border border-[#DFC6CA] text-[#8C5B63] text-xs font-semibold cursor-pointer"
                >
                  Refuser
                </button>
              </div>
            ) : (
              <p className="text-xs font-medium text-[#334A34] bg-white/75 rounded-xl px-3 py-2">
                Connectez-vous ou créez un compte Membre pour accepter cette invitation.
              </p>
            )}
          </div>
        )}

        {/* Authenticated User View — strictly separated by role (MARIÉE vs MEMBRE) */}
        {user ? (
          <div className="space-y-4">
            <div className="farhati-blush-card p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-xs text-[#6A7468]">Connectée en tant que</div>
                  <div className="text-base font-bold text-[#222D23] truncate">
                    {user.name}
                  </div>
                  <div className="text-[11px] font-semibold text-[#8C5B63] mt-0.5">
                    {isBride ? "Mariée · Propriétaire" : "Membre · Participante"}
                  </div>
                </div>
                <CollabSyncPill
                  syncStatus={syncStatus}
                  isOfflineMode={isOfflineMode}
                />
              </div>

              {spaces.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-[#F0E6DC]">
                  <div className="text-xs font-semibold text-[#5A6559]">
                    {isBride
                      ? "Votre espace Collaboration"
                      : "Espaces partagés auxquels vous participez"}
                  </div>
                  {spaces.map((sp) => (
                    <button
                      key={sp.id}
                      type="button"
                      onClick={() => void selectSpace(sp.id)}
                      className="w-full rounded-2xl bg-[#FAF6EF] hover:bg-[#F3ECE0] border border-[#E5D7C6] px-4 py-3 flex items-center justify-between text-start cursor-pointer"
                    >
                      <div>
                        <div className="text-sm font-semibold text-[#222D23]">
                          {sp.title}
                        </div>
                        <div className="text-xs text-[#6A7468]">
                          {sp.isOwner
                            ? "Propriétaire (Mariée)"
                            : `Participante · Espace de ${sp.ownerName}`}
                        </div>
                      </div>
                      {sp.isOwner ? (
                        <Crown className="w-4 h-4 text-[#C9A35A]" />
                      ) : (
                        <UserCheck className="w-4 h-4 text-[#334A34]" />
                      )}
                    </button>
                  ))}
                </div>
              )}

              {/* MARIÉE WITHOUT OWNED SPACE: Show ONLY Bride Space Creation */}
              {isBride && !spaces.some((s) => s.isOwner) && (
                <div className="space-y-3 pt-2 border-t border-[#F0E6DC]">
                  <div className="space-y-1">
                    <h2 className="font-display text-[20px] font-semibold text-[#222D23]">
                      Mon espace Collaboration
                    </h2>
                    <p className="text-xs text-[#5A6559] leading-relaxed">
                      Créez votre espace privé pour inviter vos proches, partager votre trousseau, planning et tâches, et contrôler chaque permission.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => void initBrideSpace()}
                    className="w-full min-h-[46px] rounded-full bg-[#334A34] hover:bg-[#283C29] text-white text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Créer mon espace Collaboration</span>
                  </button>
                </div>
              )}
            </div>

            {/* MEMBRE ONLY: Join an existing space via code or invitation link */}
            {!isBride && (
              <form
                onSubmit={handleCheckInvite}
                className="farhati-blush-card p-4 space-y-3"
              >
                <div className="flex items-center gap-2.5">
                  <span className="w-9 h-9 rounded-xl bg-[#EEF3EC] text-[#334A34] flex items-center justify-center shrink-0">
                    <Users className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-[#222D23]">
                      Rejoindre un espace de collaboration
                    </h2>
                    <p className="text-[11.5px] text-[#6A7468]">
                      Saisissez ou collez le code (FAR-XXXXXX) ou le lien reçu de la mariée.
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inviteInput}
                    onChange={(e) => {
                      setInviteInput(e.target.value);
                      clearError();
                    }}
                    placeholder="Code (ex. FAR-XXXXXX) ou lien inv_..."
                    className="flex-1 min-h-[42px] px-3.5 rounded-full bg-[#FAF6EF] border border-[#DFD4C3] text-xs text-[#2B352C] focus:outline-none focus:border-[#334A34]"
                  />
                  <button
                    type="submit"
                    disabled={loading || !inviteInput.trim()}
                    className="min-h-[42px] px-4 rounded-full bg-[#334A34] hover:bg-[#273B28] text-white text-xs font-semibold cursor-pointer whitespace-nowrap disabled:opacity-60"
                  >
                    {loading ? "..." : "Vérifier"}
                  </button>
                </div>
              </form>
            )}
          </div>
        ) : (
          /* Unauthenticated View: Direct link to Connexion or Signup Role Selection (NO duplicate form/role chooser) */
          <div className="space-y-4">
            <div className="farhati-blush-card p-5 text-center space-y-3">
              <div className="flex justify-center">
                <CollabSyncPill
                  syncStatus={syncStatus}
                  isOfflineMode={isOfflineMode}
                />
              </div>
              <h2 className="font-display text-[23px] font-semibold text-[var(--farhati-ink)] leading-tight">
                Préparez votre mariage ensemble ♡
              </h2>
              <p className="text-xs text-[var(--farhati-ink-muted)] leading-relaxed">
                Connectez-vous à votre compte FARHATI ou créez un compte pour synchroniser vos préparatifs avec vos proches.
              </p>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => navigate("connexion")}
                  className="farhati-btn-primary w-full min-h-[46px] text-sm font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Se connecter</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedProfileType(null);
                    navigate("commencer");
                  }}
                  className="farhati-btn-secondary w-full min-h-[44px] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 text-[var(--farhati-forest)]" />
                  <span>Créer un compte</span>
                </button>
              </div>
            </div>

            {!invitePreview && (
              <form
                onSubmit={handleCheckInvite}
                className="farhati-blush-card p-3.5 space-y-2"
              >
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#334A34]">
                  <Link2 className="w-3.5 h-3.5" />
                  <span>Vous avez reçu un lien ou code d&apos;invitation ?</span>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={inviteInput}
                    onChange={(e) => setInviteInput(e.target.value)}
                    placeholder="Code FAR-XXXXXX ou lien inv_..."
                    className="flex-1 min-h-[40px] px-3 rounded-full bg-[#FAF6EF] border border-[#DFD4C3] text-xs text-[#2B352C]"
                  />
                  <button
                    type="submit"
                    disabled={loading || !inviteInput.trim()}
                    className="min-h-[40px] px-3.5 rounded-full bg-[#EEF3EC] text-[#334A34] text-xs font-semibold cursor-pointer"
                  >
                    Vérifier
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </FarhatiBlushSurface>
  );
}

import React, { useEffect, useMemo, useState } from "react";
import {
  Ban,
  ChevronRight,
  ClipboardList,
  Copy,
  Info,
  Lightbulb,
  Link2,
  Lock,
  Mail,
  MessageCircle,
  MessageSquare,
  PencilLine,
  Plus,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Trash2,
  UserCheck,
  UserPlus,
  CalendarDays,
  Check,
  X,
} from "lucide-react";
import { Modal } from "../../components/Modal";
import {
  FarhatiBlushHeader,
  FarhatiBlushIconButton,
  FarhatiBlushSurface,
} from "../../components/FarhatiBlushUI";
import {
  CollabAvatar,
  CollabInviteEnvelopeSVG,
} from "../../components/CollaborationArtwork";
import { useCollaboration } from "../../store/collaborationContext";
import {
  getPresetPermissions,
  type CollabMember,
  type CollabPermissions,
  type InvitationStatus,
  type InvitePresetRole,
  type PermissionKey,
} from "../../types/collaboration";

const ROLE_DISPLAY: Record<"owner" | InvitePresetRole, string> = {
  owner: "Propriétaire",
  admin: "Administratrice",
  member: "Membre",
  viewer: "Invitée",
};

function summarizeAccess(member: CollabMember): {
  label: string;
  tone: "green" | "sand" | "rose";
} {
  if (member.status === "suspended") {
    return { label: "Suspendu", tone: "rose" };
  }
  const p = member.permissions;
  const count = Object.values(p).filter(Boolean).length;
  if (count >= 18) return { label: "Accès complet", tone: "green" };
  if (count >= 9) return { label: "Accès standard", tone: "sand" };
  return { label: "Lecture seule", tone: "sand" };
}

function formatDateFr(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(parsed);
}

/* =========================================================================
   Screen B: Membres (Owner-managed list & member detail modal)
   ========================================================================= */
export function CollabMembersView({
  onBack,
  onOpenInvite,
  onOpenPermissions,
}: {
  onBack: () => void;
  onOpenInvite: () => void;
  onOpenPermissions: (memberId?: string) => void;
}) {
  const { snapshot, setMemberStatus, removeMember, error, clearError } =
    useCollaboration();
  const [selectedMember, setSelectedMember] = useState<CollabMember | null>(
    null
  );

  if (!snapshot || !snapshot.space.isOwner) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-[#9B3B46] font-medium">
          Accès réservé à la mariée (Propriétaire).
        </p>
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-full bg-[#334A34] text-white text-xs font-semibold cursor-pointer"
        >
          Retour
        </button>
      </div>
    );
  }

  const orderedMembers = [...snapshot.members].sort((a, b) => {
    if (a.role === "owner") return -1;
    if (b.role === "owner") return 1;
    return a.name.localeCompare(b.name);
  });

  const liveSelected = selectedMember
    ? orderedMembers.find((m) => m.id === selectedMember.id) || null
    : null;

  return (
    <FarhatiBlushSurface className="flex flex-col justify-between">
      <div className="space-y-4">
        <FarhatiBlushHeader
          title="Membres"
          onBack={onBack}
          rightSlot={
            <FarhatiBlushIconButton
              onClick={onOpenInvite}
              ariaLabel="Inviter un membre"
            >
              <UserPlus className="w-4 h-4" />
            </FarhatiBlushIconButton>
          }
        />

        <p className="text-center text-[13px] text-[var(--farhati-ink-muted)] max-w-[260px] mx-auto leading-snug">
          Les personnes qui vous accompagnent dans vos préparatifs.
        </p>

        {error && (
          <div className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-xs text-[#9B3B46] flex items-center justify-between">
            <span>{error}</span>
            <button type="button" onClick={clearError} className="cursor-pointer">
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="space-y-2.5">
          {orderedMembers.map((member) => {
            const isOwnerRow = member.role === "owner";
            const summary = summarizeAccess(member);
            return (
              <button
                key={member.id}
                type="button"
                onClick={() => setSelectedMember(member)}
                className="w-full farhati-blush-card px-3.5 py-3 flex items-center justify-between gap-3 text-start transition-transform active:scale-[0.99] cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <CollabAvatar
                    variant={member.avatarVariant}
                    isOwner={isOwnerRow}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[15px] font-semibold text-[var(--farhati-ink)] truncate">
                      {isOwnerRow ? "Vous (Propriétaire)" : member.name}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[12px] text-[var(--farhati-ink-muted)]">
                      <span>
                        {isOwnerRow
                          ? member.relation || "mariée"
                          : `${ROLE_DISPLAY[member.role]} · ${member.relation}`}
                      </span>
                      {!isOwnerRow && (
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10.5px] font-semibold ${
                            summary.tone === "green"
                              ? "bg-[var(--farhati-sage-soft)] text-[var(--farhati-forest)]"
                              : summary.tone === "rose"
                                ? "bg-[#FBE4E6] text-[#9B3B46]"
                                : "bg-[#FAF0E4] text-[#6B5A42]"
                          }`}
                        >
                          {summary.label}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[var(--farhati-sage)] shrink-0" />
              </button>
            );
          })}
        </div>
      </div>

      <div className="pt-5">
        <button
          type="button"
          onClick={() => onOpenPermissions()}
          className="w-full farhati-btn-primary min-h-[48px] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Gérer les permissions</span>
        </button>
      </div>

      {/* Member Detail Modal (Owner Actions Only) */}
      <Modal
        open={Boolean(liveSelected)}
        onClose={() => setSelectedMember(null)}
        title={
          liveSelected?.role === "owner"
            ? "Propriétaire de l'espace"
            : liveSelected?.name || "Détail du membre"
        }
      >
        {liveSelected && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-3 rounded-2xl bg-[#FAF6EF] border border-[#E6DDD0]">
              <CollabAvatar
                variant={liveSelected.avatarVariant}
                isOwner={liveSelected.role === "owner"}
                size="lg"
              />
              <div className="min-w-0">
                <div className="text-base font-bold text-[#222D23]">
                  {liveSelected.name}
                </div>
                <div className="text-xs text-[#6A7468]">
                  {liveSelected.relation} · {ROLE_DISPLAY[liveSelected.role]}
                </div>
                {liveSelected.emailOrPhone && (
                  <div className="text-[11px] text-[#5A6559] truncate mt-0.5">
                    {liveSelected.emailOrPhone}
                  </div>
                )}
                <div className="text-[11px] text-[#7A9175] mt-0.5">
                  Membre depuis le {formatDateFr(liveSelected.joinedAt)}
                </div>
              </div>
            </div>

            {liveSelected.role === "owner" ? (
              <p className="text-xs text-[#4E5A4E] leading-relaxed bg-[#EEF3EC] rounded-2xl p-3">
                Vous êtes l&apos;unique propriétaire et administratrice de cet espace. Votre rôle et vos droits complets sont protégés et ne peuvent pas être transférés.
              </p>
            ) : (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const id = liveSelected.id;
                    setSelectedMember(null);
                    onOpenPermissions(id);
                  }}
                  className="w-full min-h-[44px] rounded-full bg-[#334A34] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Modifier les permissions</span>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    const nextStatus =
                      liveSelected.status === "suspended"
                        ? "active"
                        : "suspended";
                    await setMemberStatus(liveSelected.id, nextStatus);
                  }}
                  className="w-full min-h-[44px] rounded-full border border-[#DFD4C3] bg-[#FAF6EF] text-[#334A34] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  {liveSelected.status === "suspended" ? (
                    <>
                      <UserCheck className="w-4 h-4" />
                      <span>Réactiver l&apos;accès</span>
                    </>
                  ) : (
                    <>
                      <Ban className="w-4 h-4" />
                      <span>Suspendre l&apos;accès</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    const ok = await removeMember(liveSelected.id);
                    if (ok) setSelectedMember(null);
                  }}
                  className="w-full min-h-[44px] rounded-full border border-[#E7B6BC] bg-[#FDF1F2] text-[#9B3B46] text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Retirer définitivement ce membre</span>
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </FarhatiBlushSurface>
  );
}

/* =========================================================================
   Screen C: Inviter un membre (Owner ONLY)
   ========================================================================= */
export function CollabInviteView({
  onBack,
  onOpenMembers,
}: {
  onBack: () => void;
  onOpenMembers: () => void;
}) {
  const {
    snapshot,
    createInvitation,
    resendInvitation,
    revokeInvitation,
    respondJoinRequest,
    error,
    clearError,
  } = useCollaboration();

  const [inviteTab, setInviteTab] = useState<"invite" | "sent" | "requests">(
    "invite"
  );
  const [sentFilter, setSentFilter] = useState<"all" | InvitationStatus>("all");
  const [inviteeLabel, setInviteeLabel] = useState("");
  const [inviteeContact, setInviteeContact] = useState("");
  const [relation, setRelation] = useState("Famille");
  const [presetRole, setPresetRole] = useState<InvitePresetRole>(
    snapshot?.settings.defaultInviteRole || "member"
  );
  const [lastInviteLink, setLastInviteLink] = useState<string | null>(null);
  const [lastInviteCode, setLastInviteCode] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!snapshot || !snapshot.space.isOwner) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-[#9B3B46] font-medium">
          Seule la mariée peut inviter de nouveaux membres.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-full bg-[#334A34] text-white text-xs font-semibold cursor-pointer"
        >
          Retour
        </button>
      </div>
    );
  }

  const buildInviteUrl = (token: string) => {
    const base = `${window.location.origin}${window.location.pathname}`;
    return `${base}#/collaboration?invite=${encodeURIComponent(token)}`;
  };

  const handleGenerateChannel = async (
    channel: "link" | "whatsapp" | "email" | "sms"
  ) => {
    clearError();
    setBusy(true);
    const created = await createInvitation({
      inviteeLabel: inviteeLabel.trim() || "Proche invitée",
      inviteeContact: inviteeContact.trim() || undefined,
      relation: relation.trim() || "Famille",
      channel,
      presetRole,
    });
    setBusy(false);
    if (!created) return;

    const url = buildInviteUrl(created.token);
    setLastInviteLink(url);
    setLastInviteCode(created.code || null);

    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Clipboard fallback handled visually below
    }

    const msg = `Bonjour ! ${snapshot.space.ownerName} vous invite à rejoindre les préparatifs de son mariage sur FARHATI : ${url}`;
    if (channel === "whatsapp") {
      setNotice("Lien généré ! Utilisez le bouton WhatsApp ci-dessous pour envoyer l'invitation.");
    } else if (channel === "email") {
      setNotice("Lien généré ! Utilisez le bouton Email ci-dessous pour l'envoyer.");
    } else if (channel === "sms") {
      setNotice("Lien généré ! Utilisez le bouton SMS ci-dessous pour l'envoyer.");
    } else {
      setNotice("Lien d'invitation créé et copié ! Statut : En attente.");
    }
    setInviteeLabel("");
    setInviteeContact("");
    return msg;
  };

  const handleResendInvite = async (invId: string) => {
    clearError();
    setBusy(true);
    const resent = await resendInvitation(invId);
    setBusy(false);
    if (!resent) return;

    const url = buildInviteUrl(resent.token);
    setLastInviteLink(url);
    setLastInviteCode(resent.code || null);
    setNotice(
      `Invitation renvoyée ! Nouveau délai jusqu'au ${formatDateFr(resent.expiresAt)}.`
    );
  };

  const pendingRequests = snapshot.joinRequests.filter(
    (r) => r.status === "pending"
  );
  const filteredInvitations = snapshot.invitations.filter((inv) =>
    sentFilter === "all" ? true : inv.status === sentFilter
  );

  const shareMessage = lastInviteLink
    ? `Bonjour ! ${snapshot.space.ownerName} vous invite à collaborer sur les préparatifs de son mariage dans FARHATI : ${lastInviteLink}`
    : "";

  const statusLabel: Record<
    InvitationStatus,
    { text: string; cls: string }
  > = {
    pending: { text: "En attente", cls: "bg-[#F5EBDC] text-[#8F6F30]" },
    accepted: { text: "Acceptée", cls: "bg-[#E4EFE0] text-[#334A34]" },
    expired: { text: "Expirée", cls: "bg-[#EFEAE4] text-[#6B7468]" },
    declined: { text: "Refusée", cls: "bg-[#FBE4E6] text-[#9B3B46]" },
    cancelled: { text: "Annulée", cls: "bg-[#F3ECE6] text-[#8C5B63]" },
  };

  return (
    <FarhatiBlushSurface>
      <div className="space-y-4">
        <FarhatiBlushHeader
          title="Inviter un membre"
          onBack={onBack}
          rightSlot={
            <FarhatiBlushIconButton
              onClick={onOpenMembers}
              ariaLabel="Voir les membres"
            >
              <UserCheck className="w-4 h-4" />
            </FarhatiBlushIconButton>
          }
        />

        {/* Sub-navigation: Inviter / Envoyées / Demandes */}
        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: "invite", label: "Inviter" },
              {
                id: "sent",
                label: `Envoyées (${snapshot.invitations.length})`,
              },
              {
                id: "requests",
                label: `Demandes (${pendingRequests.length})`,
              },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setInviteTab(t.id)}
              className={`min-h-[40px] px-2 rounded-full text-[11px] font-semibold border whitespace-nowrap truncate cursor-pointer tabular-nums ${
                inviteTab === t.id
                  ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)] text-white shadow-xs"
                  : "bg-[var(--farhati-blush-card-soft)] border-[var(--farhati-blush-border)] text-[var(--farhati-ink-muted)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {error && (
          <div className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-xs text-[#9B3B46]">
            {error}
          </div>
        )}

        {inviteTab === "invite" && (
          <>
            <p className="text-center text-[13px] text-[var(--farhati-ink-muted)] max-w-[260px] mx-auto leading-snug">
              Invitez une personne de confiance à rejoindre votre espace.
            </p>

            <CollabInviteEnvelopeSVG />

            {/* Quick Invitee Inputs */}
            <div className="farhati-blush-card p-3.5 space-y-2.5">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--farhati-ink-muted)] mb-1">
                    Prénom / Proche
                  </label>
                  <input
                    type="text"
                    value={inviteeLabel}
                    onChange={(e) => setInviteeLabel(e.target.value)}
                    placeholder="Ex : Maman, Amina"
                    className="w-full min-h-[40px] px-3 rounded-xl bg-white/80 border border-[var(--farhati-blush-border)] text-xs text-[var(--farhati-ink)]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[var(--farhati-ink-muted)] mb-1">
                    Lien familial
                  </label>
                  <select
                    value={relation}
                    onChange={(e) => setRelation(e.target.value)}
                    className="w-full min-h-[40px] px-2.5 rounded-xl bg-white/80 border border-[var(--farhati-blush-border)] text-xs text-[var(--farhati-ink)]"
                  >
                    <option value="Maman">Maman</option>
                    <option value="Sœur">Sœur</option>
                    <option value="Amie">Amie</option>
                    <option value="Tante / Cousine">Tante / Cousine</option>
                    <option value="Famille">Famille</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--farhati-ink-muted)] mb-1">
                  Email ou téléphone (facultatif)
                </label>
                <input
                  type="text"
                  value={inviteeContact}
                  onChange={(e) => setInviteeContact(e.target.value)}
                  placeholder="Ex : maman@email.com ou +213..."
                  className="w-full min-h-[40px] px-3 rounded-xl bg-white/80 border border-[var(--farhati-blush-border)] text-xs text-[var(--farhati-ink)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[var(--farhati-ink-muted)] mb-1">
                  Niveau d&apos;accès initial
                </label>
                <select
                  value={presetRole}
                  onChange={(e) =>
                    setPresetRole(e.target.value as InvitePresetRole)
                  }
                  className="w-full min-h-[40px] px-3 rounded-xl bg-white/80 border border-[var(--farhati-blush-border)] text-xs text-[var(--farhati-ink)]"
                >
                  <option value="member">Membre (accès standard)</option>
                  <option value="admin">
                    Administratrice (assistante, sans droits propriétaire)
                  </option>
                  <option value="viewer">Invitée (lecture seule)</option>
                </select>
              </div>
            </div>

            {/* 4 Share Option Buttons matching mockup */}
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGenerateChannel("link")}
                className="w-full farhati-blush-card px-4 py-3 flex items-center gap-3.5 text-start cursor-pointer"
              >
                <span className="w-9 h-9 rounded-full bg-[var(--farhati-sage-soft)] text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
                  <Link2 className="w-4 h-4" />
                </span>
                <span className="text-[14px] font-semibold text-[var(--farhati-ink)]">
                  Partager un lien d&apos;invitation
                </span>
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGenerateChannel("whatsapp")}
                className="w-full farhati-blush-card px-4 py-3 flex items-center gap-3.5 text-start cursor-pointer"
              >
                <span className="w-9 h-9 rounded-full bg-[#E8F4E7] text-[#358847] flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </span>
                <span className="text-[14px] font-semibold text-[var(--farhati-ink)]">
                  Inviter par WhatsApp
                </span>
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGenerateChannel("email")}
                className="w-full farhati-blush-card px-4 py-3 flex items-center gap-3.5 text-start cursor-pointer"
              >
                <span className="w-9 h-9 rounded-full bg-[var(--farhati-sage-soft)] text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </span>
                <span className="text-[14px] font-semibold text-[var(--farhati-ink)]">
                  Inviter par email
                </span>
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleGenerateChannel("sms")}
                className="w-full farhati-blush-card px-4 py-3 flex items-center gap-3.5 text-start cursor-pointer"
              >
                <span className="w-9 h-9 rounded-full bg-[var(--farhati-sage-soft)] text-[var(--farhati-forest)] flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </span>
                <span className="text-[14px] font-semibold text-[var(--farhati-ink)]">
                  Inviter par SMS
                </span>
              </button>
            </div>

            {/* Generated Link & Safe External Launch Links */}
            {lastInviteLink && (
              <div className="rounded-[18px] bg-[#EEF3EC] border border-[#CAD7C5] p-3.5 space-y-2.5">
                {notice && (
                  <p className="text-xs font-medium text-[#334A34]">{notice}</p>
                )}
                {(lastInviteCode || snapshot.invitations[0]?.code) && (
                  <div className="flex items-center justify-between gap-2 bg-white/95 rounded-xl px-3 py-2 border border-[#D4DFD0]">
                    <span className="text-[11px] text-[#4E5A4E]">
                      Code court :{" "}
                      <strong className="font-mono text-xs text-[#334A34]">
                        {lastInviteCode || snapshot.invitations[0]?.code}
                      </strong>
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        const codeToCopy =
                          lastInviteCode || snapshot.invitations[0]?.code || "";
                        if (!codeToCopy) return;
                        try {
                          await navigator.clipboard.writeText(codeToCopy);
                          setNotice(`Code ${codeToCopy} copié !`);
                        } catch {
                          setNotice(
                            "Sélectionnez le code ci-dessus pour le copier."
                          );
                        }
                      }}
                      className="px-2.5 py-1 rounded-lg bg-[#EEF3EC] text-[#334A34] text-[11px] font-semibold cursor-pointer"
                    >
                      Copier le code
                    </button>
                  </div>
                )}
                <div className="flex items-center gap-2 bg-white/90 rounded-xl px-2.5 py-2 border border-[#D4DFD0]">
                  <span className="text-[11px] text-[#2B352C] truncate flex-1 font-mono">
                    {lastInviteLink}
                  </span>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(lastInviteLink);
                        setNotice("Lien copié dans le presse-papiers !");
                      } catch {
                        setNotice(
                          "Sélectionnez le lien ci-dessus pour le copier."
                        );
                      }
                    }}
                    aria-label="Copier"
                    className="p-1.5 rounded-lg bg-[#EEF3EC] text-[#334A34] cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(shareMessage)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 rounded-full bg-[#358847] text-white text-[11px] font-semibold"
                  >
                    Ouvrir WhatsApp
                  </a>
                  <a
                    href={`mailto:?subject=${encodeURIComponent(
                      `Invitation FARHATI — ${snapshot.space.title}`
                    )}&body=${encodeURIComponent(shareMessage)}`}
                    className="px-3 py-1.5 rounded-full bg-[#334A34] text-white text-[11px] font-semibold"
                  >
                    Ouvrir Email
                  </a>
                  <a
                    href={`sms:?body=${encodeURIComponent(shareMessage)}`}
                    className="px-3 py-1.5 rounded-full bg-[#FAF6EF] border border-[#C9B9A6] text-[#334A34] text-[11px] font-semibold"
                  >
                    Ouvrir SMS
                  </a>
                </div>
              </div>
            )}

            {/* Info box matching mockup */}
            <div className="rounded-[18px] bg-[#E8EFE5]/90 border border-[#D3DFCE] px-3.5 py-3 flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-white text-[#5E7459] flex items-center justify-center shrink-0">
                <Info className="w-4 h-4" />
              </span>
              <p className="text-[12px] text-[#3B483A] leading-snug">
                La personne recevra une invitation avec un lien et un code court pour rejoindre votre collaboration.
              </p>
            </div>
          </>
        )}

        {inviteTab === "sent" && (
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {(
                [
                  { id: "all", label: "Toutes" },
                  { id: "pending", label: "En attente" },
                  { id: "accepted", label: "Acceptées" },
                  { id: "expired", label: "Expirées" },
                  { id: "cancelled", label: "Annulées" },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSentFilter(f.id)}
                  className={`min-h-[34px] px-3 rounded-full text-[11px] font-semibold border whitespace-nowrap cursor-pointer ${
                    sentFilter === f.id
                      ? "bg-[#334A34] border-[#334A34] text-white"
                      : "bg-[#FFFDF9] border-[#E2D6C3] text-[#5A6559]"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {notice && (
              <div className="rounded-2xl bg-[#EEF3EC] border border-[#CAD7C5] px-3.5 py-2 text-xs font-medium text-[#334A34]">
                {notice}
              </div>
            )}

            <div className="farhati-blush-card p-3.5 space-y-2.5">
              {filteredInvitations.length === 0 ? (
                <p className="py-6 text-center text-xs text-[#6A7468]">
                  Aucune invitation trouvée pour ce filtre.
                </p>
              ) : (
                <div className="divide-y divide-[#F0E6DC]">
                  {filteredInvitations.map((inv) => {
                    const st = statusLabel[inv.status] || statusLabel.pending;
                    return (
                      <div
                        key={inv.id}
                        className="py-2.5 flex items-center justify-between gap-2"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-semibold text-[#222D23] truncate">
                              {inv.inviteeLabel}
                            </span>
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${st.cls}`}
                            >
                              {st.text}
                            </span>
                          </div>
                          <div className="text-[11px] text-[#6A7468] mt-0.5 truncate">
                            {inv.relation}
                            {inv.inviteeContact
                              ? ` · ${inv.inviteeContact}`
                              : ""}{" "}
                            · Code :{" "}
                            <span className="font-mono font-semibold text-[#334A34]">
                              {inv.code || inv.token}
                            </span>
                          </div>
                          <div className="text-[10.5px] text-[#7A9175] mt-0.5">
                            Expire le {formatDateFr(inv.expiresAt)}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {inv.status !== "accepted" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleResendInvite(inv.id)}
                              className="px-2.5 py-1 rounded-full bg-[#EEF3EC] text-[#334A34] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                            >
                              <RefreshCw className="w-3 h-3" />
                              <span>Renvoyer</span>
                            </button>
                          )}
                          {inv.status === "pending" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void revokeInvitation(inv.id)}
                              className="px-2.5 py-1 rounded-full border border-[#E7B6BC] text-[#9B3B46] text-[11px] font-medium cursor-pointer"
                            >
                              Annuler
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {inviteTab === "requests" && (
          <div className="farhati-blush-card p-3.5 space-y-2.5">
            <h2 className="text-xs font-semibold text-[var(--farhati-forest)]">
              Demandes d&apos;accès reçues ({snapshot.joinRequests.length})
            </h2>
            {snapshot.joinRequests.length === 0 ? (
              <p className="py-6 text-center text-xs text-[var(--farhati-ink-muted)]">
                Aucune demande d&apos;accès reçue pour le moment.
              </p>
            ) : (
              snapshot.joinRequests.map((req) => (
                <div
                  key={req.id}
                  className="flex items-center justify-between gap-2 pt-2.5 border-t border-[#F1DCDC]"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[var(--farhati-ink)] truncate">
                      {req.name}
                    </div>
                    <div className="text-[11px] text-[var(--farhati-ink-muted)]">
                      {req.relation} ·{" "}
                      {req.status === "approved"
                        ? "Approuvée"
                        : req.status === "rejected"
                          ? "Refusée"
                          : "En attente"}
                    </div>
                  </div>
                  {req.status === "pending" && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          void respondJoinRequest(req.id, "approve")
                        }
                        className="px-3 py-1.5 rounded-full bg-[var(--farhati-forest)] text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Accepter
                      </button>
                      <button
                        type="button"
                        onClick={() => void respondJoinRequest(req.id, "reject")}
                        className="px-3 py-1.5 rounded-full bg-[#FDF1F2] text-[#9B3B46] text-[11px] font-semibold cursor-pointer"
                      >
                        Refuser
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </FarhatiBlushSurface>
  );
}

/* =========================================================================
   Screen D: Gestion des permissions (Strictly Owner ONLY)
   ========================================================================= */
type PermissionGroup =
  | "trousseau"
  | "tasks"
  | "planning"
  | "ideasPolls"
  | "collab";

const PERMISSION_GROUP_LABELS: Record<PermissionGroup, string> = {
  trousseau: "Trousseau partagé",
  tasks: "Tâches & Missions",
  planning: "Planning partagé",
  ideasPolls: "Inspirations & Sondages",
  collab: "Équipe & Discussions",
};

const PERMISSION_ITEMS: Array<{
  key: PermissionKey;
  label: string;
  group: PermissionGroup;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { key: "viewTrousseau", label: "Voir le trousseau", group: "trousseau", icon: ShoppingBag },
  { key: "addTrousseau", label: "Ajouter des articles", group: "trousseau", icon: UserPlus },
  { key: "editTrousseau", label: "Modifier des articles", group: "trousseau", icon: PencilLine },
  { key: "deleteTrousseau", label: "Supprimer des articles", group: "trousseau", icon: Trash2 },
  { key: "commentTrousseau", label: "Commenter / donner un avis", group: "trousseau", icon: MessageSquare },
  { key: "suggestTrousseau", label: "Proposer des articles / modifs", group: "trousseau", icon: Lightbulb },

  { key: "viewTasks", label: "Voir toutes les tâches", group: "tasks", icon: ClipboardList },
  { key: "viewAssignedTasks", label: "Voir ses missions assignées", group: "tasks", icon: UserCheck },
  { key: "addTasks", label: "Ajouter des tâches", group: "tasks", icon: Plus },
  { key: "editTasks", label: "Modifier toutes les tâches", group: "tasks", icon: PencilLine },
  { key: "updateAssignedTasks", label: "Mettre à jour ses missions", group: "tasks", icon: Check },
  { key: "deleteTasks", label: "Supprimer des tâches", group: "tasks", icon: Trash2 },
  { key: "commentTasks", label: "Commenter les missions", group: "tasks", icon: MessageSquare },

  { key: "viewPlanning", label: "Voir le planning", group: "planning", icon: CalendarDays },
  { key: "editPlanning", label: "Modifier le planning", group: "planning", icon: PencilLine },
  { key: "commentPlanning", label: "Commenter les événements", group: "planning", icon: MessageSquare },
  { key: "suggestPlanning", label: "Proposer une modif planning", group: "planning", icon: Lightbulb },

  { key: "viewSharedIdeas", label: "Voir les idées communes", group: "ideasPolls", icon: Lightbulb },
  { key: "addSharedIdeas", label: "Publier une inspiration", group: "ideasPolls", icon: Plus },
  { key: "commentIdeas", label: "Commenter les idées", group: "ideasPolls", icon: MessageSquare },
  { key: "votePolls", label: "Voter aux sondages", group: "ideasPolls", icon: ShieldCheck },

  { key: "viewTeamMembers", label: "Voir la liste de l'équipe", group: "collab", icon: UserCheck },
  { key: "participateDiscussions", label: "Participer aux discussions", group: "collab", icon: MessageCircle },
];

export function CollabPermissionsView({
  initialMemberId,
  onBack,
  onOpenInvite,
}: {
  initialMemberId?: string;
  onBack: () => void;
  onOpenInvite: () => void;
}) {
  const { snapshot, updateMemberPermissions, error, clearError } =
    useCollaboration();

  const editableMembers = useMemo(
    () => (snapshot?.members || []).filter((m) => m.role !== "owner"),
    [snapshot?.members]
  );

  const [selectedId, setSelectedId] = useState<string>(
    initialMemberId || editableMembers[0]?.id || ""
  );

  useEffect(() => {
    if (
      initialMemberId &&
      editableMembers.some((m) => m.id === initialMemberId)
    ) {
      setSelectedId(initialMemberId);
    } else if (
      !editableMembers.some((m) => m.id === selectedId) &&
      editableMembers[0]
    ) {
      setSelectedId(editableMembers[0].id);
    }
  }, [initialMemberId, editableMembers, selectedId]);

  const activeMember = editableMembers.find((m) => m.id === selectedId) || null;

  const [draftRole, setDraftRole] = useState<InvitePresetRole>("member");
  const [draftPerms, setDraftPerms] = useState<CollabPermissions>(() =>
    getPresetPermissions("member")
  );
  const [savedNotice, setSavedNotice] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (activeMember) {
      setDraftRole(
        activeMember.role === "owner" ? "member" : activeMember.role
      );
      setDraftPerms({ ...activeMember.permissions });
      setSavedNotice(false);
    }
  }, [activeMember]);

  if (!snapshot || !snapshot.space.isOwner) {
    return (
      <div className="p-6 text-center space-y-3">
        <p className="text-sm text-[#9B3B46] font-medium">
          Accès refusé : la gestion des permissions est exclusivement réservée à la mariée.
        </p>
        <button
          type="button"
          onClick={onBack}
          className="px-5 py-2.5 rounded-full bg-[#334A34] text-white text-xs font-semibold cursor-pointer"
        >
          Retour
        </button>
      </div>
    );
  }

  const togglePermission = (key: PermissionKey) => {
    setSavedNotice(false);
    setDraftPerms((prev) => {
      const nextVal = !prev[key];
      const next = { ...prev, [key]: nextVal };
      if (
        nextVal &&
        (key === "addTrousseau" ||
          key === "editTrousseau" ||
          key === "deleteTrousseau" ||
          key === "commentTrousseau")
      ) {
        next.viewTrousseau = true;
      }
      if (!nextVal && key === "viewTrousseau") {
        next.addTrousseau = false;
        next.editTrousseau = false;
        next.deleteTrousseau = false;
        next.commentTrousseau = false;
      }
      if (
        nextVal &&
        (key === "editPlanning" ||
          key === "commentPlanning" ||
          key === "suggestPlanning")
      ) {
        next.viewPlanning = true;
      }
      if (!nextVal && key === "viewPlanning") {
        next.editPlanning = false;
        next.commentPlanning = false;
        next.suggestPlanning = false;
      }
      if (
        nextVal &&
        (key === "addTasks" || key === "editTasks" || key === "deleteTasks")
      ) {
        next.viewTasks = true;
      }
      if (!nextVal && key === "viewTasks") {
        next.addTasks = false;
        next.editTasks = false;
        next.deleteTasks = false;
      }
      if (nextVal && (key === "addSharedIdeas" || key === "commentIdeas")) {
        next.viewSharedIdeas = true;
      }
      if (!nextVal && key === "viewSharedIdeas") {
        next.addSharedIdeas = false;
        next.commentIdeas = false;
      }
      return next;
    });
  };

  const applyPreset = (preset: InvitePresetRole) => {
    setDraftRole(preset);
    setDraftPerms(getPresetPermissions(preset));
    setSavedNotice(false);
  };

  const cycleMember = () => {
    if (editableMembers.length <= 1) return;
    const idx = editableMembers.findIndex((m) => m.id === selectedId);
    const next = editableMembers[(idx + 1) % editableMembers.length];
    if (next) setSelectedId(next.id);
  };

  const handleSave = async () => {
    if (!activeMember) return;
    clearError();
    setSaving(true);
    const ok = await updateMemberPermissions(
      activeMember.id,
      draftRole,
      draftPerms
    );
    setSaving(false);
    if (ok) {
      setSavedNotice(true);
    }
  };

  return (
    <FarhatiBlushSurface>
      <div className="space-y-3.5">
        <FarhatiBlushHeader title="Gestion des permissions" onBack={onBack} />

        <p className="text-center text-[13px] text-[var(--farhati-ink-muted)]">
          Choisissez les accès pour chaque membre.
        </p>

        {error && (
          <div className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-xs text-[#9B3B46]">
            {error}
          </div>
        )}

        {editableMembers.length === 0 ? (
          <div className="farhati-blush-card p-6 text-center space-y-3">
            <p className="text-sm text-[var(--farhati-ink-muted)]">
              Aucun membre n&apos;a encore rejoint votre espace de collaboration.
            </p>
            <button
              type="button"
              onClick={onOpenInvite}
              className="farhati-btn-primary min-h-[44px] px-6 text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Inviter un membre</span>
            </button>
          </div>
        ) : (
          activeMember && (
            <>
              {/* Member selector matching mockup */}
              <button
                type="button"
                onClick={cycleMember}
                className="w-full farhati-blush-card px-3.5 py-2.5 flex items-center justify-between gap-3 text-start cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <CollabAvatar variant={activeMember.avatarVariant} />
                  <div className="min-w-0">
                    <div className="text-[15px] font-bold text-[var(--farhati-ink)] truncate">
                      {activeMember.name}
                    </div>
                    <div className="text-[11.5px] text-[var(--farhati-ink-muted)]">
                      membre depuis le {formatDateFr(activeMember.joinedAt)}
                    </div>
                  </div>
                </div>
                {editableMembers.length > 1 && (
                  <ChevronRight className="w-4 h-4 text-[var(--farhati-sage)] shrink-0" />
                )}
              </button>

              {editableMembers.length > 1 && (
                <div className="flex flex-wrap gap-1.5">
                  {editableMembers.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedId(m.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                        m.id === selectedId
                          ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)] text-white"
                          : "bg-[var(--farhati-blush-card-soft)] border-[var(--farhati-blush-border)] text-[var(--farhati-ink-muted)]"
                      }`}
                    >
                      {m.name}
                    </button>
                  ))}
                </div>
              )}

              {/* Quick preset role selector */}
              <div className="flex items-center justify-between gap-1.5">
                {(
                  [
                    { id: "admin", label: "Administratrice" },
                    { id: "member", label: "Membre" },
                    { id: "viewer", label: "Lecture seule" },
                  ] as const
                ).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => applyPreset(p.id)}
                    className={`flex-1 py-1.5 px-2 rounded-full text-[11px] font-semibold border transition-colors cursor-pointer ${
                      draftRole === p.id
                        ? "bg-[var(--farhati-sage-soft)] border-[var(--farhati-forest)] text-[var(--farhati-forest)]"
                        : "bg-[var(--farhati-blush-card-soft)] border-[var(--farhati-blush-border)] text-[var(--farhati-ink-muted)]"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>

              <div className="text-[13px] font-bold text-[var(--farhati-ink)] pt-0.5">
                Permissions
              </div>

              {/* 5 Domain Permission Groups (23 granular flags) */}
              <div className="space-y-3">
                {(
                  [
                    "trousseau",
                    "tasks",
                    "planning",
                    "ideasPolls",
                    "collab",
                  ] as const
                ).map((grp) => {
                  const items = PERMISSION_ITEMS.filter(
                    (i) => i.group === grp
                  );
                  return (
                    <div key={grp} className="space-y-1.5">
                      <div className="text-[11.5px] font-bold text-[var(--farhati-ink-muted)] px-1">
                        {PERMISSION_GROUP_LABELS[grp]}
                      </div>
                      <div className="farhati-blush-card divide-y divide-[#F1DCDC] overflow-hidden">
                        {items.map((item) => {
                          const Icon = item.icon;
                          const enabled = draftPerms[item.key];
                          return (
                            <div
                              key={item.key}
                              className="px-3.5 py-2.5 flex items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <Icon className="w-4 h-4 text-[var(--farhati-sage)] shrink-0" />
                                <span className="text-[13px] font-medium text-[var(--farhati-ink)] truncate">
                                  {item.label}
                                </span>
                              </div>

                              <button
                                type="button"
                                role="switch"
                                aria-checked={enabled}
                                aria-label={item.label}
                                onClick={() => togglePermission(item.key)}
                                className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                                  enabled
                                    ? "bg-[var(--farhati-forest)]"
                                    : "bg-[#DFC9C7]"
                                }`}
                              >
                                <span
                                  className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                                    enabled ? "translate-x-5" : "translate-x-0"
                                  }`}
                                />
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              {savedNotice && (
                <div className="rounded-2xl bg-[var(--farhati-sage-soft)] border border-[#D4DFCF] px-3.5 py-2 text-xs font-semibold text-[var(--farhati-forest)] flex items-center justify-center gap-1.5">
                  <Check className="w-4 h-4" />
                  <span>Permissions enregistrées et appliquées !</span>
                </div>
              )}

              <button
                type="button"
                disabled={saving}
                onClick={() => void handleSave()}
                className="w-full farhati-btn-primary min-h-[48px] text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>{saving ? "Enregistrement..." : "Enregistrer"}</span>
              </button>
            </>
          )
        )}
      </div>
    </FarhatiBlushSurface>
  );
}

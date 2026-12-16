import React, { useMemo, useState } from "react";
import {
  BarChart3,
  Check,
  Lock,
  MessageSquare,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { CollabCommentsThread } from "../../components/CollabCommentsThread";
import {
  FarhatiBlushHeader,
  FarhatiBlushSurface,
} from "../../components/FarhatiBlushUI";
import { Modal } from "../../components/Modal";
import { useCollaboration } from "../../store/collaborationContext";
import type { CollabPoll } from "../../types/collaboration";

/* =========================================================================
   Sondages & Votes (Mariée creates/closes/deletes; Members & Owner vote)
   ========================================================================= */
export function CollabPollsView({
  onBack,
  initialPollId,
}: {
  onBack: () => void;
  initialPollId?: string;
}) {
  const {
    user,
    snapshot,
    createPoll,
    votePoll,
    closePoll,
    deletePoll,
    error,
    clearError,
  } = useCollaboration();

  const [modalOpen, setModalOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [description, setDescription] = useState("");
  const [options, setOptions] = useState<string[]>(["", ""]);
  const [allowMultipleVotes, setAllowMultipleVotes] = useState(false);
  const [restrictMembers, setRestrictMembers] = useState(false);
  const [invitedMemberIds, setInvitedMemberIds] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const [selections, setSelections] = useState<Record<string, string[]>>({});
  const [openCommentsPollId, setOpenCommentsPollId] = useState<string | null>(
    initialPollId || null
  );

  const isOwner = Boolean(snapshot?.space.isOwner);
  const perms = snapshot?.space.myPermissions;
  const activeNonOwnerMembers = useMemo(
    () =>
      (snapshot?.members || []).filter(
        (m) => m.role !== "owner" && m.status === "active"
      ),
    [snapshot?.members]
  );

  if (!snapshot) return null;

  const canVote = isOwner || Boolean(perms?.votePolls);
  const canCommentPoll =
    isOwner || Boolean(perms?.participateDiscussions || perms?.votePolls);

  const handleOpenCreate = () => {
    setQuestion("");
    setDescription("");
    setOptions(["", ""]);
    setAllowMultipleVotes(false);
    setRestrictMembers(false);
    setInvitedMemberIds([]);
    setModalOpen(true);
  };

  const handleCreatePoll = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanOpts = options.map((o) => o.trim()).filter(Boolean);
    if (!question.trim() || cleanOpts.length < 2 || submitting) return;
    clearError();
    setSubmitting(true);
    const ok = await createPoll({
      question: question.trim(),
      description: description.trim() || undefined,
      options: cleanOpts,
      allowMultipleVotes,
      invitedMemberIds: restrictMembers ? invitedMemberIds : [],
    });
    setSubmitting(false);
    if (ok) setModalOpen(false);
  };

  const toggleSelectOption = (poll: CollabPoll, optionId: string) => {
    setSelections((prev) => {
      const current = prev[poll.id] || [];
      if (!poll.allowMultipleVotes) {
        return { ...prev, [poll.id]: [optionId] };
      }
      if (current.includes(optionId)) {
        return {
          ...prev,
          [poll.id]: current.filter((id) => id !== optionId),
        };
      }
      return { ...prev, [poll.id]: [...current, optionId] };
    });
  };

  const handleSubmitVote = async (poll: CollabPoll) => {
    const picked = selections[poll.id] || [];
    if (picked.length === 0 || submitting) return;
    clearError();
    setSubmitting(true);
    const ok = await votePoll(poll.id, picked);
    setSubmitting(false);
    if (ok) {
      setSelections((prev) => ({ ...prev, [poll.id]: [] }));
    }
  };

  const polls = snapshot.polls || [];

  return (
    <FarhatiBlushSurface>
      <div className="space-y-4">
        <FarhatiBlushHeader
          title="Sondages & Votes"
          onBack={onBack}
          rightSlot={
            isOwner ? (
              <button
                type="button"
                onClick={handleOpenCreate}
                aria-label="Créer un sondage"
                className="w-10 h-10 rounded-full bg-[var(--farhati-forest)] text-white flex items-center justify-center shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            ) : undefined
          }
        />

        {error && (
          <div className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-xs text-[#9B3B46]">
            {error}
          </div>
        )}

        {polls.length === 0 ? (
          <div className="farhati-blush-card p-8 text-center space-y-3">
            <BarChart3 className="w-8 h-8 text-[var(--farhati-sage)] mx-auto" />
            <p className="text-xs text-[var(--farhati-ink-muted)]">
              {isOwner
                ? "Créez un sondage pour demander l'avis de vos proches sur vos choix de mariage."
                : "Aucun sondage partagé avec vous pour le moment."}
            </p>
            {isOwner && (
              <button
                type="button"
                onClick={handleOpenCreate}
                className="farhati-btn-primary min-h-[44px] px-5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Lancer un sondage</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {polls.map((poll) => {
              const allVoterIds = new Set<string>();
              for (const o of poll.options) {
                for (const vid of o.voterIds) allVoterIds.add(vid);
              }
              const totalUniqueVoters = allVoterIds.size;
              const userVotedIds = user
                ? poll.options
                    .filter((o) => o.voterIds.includes(user.id))
                    .map((o) => o.id)
                : [];
              const hasVoted = userVotedIds.length > 0;
              const showVoteControls = !poll.closed && !hasVoted && canVote;
              const selectedForPoll = selections[poll.id] || [];
              const totalVotesCast = poll.options.reduce(
                (acc, o) => acc + o.voterIds.length,
                0
              );
              const commentsOpen = openCommentsPollId === poll.id;

              return (
                <div
                  key={poll.id}
                  className={`farhati-blush-card p-4 space-y-3 ${
                    initialPollId === poll.id
                      ? "ring-2 ring-[var(--farhati-forest)]/40"
                      : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] text-[var(--farhati-sage)] flex items-center gap-1.5">
                        <span>
                          {poll.closed ? "Sondage clôturé" : "Vote ouvert"}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>
                          {poll.allowMultipleVotes
                            ? "Choix multiples"
                            : "Choix unique"}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">
                          {totalUniqueVoters} votant
                          {totalUniqueVoters > 1 ? "s" : ""}
                        </span>
                      </div>
                      <h2 className="text-[15px] font-bold text-[var(--farhati-ink)] mt-0.5">
                        {poll.question}
                      </h2>
                      {poll.description && (
                        <p className="text-xs text-[var(--farhati-ink-muted)] mt-1">
                          {poll.description}
                        </p>
                      )}
                    </div>

                    {isOwner && (
                      <div className="flex items-center gap-1 shrink-0">
                        {!poll.closed && (
                          <button
                            type="button"
                            onClick={() => void closePoll(poll.id)}
                            aria-label="Clôturer le sondage"
                            className="px-2.5 py-1 rounded-full bg-white/80 border border-[var(--farhati-blush-border)] text-[10.5px] font-semibold text-[var(--farhati-ink-muted)] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Lock className="w-3 h-3" />
                            <span>Clôturer</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void deletePoll(poll.id)}
                          aria-label="Supprimer le sondage"
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[#9B3B46] hover:bg-[#FDF2F2] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    {poll.options.map((opt) => {
                      const count = opt.voterIds.length;
                      const pct =
                        totalVotesCast > 0
                          ? Math.round((count / totalVotesCast) * 100)
                          : 0;
                      const votedThis = userVotedIds.includes(opt.id);
                      const isPicked = selectedForPoll.includes(opt.id);

                      if (showVoteControls) {
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => toggleSelectOption(poll, opt.id)}
                            className={`w-full min-h-[44px] px-3.5 py-2 rounded-2xl border text-start flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                              isPicked
                                ? "bg-[var(--farhati-sage-soft)] border-[var(--farhati-forest)] text-[var(--farhati-ink)]"
                                : "bg-white/75 border-[var(--farhati-blush-border)] text-[var(--farhati-ink)]"
                            }`}
                          >
                            <span className="text-xs font-medium">
                              {opt.label}
                            </span>
                            <span
                              className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                                isPicked
                                  ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)] text-white"
                                  : "border-[#9AA897] bg-white"
                              }`}
                            >
                              {isPicked && <Check className="w-3 h-3" />}
                            </span>
                          </button>
                        );
                      }

                      return (
                        <div
                          key={opt.id}
                          className={`rounded-2xl border px-3.5 py-2.5 space-y-1.5 ${
                            votedThis
                              ? "bg-[var(--farhati-sage-soft)] border-[var(--farhati-forest)]/40"
                              : "bg-white/75 border-[#F0D7D8]"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="font-semibold text-[var(--farhati-ink)] inline-flex items-center gap-1.5">
                              {votedThis && (
                                <Check className="w-3.5 h-3.5 text-[var(--farhati-forest)]" />
                              )}
                              <span>{opt.label}</span>
                            </span>
                            <span className="text-[11px] font-semibold text-[var(--farhati-ink-muted)] tabular-nums shrink-0">
                              {count} ({pct}%)
                            </span>
                          </div>
                          <div className="h-1.5 rounded-full bg-[#EFE0DF] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[var(--farhati-forest)]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {showVoteControls && (
                    <button
                      type="button"
                      disabled={selectedForPoll.length === 0 || submitting}
                      onClick={() => void handleSubmitVote(poll)}
                      className="w-full farhati-btn-primary min-h-[44px] text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      Valider mon vote
                    </button>
                  )}

                  {!canVote && !hasVoted && !poll.closed && (
                    <p className="text-[11px] text-[var(--farhati-sage)]">
                      Votre accès actuel permet de consulter ce sondage sans voter.
                    </p>
                  )}

                  <div className="pt-1 flex items-center justify-between border-t border-[#F1DCDC]">
                    <span className="text-[11px] text-[var(--farhati-sage)]">
                      Par {poll.createdByName}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setOpenCommentsPollId(commentsOpen ? null : poll.id)
                      }
                      className="min-h-[36px] px-3 rounded-full text-xs font-semibold text-[var(--farhati-forest)] hover:bg-[var(--farhati-sage-soft)] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>
                        {commentsOpen ? "Masquer les avis" : "Commenter"}
                      </span>
                    </button>
                  </div>

                  {commentsOpen && (
                    <CollabCommentsThread
                      targetType="poll"
                      targetId={poll.id}
                      canComment={canCommentPoll}
                      title="Avis sur ce sondage"
                    />
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nouveau sondage"
      >
        <form onSubmit={handleCreatePoll} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Question
            </label>
            <input
              type="text"
              required
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ex : Quelle couleur pour la salle ?"
              className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Précision (facultatif)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Contexte ou date limite..."
              className="w-full min-h-[42px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
            />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[#5A6559]">
                Options ({options.length}/8)
              </label>
              {options.length < 8 && (
                <button
                  type="button"
                  onClick={() => setOptions((prev) => [...prev, ""])}
                  className="text-xs font-semibold text-[#334A34] cursor-pointer"
                >
                  + Ajouter une option
                </button>
              )}
            </div>
            {options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  required
                  value={opt}
                  onChange={(e) =>
                    setOptions((prev) =>
                      prev.map((v, i) => (i === idx ? e.target.value : v))
                    )
                  }
                  placeholder={`Option ${idx + 1}`}
                  className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() =>
                      setOptions((prev) => prev.filter((_, i) => i !== idx))
                    }
                    aria-label="Retirer l'option"
                    className="w-9 h-9 rounded-full flex items-center justify-center text-[#9B3B46] cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="rounded-2xl bg-[#FAF6EF] border border-[#E7DCD0] p-3 space-y-2 text-xs">
            <label className="flex items-center justify-between gap-2 cursor-pointer">
              <span>Autoriser plusieurs choix</span>
              <input
                type="checkbox"
                checked={allowMultipleVotes}
                onChange={(e) => setAllowMultipleVotes(e.target.checked)}
              />
            </label>
            {activeNonOwnerMembers.length > 0 && (
              <>
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span>Limiter à certains membres</span>
                  <input
                    type="checkbox"
                    checked={restrictMembers}
                    onChange={(e) => setRestrictMembers(e.target.checked)}
                  />
                </label>
                {restrictMembers && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {activeNonOwnerMembers.map((m) => {
                      const picked = invitedMemberIds.includes(m.userId);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() =>
                            setInvitedMemberIds((prev) =>
                              picked
                                ? prev.filter((id) => id !== m.userId)
                                : [...prev, m.userId]
                            )
                          }
                          className={`px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
                            picked
                              ? "bg-[#334A34] border-[#334A34] text-white"
                              : "bg-white border-[#DFD4C3] text-[#5A6559]"
                          }`}
                        >
                          {m.name}
                        </button>
                      );
                    })}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="farhati-btn-secondary min-h-[40px] px-4 text-xs cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="farhati-btn-primary min-h-[40px] px-5 text-xs font-semibold cursor-pointer"
            >
              Publier
            </button>
          </div>
        </form>
      </Modal>
    </FarhatiBlushSurface>
  );
}

/* =========================================================================
   Discussions d'équipe (Fil général avec réponses, édition, suppression)
   ========================================================================= */
export function CollabDiscussionsView({ onBack }: { onBack: () => void }) {
  const { snapshot, error, clearError } = useCollaboration();
  if (!snapshot) return null;

  const isOwner = snapshot.space.isOwner;
  const canParticipate =
    isOwner || snapshot.space.myPermissions.participateDiscussions;

  return (
    <FarhatiBlushSurface>
      <div className="space-y-4">
        <FarhatiBlushHeader title="Discussions" onBack={onBack} />

        {error && (
          <div
            onClick={clearError}
            className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-xs text-[#9B3B46] cursor-pointer"
          >
            {error}
          </div>
        )}

        {!canParticipate ? (
          <div className="farhati-blush-card p-6 text-center text-xs text-[var(--farhati-ink-muted)]">
            La mariée ne vous a pas encore donné accès aux discussions d&apos;équipe.
          </div>
        ) : (
          <CollabCommentsThread
            targetType="general"
            targetId="general"
            canComment={canParticipate}
            title={`Salon de ${snapshot.space.title}`}
            placeholder="Écrire un message à l'équipe..."
            emptyText="Lancez la conversation avec vos proches pour coordonner les préparatifs !"
          />
        )}
      </div>
    </FarhatiBlushSurface>
  );
}

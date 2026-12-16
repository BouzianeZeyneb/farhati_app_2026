import React, { useMemo, useState } from "react";
import {
  Check,
  CornerDownRight,
  MessageSquare,
  Pencil,
  Send,
  Trash2,
  X,
} from "lucide-react";
import { CollabAvatar } from "./CollaborationArtwork";
import { useCollaboration } from "../store/collaborationContext";
import type { CollabComment, CommentTargetType } from "../types/collaboration";

function formatCommentTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  const now = new Date();
  const time = d.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
  if (d.toDateString() === now.toDateString()) {
    return `Aujourd'hui · ${time}`;
  }
  return `${d.toLocaleDateString("fr-FR", {
    day: "2-digit",
    month: "short",
  })} · ${time}`;
}

export function CollabCommentsThread({
  targetType,
  targetId,
  canComment,
  title = "Commentaires",
  placeholder = "Écrire un commentaire...",
  emptyText = "Aucun commentaire pour le moment.",
}: {
  targetType: CommentTargetType;
  targetId: string;
  canComment: boolean;
  title?: string;
  placeholder?: string;
  emptyText?: string;
}) {
  const { user, snapshot, addComment, updateComment, deleteComment } =
    useCollaboration();

  const [newText, setNewText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const isOwner = Boolean(snapshot?.space.isOwner);

  const { topLevel, repliesByParent, totalCount } = useMemo(() => {
    const all = (snapshot?.comments || [])
      .filter((c) => c.targetType === targetType && c.targetId === targetId)
      .slice()
      .sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      );
    const tops: CollabComment[] = [];
    const byParent: Record<string, CollabComment[]> = {};
    for (const c of all) {
      if (c.parentId) {
        if (!byParent[c.parentId]) byParent[c.parentId] = [];
        byParent[c.parentId].push(c);
      } else {
        tops.push(c);
      }
    }
    return { topLevel: tops, repliesByParent: byParent, totalCount: all.length };
  }, [snapshot?.comments, targetType, targetId]);

  const handleSubmitNew = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newText.trim();
    if (!clean || submitting || !canComment) return;
    setSubmitting(true);
    const ok = await addComment({
      targetType,
      targetId,
      text: clean,
    });
    setSubmitting(false);
    if (ok) setNewText("");
  };

  const handleSubmitReply = async (parentId: string) => {
    const clean = replyText.trim();
    if (!clean || submitting || !canComment) return;
    setSubmitting(true);
    const ok = await addComment({
      targetType,
      targetId,
      text: clean,
      parentId,
    });
    setSubmitting(false);
    if (ok) {
      setReplyText("");
      setReplyingToId(null);
    }
  };

  const handleSaveEdit = async (commentId: string) => {
    const clean = editText.trim();
    if (!clean || submitting) return;
    setSubmitting(true);
    const ok = await updateComment(commentId, clean);
    setSubmitting(false);
    if (ok) {
      setEditingId(null);
      setEditText("");
    }
  };

  const handleDelete = async (commentId: string) => {
    if (submitting) return;
    setSubmitting(true);
    const ok = await deleteComment(commentId);
    setSubmitting(false);
    if (ok) setConfirmDeleteId(null);
  };

  const renderComment = (comment: CollabComment, isReply = false) => {
    const isAuthor = Boolean(user && comment.authorId === user.id);
    const canDeleteThis = isAuthor || isOwner;
    const isEditing = editingId === comment.id;
    const isConfirmingDelete = confirmDeleteId === comment.id;
    const replies = repliesByParent[comment.id] || [];

    return (
      <div
        key={comment.id}
        className={isReply ? "ms-6 ps-3 border-s border-[#E9D1D1]" : ""}
      >
        <div className="rounded-2xl bg-[#FFF6F6] border border-[var(--farhati-blush-border)] px-3 py-2.5 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <CollabAvatar variant={comment.authorAvatar} size="sm" />
              <div className="min-w-0">
                <div className="text-xs font-semibold text-[var(--farhati-ink)] truncate">
                  {comment.authorName}
                </div>
                <div className="text-[10.5px] text-[var(--farhati-sage)]">
                  {formatCommentTime(comment.createdAt)}
                  {comment.editedAt ? " · modifié" : ""}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {!isReply && canComment && !isEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setReplyingToId(
                      replyingToId === comment.id ? null : comment.id
                    );
                    setReplyText("");
                  }}
                  aria-label="Répondre"
                  className="min-h-[32px] px-2 rounded-lg text-[11px] font-semibold text-[var(--farhati-forest)] hover:bg-[var(--farhati-sage-soft)] inline-flex items-center gap-1 cursor-pointer"
                >
                  <CornerDownRight className="w-3 h-3" />
                  <span>Répondre</span>
                </button>
              )}
              {isAuthor && !isEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(comment.id);
                    setEditText(comment.text);
                    setConfirmDeleteId(null);
                  }}
                  aria-label="Modifier le commentaire"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[#F5E4E3] cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
              {canDeleteThis && !isEditing && (
                <button
                  type="button"
                  onClick={() =>
                    setConfirmDeleteId(
                      isConfirmingDelete ? null : comment.id
                    )
                  }
                  aria-label="Supprimer le commentaire"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-[#9B3B46] hover:bg-[#FDF1F2] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {isEditing ? (
            <div className="space-y-2 pt-1">
              <textarea
                rows={2}
                value={editText}
                onChange={(e) => setEditText(e.target.value)}
                className="w-full p-2.5 rounded-xl bg-white border border-[#DFD4C3] text-xs text-[#222D23]"
              />
              <div className="flex justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setEditingId(null)}
                  className="px-3 py-1 rounded-full border border-[#DFD4C3] text-[11px] text-[#5A6559] inline-flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3 h-3" />
                  <span>Annuler</span>
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleSaveEdit(comment.id)}
                  className="px-3 py-1 rounded-full bg-[#334A34] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Check className="w-3 h-3" />
                  <span>Enregistrer</span>
                </button>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[#2B352C] leading-relaxed break-words">
              {comment.text}
            </p>
          )}

          {isConfirmingDelete && (
            <div className="pt-1.5 border-t border-[#EAE0D5] flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#9B3B46] font-medium">
                Supprimer ce commentaire ?
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(null)}
                  className="px-2.5 py-1 rounded-full border border-[#DFD4C3] text-[10.5px] text-[#5A6559] cursor-pointer"
                >
                  Non
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleDelete(comment.id)}
                  className="px-2.5 py-1 rounded-full bg-[#9B3B46] text-white text-[10.5px] font-semibold cursor-pointer"
                >
                  Supprimer
                </button>
              </div>
            </div>
          )}
        </div>

        {replies.length > 0 && (
          <div className="mt-2 space-y-2">
            {replies.map((rep) => renderComment(rep, true))}
          </div>
        )}

        {replyingToId === comment.id && canComment && (
          <div className="mt-2 ms-6 flex items-center gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder={`Répondre à ${comment.authorName}...`}
              className="flex-1 min-h-[38px] px-3 rounded-full bg-white border border-[#DFD4C3] text-xs"
            />
            <button
              type="button"
              disabled={submitting || !replyText.trim()}
              onClick={() => void handleSubmitReply(comment.id)}
              aria-label="Envoyer la réponse"
              className="w-9 h-9 rounded-full bg-[#334A34] text-white flex items-center justify-center cursor-pointer disabled:opacity-50 shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="farhati-blush-card p-3.5 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-bold text-[var(--farhati-ink)]">
          <MessageSquare className="w-3.5 h-3.5 text-[var(--farhati-forest)]" />
          <span>{title}</span>
        </div>
        <span className="text-[11px] font-semibold text-[var(--farhati-sage)] tabular-nums">
          {totalCount}
        </span>
      </div>

      {topLevel.length === 0 ? (
        <p className="text-xs text-[var(--farhati-ink-muted)] py-1">{emptyText}</p>
      ) : (
        <div className="space-y-2.5">{topLevel.map((c) => renderComment(c))}</div>
      )}

      {canComment ? (
        <form onSubmit={handleSubmitNew} className="flex items-center gap-2 pt-1">
          <input
            type="text"
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder={placeholder}
            className="flex-1 min-h-[42px] px-3.5 rounded-full bg-white/85 border border-[var(--farhati-blush-border)] text-xs text-[var(--farhati-ink)]"
          />
          <button
            type="submit"
            disabled={submitting || !newText.trim()}
            aria-label="Publier le commentaire"
            className="min-h-[42px] min-w-[42px] rounded-full bg-[var(--farhati-forest)] text-white flex items-center justify-center cursor-pointer disabled:opacity-50 shrink-0 shadow-xs"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      ) : (
        <p className="text-[11px] text-[var(--farhati-sage)] italic pt-1">
          Les commentaires sont réservés aux membres autorisés.
        </p>
      )}
    </div>
  );
}

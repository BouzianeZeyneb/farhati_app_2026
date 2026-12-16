import React, { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Camera,
  Lock,
  MoreVertical,
  Pencil,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import {
  FarhatiBlushHeader,
  FarhatiBlushIconButton,
  FarhatiBlushSurface,
} from "../../components/FarhatiBlushUI";
import { Modal } from "../../components/Modal";
import { useMonEspace } from "../../store/monEspaceContext";
import type { MonEspaceJournalEntry } from "../../types/monEspace";
import { compressImageFile } from "../../utils/monEspaceSecurity";

function formatLongDateFr(isoDate: string): string {
  if (!isoDate) return "";
  const parsed = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

export function MonEspaceJournalView({ onBack }: { onBack: () => void }) {
  const {
    vaultData,
    lockNow,
    addJournalEntry,
    updateJournalEntry,
    deleteJournalEntry,
  } = useMonEspace();

  const [modalOpen, setModalOpen] = useState(false);
  const [viewingEntry, setViewingEntry] = useState<MonEspaceJournalEntry | null>(null);
  const [editingEntry, setEditingEntry] = useState<MonEspaceJournalEntry | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [photoUrl, setPhotoUrl] = useState("");
  const [photoError, setPhotoError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const entries = useMemo(() => {
    const list = vaultData?.journal || [];
    return [...list].sort((a, b) => b.date.localeCompare(a.date));
  }, [vaultData?.journal]);

  const openCreateModal = () => {
    setEditingEntry(null);
    setTitle("");
    setContent("");
    setDate(new Date().toISOString().slice(0, 10));
    setPhotoUrl("");
    setPhotoError(null);
    setModalOpen(true);
  };

  const openEditModal = (entry: MonEspaceJournalEntry) => {
    setOpenMenuId(null);
    setViewingEntry(null);
    setEditingEntry(entry);
    setTitle(entry.title);
    setContent(entry.content);
    setDate(entry.date);
    setPhotoUrl(entry.photoUrl || "");
    setPhotoError(null);
    setModalOpen(true);
  };

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setPhotoUrl(compressed);
      setPhotoError(null);
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : "Impossible d'ajouter cette photo."
      );
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    if (editingEntry) {
      await updateJournalEntry(editingEntry.id, {
        title: title.trim(),
        content: content.trim(),
        date,
        photoUrl: photoUrl || undefined,
      });
    } else {
      await addJournalEntry({
        title: title.trim(),
        content: content.trim(),
        date,
        photoUrl: photoUrl || undefined,
      });
    }
    setModalOpen(false);
  };

  const handleDelete = async (id: string) => {
    setOpenMenuId(null);
    setViewingEntry(null);
    await deleteJournalEntry(id);
  };

  return (
    <FarhatiBlushSurface className="pb-4">
      <div className="relative z-10 space-y-4">
        {/* Top Bar */}
        <FarhatiBlushHeader
          title="Mon Journal"
          onBack={onBack}
          backAriaLabel="Retour à Mon Espace"
          rightSlot={
            <FarhatiBlushIconButton
              onClick={lockNow}
              ariaLabel="Verrouiller Mon Espace"
            >
              <Lock className="w-4 h-4" />
            </FarhatiBlushIconButton>
          }
        />

        {/* Subtitle & New Entry CTA */}
        <div className="text-center space-y-3 pt-0.5">
          <p className="font-display italic text-[17px] text-[var(--farhati-ink)] leading-snug px-4">
            Écrivez ici vos pensées,
            <br />
            vos émotions et vos rêves... ♡
          </p>

          <button
            type="button"
            onClick={openCreateModal}
            className="farhati-btn-primary min-h-[44px] px-6 py-2 text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvelle entrée</span>
          </button>
        </div>

        {/* Entries List */}
        {entries.length === 0 ? (
          <div className="farhati-blush-card p-8 text-center space-y-2">
            <p className="text-sm text-[var(--farhati-ink-muted)]">
              Votre journal intime est prêt pour accueillir vos premières pensées.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {entries.map((entry) => (
              <article
                key={entry.id}
                className="relative farhati-blush-card p-3 flex items-start gap-3"
              >
                <button
                  type="button"
                  onClick={() => setViewingEntry(entry)}
                  className="flex items-start gap-3 flex-1 min-w-0 text-start cursor-pointer"
                >
                  {entry.photoUrl ? (
                    <img
                      src={entry.photoUrl}
                      alt={entry.title}
                      className="w-[74px] h-[74px] rounded-[14px] object-cover border border-[#EFE2DC] shrink-0"
                    />
                  ) : (
                    <div className="w-[74px] h-[74px] rounded-[14px] bg-gradient-to-br from-[#FBF2EE] to-[#EFE1D8] border border-[#EADAD3] flex flex-col items-center justify-center text-[#7A9175] shrink-0">
                      <Calendar className="w-5 h-5" />
                      <span className="text-[10px] font-semibold mt-1 tabular-nums">
                        {entry.date.slice(5).replace("-", "/")}
                      </span>
                    </div>
                  )}

                  <div className="min-w-0 flex-1 pe-6">
                    <div className="text-[11px] font-medium text-[#7A9175]">
                      {formatLongDateFr(entry.date)}
                    </div>
                    <h2 className="font-semibold text-[14.5px] text-[#222D23] truncate mt-0.5">
                      {entry.title}
                    </h2>
                    <p className="text-[12.5px] text-[#556055] line-clamp-2 mt-1 leading-snug">
                      {entry.content}
                    </p>
                  </div>
                </button>

                {/* Context Menu Button */}
                <div className="absolute top-2.5 end-2">
                  <button
                    type="button"
                    aria-label="Options de l'entrée"
                    onClick={() =>
                      setOpenMenuId((prev) => (prev === entry.id ? null : entry.id))
                    }
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#6B7468] hover:bg-[#FAF1EC] cursor-pointer"
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {openMenuId === entry.id && (
                    <div className="absolute end-0 mt-1 w-36 rounded-2xl bg-[#FFFDF9] border border-[#E5D7CE] shadow-lg py-1 z-20">
                      <button
                        type="button"
                        onClick={() => openEditModal(entry)}
                        className="w-full px-3.5 py-2 text-start text-xs font-medium text-[#2B352C] hover:bg-[#FAF2EC] flex items-center gap-2 cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5 text-[#334A34]" />
                        Modifier
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleDelete(entry.id)}
                        className="w-full px-3.5 py-2 text-start text-xs font-medium text-[#9B3B46] hover:bg-[#FDF1F2] flex items-center gap-2 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Supprimer
                      </button>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* View Full Entry Modal */}
      <Modal
        open={Boolean(viewingEntry)}
        onClose={() => setViewingEntry(null)}
        title={viewingEntry?.title || "Entrée de journal"}
      >
        {viewingEntry && (
          <div className="space-y-4">
            <div className="text-xs font-medium text-[#7A9175]">
              {formatLongDateFr(viewingEntry.date)}
            </div>

            {viewingEntry.photoUrl && (
              <img
                src={viewingEntry.photoUrl}
                alt={viewingEntry.title}
                className="w-full max-h-60 object-cover rounded-2xl border border-[#EADAD3]"
              />
            )}

            <p className="text-sm text-[#2B352C] whitespace-pre-line leading-relaxed">
              {viewingEntry.content}
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EDE4D5]">
              <button
                type="button"
                onClick={() => void handleDelete(viewingEntry.id)}
                className="min-h-[42px] px-4 rounded-full border border-[#E7B6BC] text-xs font-medium text-[#9B3B46] hover:bg-[#FDF1F2] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Supprimer
              </button>
              <button
                type="button"
                onClick={() => openEditModal(viewingEntry)}
                className="min-h-[42px] px-5 rounded-full bg-[#334A34] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Modifier
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create / Edit Entry Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEntry ? "Modifier l'entrée" : "Nouvelle entrée"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              Titre
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex. Essayage de ma robe, Mes émotions..."
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              Date
            </label>
            <input
              type="date"
              required
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              Mes pensées et émotions
            </label>
            <textarea
              rows={5}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Écrivez librement ce que vous ressentez aujourd'hui..."
              className="w-full p-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C] focus:outline-none focus:border-[#334A34]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1.5">
              Photo facultative
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />

            {photoUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-[#DFD4C3]">
                <img
                  src={photoUrl}
                  alt="Aperçu"
                  className="w-full h-36 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setPhotoUrl("")}
                  aria-label="Retirer la photo"
                  className="absolute top-2 end-2 w-8 h-8 rounded-full bg-[#FFFDF9]/90 border border-[#DFD4C3] flex items-center justify-center text-[#9B3B46] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full min-h-[46px] rounded-2xl border border-dashed border-[#C9B9A6] bg-[#FAF6EF] hover:bg-[#F3ECE0] text-xs font-semibold text-[#334A34] flex items-center justify-center gap-2 cursor-pointer"
              >
                <Camera className="w-4 h-4" />
                <span>Ajouter une photo depuis l&apos;appareil</span>
              </button>
            )}
            {photoError && (
              <p className="text-xs text-[#9B3B46] mt-1">{photoError}</p>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[44px] px-5 rounded-full border border-[#DFD4C3] text-sm font-medium text-[#5A6559] cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-6 rounded-full bg-[#334A34] hover:bg-[#283C29] text-white text-sm font-medium cursor-pointer"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </Modal>
    </FarhatiBlushSurface>
  );
}

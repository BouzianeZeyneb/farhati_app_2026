import React, { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  Camera,
  Heart,
  Lock,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import imgRings from "../../assets/images/farhati_wedding_rings_1796687922708.jpg";
import {
  FarhatiBlushHeader,
  FarhatiBlushIconButton,
  FarhatiBlushSurface,
} from "../../components/FarhatiBlushUI";
import { Modal } from "../../components/Modal";
import { useMonEspace } from "../../store/monEspaceContext";
import type {
  MonEspaceMemoryItem,
  MonEspaceMemoryType,
  MonEspacePrivateNote,
} from "../../types/monEspace";
import { compressImageFile } from "../../utils/monEspaceSecurity";

function formatShortDateFr(isoDate: string): string {
  if (!isoDate) return "";
  const d = new Date(`${isoDate}T12:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

/* ============================================================
   E. MES NOTES PRIVÉES (Protégées par le verrouillage global)
   ============================================================ */
export function MonEspacePrivateNotesView({ onBack }: { onBack: () => void }) {
  const {
    vaultData,
    lockNow,
    addPrivateNote,
    updatePrivateNote,
    deletePrivateNote,
  } = useMonEspace();

  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<MonEspacePrivateNote | null>(null);

  const [title, setTitle] = useState("");
  const [tag, setTag] = useState("Personnel");
  const [content, setContent] = useState("");

  const notes = vaultData?.privateNotes || [];
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.tag.toLowerCase().includes(q)
    );
  }, [notes, query]);

  const openAdd = () => {
    setEditing(null);
    setTitle("");
    setTag("Personnel");
    setContent("");
    setModalOpen(true);
  };

  const openEdit = (note: MonEspacePrivateNote) => {
    setEditing(note);
    setTitle(note.title);
    setTag(note.tag);
    setContent(note.content);
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    if (editing) {
      await updatePrivateNote(editing.id, {
        title: title.trim(),
        tag: tag.trim() || "Personnel",
        content: content.trim(),
      });
    } else {
      await addPrivateNote({
        title: title.trim(),
        tag: tag.trim() || "Personnel",
        content: content.trim(),
      });
    }
    setModalOpen(false);
  };

  return (
    <FarhatiBlushSurface className="pb-4">
      <div className="relative z-10 space-y-4">
        {/* Top Bar */}
        <FarhatiBlushHeader
          title="Mes Notes privées"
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

        <div className="flex items-center justify-between gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--farhati-sage)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher dans mes notes..."
              className="w-full min-h-[42px] ps-10 pe-4 rounded-full bg-[var(--farhati-blush-card)] border border-[var(--farhati-blush-border)] text-xs text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none focus:border-[var(--farhati-forest)]"
            />
          </div>

          <button
            type="button"
            onClick={openAdd}
            className="farhati-btn-primary min-h-[42px] px-4 text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Ajouter</span>
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="farhati-blush-card p-8 text-center text-sm text-[var(--farhati-ink-muted)]">
            {query.trim()
              ? "Aucune note ne correspond à votre recherche."
              : "Aucune note privée pour le moment."}
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((note) => (
              <article
                key={note.id}
                className="farhati-blush-card p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-[#7A9175] flex items-center gap-1.5">
                      <span>{note.tag}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatShortDateFr(note.updatedAt)}</span>
                    </div>
                    <h2 className="font-semibold text-[15px] text-[#222D23] mt-0.5">
                      {note.title}
                    </h2>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEdit(note)}
                      aria-label="Modifier la note"
                      className="w-8 h-8 rounded-full hover:bg-[#FAF1EC] flex items-center justify-center text-[#334A34] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deletePrivateNote(note.id)}
                      aria-label="Supprimer la note"
                      className="w-8 h-8 rounded-full hover:bg-[#FDF1F2] flex items-center justify-center text-[#9B3B46] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-[13px] text-[#4F594E] whitespace-pre-line leading-relaxed">
                  {note.content}
                </p>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Note Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Modifier la note" : "Nouvelle note privée"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#5A6559] mb-1">
                Titre
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex. Mesures couturière, Idée cadeau..."
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1">
                Rubrique
              </label>
              <input
                type="text"
                value={tag}
                onChange={(e) => setTag(e.target.value)}
                placeholder="Personnel"
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Contenu confidentiel
            </label>
            <textarea
              rows={5}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Notez ici tout ce que vous souhaitez garder privé..."
              className="w-full p-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="farhati-btn-secondary min-h-[44px] px-5 text-sm font-medium cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="farhati-btn-primary min-h-[44px] px-6 text-sm font-medium cursor-pointer"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </Modal>
    </FarhatiBlushSurface>
  );
}

/* ============================================================
   F. MES SOUVENIRS (Galerie privée photos & moments)
   ============================================================ */
export function MonEspaceMemoriesView({ onBack }: { onBack: () => void }) {
  const {
    vaultData,
    lockNow,
    addMemory,
    updateMemory,
    toggleMemoryFavorite,
    deleteMemory,
  } = useMonEspace();

  const [tab, setTab] = useState<"tous" | "photo" | "moment" | "favoris">("tous");
  const [detailMemory, setDetailMemory] = useState<MonEspaceMemoryItem | null>(
    null
  );
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<MonEspaceMemoryItem | null>(null);

  const [title, setTitle] = useState("");
  const [type, setType] = useState<MonEspaceMemoryType>("photo");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [favorite, setFavorite] = useState(true);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const memories = useMemo(() => {
    const list = vaultData?.memories || [];
    const sorted = [...list].sort((a, b) => b.date.localeCompare(a.date));
    return sorted.filter((item) => {
      if (tab === "favoris") return item.favorite;
      if (tab === "photo") return item.type === "photo";
      if (tab === "moment") return item.type === "moment";
      return true;
    });
  }, [vaultData?.memories, tab]);

  const openAddModal = () => {
    setEditing(null);
    setTitle("");
    setType("photo");
    setDate(new Date().toISOString().slice(0, 10));
    setDescription("");
    setImageUrl("");
    setFavorite(true);
    setUploadError(null);
    setFormOpen(true);
  };

  const openEditModal = (item: MonEspaceMemoryItem) => {
    setDetailMemory(null);
    setEditing(item);
    setTitle(item.title);
    setType(item.type);
    setDate(item.date);
    setDescription(item.description);
    setImageUrl(item.imageUrl || "");
    setFavorite(item.favorite);
    setUploadError(null);
    setFormOpen(true);
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressImageFile(file);
      setImageUrl(compressed);
      setUploadError(null);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Impossible d'importer la photo."
      );
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      title: title.trim(),
      type,
      date,
      description: description.trim(),
      imageUrl: imageUrl || (type === "photo" ? imgRings : undefined),
      favorite,
    };

    if (editing) {
      await updateMemory(editing.id, payload);
    } else {
      await addMemory(payload);
    }
    setFormOpen(false);
  };

  return (
    <FarhatiBlushSurface className="justify-between pb-4">
      <div className="relative z-10 space-y-3.5">
        {/* Top Bar */}
        <FarhatiBlushHeader
          title="Mes Souvenirs"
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

        <p className="font-display italic text-center text-[16.5px] text-[var(--farhati-ink)] leading-snug px-4">
          Gardez précieusement
          <br />
          vos plus beaux souvenirs ♡
        </p>

        {/* Tabs */}
        <div className="flex items-center justify-center gap-1.5 overflow-x-auto pb-1">
          {(
            [
              { id: "tous", label: "Tous" },
              { id: "photo", label: "Photos" },
              { id: "moment", label: "Moments" },
              { id: "favoris", label: "Favoris" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[36px] px-4 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                tab === item.id
                  ? "bg-[var(--farhati-forest)] text-white shadow-xs"
                  : "bg-[var(--farhati-blush-card)] border border-[var(--farhati-blush-border)] text-[var(--farhati-ink-muted)] hover:border-[var(--farhati-champagne)]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* Private Gallery Grid */}
        {memories.length === 0 ? (
          <div className="farhati-blush-card p-8 text-center text-sm text-[var(--farhati-ink-muted)]">
            Aucun souvenir enregistré dans cette section pour le moment.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {memories.map((mem) => (
              <div
                key={mem.id}
                className="farhati-blush-card overflow-hidden flex flex-col"
              >
                <div className="relative aspect-[4/3] bg-gradient-to-br from-[#FBF2EE] to-[#EFE1D8]">
                  <button
                    type="button"
                    onClick={() => setDetailMemory(mem)}
                    className="w-full h-full block cursor-pointer"
                  >
                    {mem.imageUrl ? (
                      <img
                        src={mem.imageUrl}
                        alt={mem.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center text-[#5A6559]">
                        <Sparkles className="w-6 h-6 text-[#C9A35A] mb-1" />
                        <span className="text-[11px] font-medium line-clamp-2">
                          {mem.title}
                        </span>
                      </div>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => void toggleMemoryFavorite(mem.id)}
                    aria-label="Marquer ce souvenir"
                    className={`absolute bottom-2 end-2 w-8 h-8 rounded-full flex items-center justify-center shadow-sm cursor-pointer ${
                      mem.favorite
                        ? "bg-[#FFFDF9] text-[#C86A72]"
                        : "bg-[#FFFDF9]/85 text-[#7A8479]"
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${mem.favorite ? "fill-current" : ""}`}
                    />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setDetailMemory(mem)}
                  className="p-2.5 text-start cursor-pointer"
                >
                  <div className="text-[12.5px] font-semibold text-[#222D23] line-clamp-1">
                    {mem.title}
                  </div>
                  <div className="text-[10.5px] text-[#7A9175] mt-0.5">
                    {formatShortDateFr(mem.date)}
                  </div>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Primary Forest CTA matching Mockup 7 */}
      <div className="relative z-10 pt-5">
        <button
          type="button"
          onClick={openAddModal}
          className="farhati-btn-primary w-full min-h-[48px] px-6 py-2.5 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Camera className="w-4 h-4" />
          <span>Ajouter un souvenir</span>
        </button>
      </div>

      {/* Memory Detail Modal */}
      <Modal
        open={Boolean(detailMemory)}
        onClose={() => setDetailMemory(null)}
        title={detailMemory?.title || "Souvenir"}
      >
        {detailMemory && (
          <div className="space-y-4">
            {detailMemory.imageUrl && (
              <img
                src={detailMemory.imageUrl}
                alt={detailMemory.title}
                className="w-full max-h-64 object-cover rounded-2xl border border-[#EADAD3]"
              />
            )}

            <div className="flex items-center justify-between text-xs text-[#7A9175] font-medium">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {formatShortDateFr(detailMemory.date)}
              </span>
              <span>
                {detailMemory.type === "photo" ? "Photo" : "Moment précieux"}
              </span>
            </div>

            {detailMemory.description && (
              <p className="text-sm text-[#2B352C] whitespace-pre-line leading-relaxed">
                {detailMemory.description}
              </p>
            )}

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EDE4D5]">
              <button
                type="button"
                onClick={async () => {
                  await deleteMemory(detailMemory.id);
                  setDetailMemory(null);
                }}
                className="min-h-[42px] px-4 rounded-full border border-[#E7B6BC] text-xs font-medium text-[#9B3B46] hover:bg-[#FDF1F2] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Supprimer
              </button>
              <button
                type="button"
                onClick={() => openEditModal(detailMemory)}
                className="min-h-[42px] px-5 rounded-full bg-[#334A34] text-white text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                Modifier
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Add / Edit Memory Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? "Modifier le souvenir" : "Ajouter un souvenir"}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1">
                Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as MonEspaceMemoryType)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
              >
                <option value="photo">Photo</option>
                <option value="moment">Moment</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1">
                Date
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Titre du souvenir
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex. Nos fiançailles, Choix des alliances..."
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Racontez ce moment important..."
              className="w-full p-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm text-[#2B352C]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Photo du souvenir
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUpload}
              className="hidden"
            />
            {imageUrl ? (
              <div className="relative rounded-2xl overflow-hidden border border-[#DFD4C3]">
                <img
                  src={imageUrl}
                  alt="Aperçu du souvenir"
                  className="w-full h-36 object-cover"
                />
                <button
                  type="button"
                  onClick={() => setImageUrl("")}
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
                <span>Choisir une photo</span>
              </button>
            )}
            {uploadError && (
              <p className="text-xs text-[#9B3B46] mt-1">{uploadError}</p>
            )}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2B352C] cursor-pointer">
            <input
              type="checkbox"
              checked={favorite}
              onChange={(e) => setFavorite(e.target.checked)}
              className="accent-[#334A34] w-4 h-4"
            />
            <span>Ajouter aux favoris</span>
          </label>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="farhati-btn-secondary min-h-[44px] px-5 text-sm font-medium cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="farhati-btn-primary min-h-[44px] px-6 text-sm font-medium cursor-pointer"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </Modal>
    </FarhatiBlushSurface>
  );
}

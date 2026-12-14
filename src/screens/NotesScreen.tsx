import React, { useMemo, useState } from "react";
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Heart,
  Plus,
  Search,
  X,
} from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import {
  HeartDividerFlourish,
  NoteCardSpiralIcon,
  NotesEmptyNotebookIllustrationSVG,
} from "../components/NotesArtwork";
import type { RouteScreenProps } from "../routes";
import { useFarhatiStore } from "../store/farhatiStore";

function formatNoteDate(raw: string): string {
  const parsed = Date.parse(raw);
  if (Number.isNaN(parsed)) return raw;
  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(parsed));
}

export function NotesScreen({ navigate, goBack }: RouteScreenProps) {
  const { data, setActiveNoteId } = useFarhatiStore();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const sortedNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...data.notes]
      .sort((a, b) => {
        const tb = Date.parse(b.updatedAt) || 0;
        const ta = Date.parse(a.updatedAt) || 0;
        return tb - ta;
      })
      .filter((note) => {
        if (!q) return true;
        return (
          note.title.toLowerCase().includes(q) ||
          note.content.toLowerCase().includes(q)
        );
      });
  }, [data.notes, searchQuery]);

  const handleOpenNewNote = () => {
    setActiveNoteId(null);
    navigate("note-editeur");
  };

  const handleOpenExistingNote = (noteId: string) => {
    setActiveNoteId(noteId);
    navigate("note-editeur");
  };

  const toggleSearch = () => {
    setSearchOpen((prev) => {
      if (prev) setSearchQuery("");
      return !prev;
    });
  };

  const hasSearchFilter = searchQuery.trim().length > 0;

  return (
    <div className="relative grow shrink-0 min-h-full flex flex-col justify-between pb-1">
      <FloralDecor variant="blush-shell" />

      {/* Main Content */}
      <div className="relative z-10 flex flex-col gap-3.5">
        {/* Header: Back | Mes notes + heart flourish | Discreet search */}
        <header className="pt-0.5 flex flex-col items-center">
          <div className="w-full flex items-center justify-between">
            <button
              type="button"
              onClick={goBack}
              aria-label="Retour"
              className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" strokeWidth={1.9} />
            </button>

            <h1 className="font-display text-[27px] font-semibold text-[var(--farhati-ink)] tracking-tight text-center leading-none">
              Mes notes
            </h1>

            <button
              type="button"
              onClick={toggleSearch}
              aria-label={
                searchOpen ? "Fermer la recherche" : "Rechercher dans les notes"
              }
              aria-expanded={searchOpen}
              className={`w-10 h-10 -mr-1 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                searchOpen
                  ? "bg-[var(--farhati-forest)] text-[var(--farhati-on-primary)]"
                  : "text-[var(--farhati-ink-muted)] hover:text-[var(--farhati-ink)] hover:bg-white/60"
              }`}
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.85} />
            </button>
          </div>

          <HeartDividerFlourish className="mt-1.5" />
        </header>

        {/* Expandable Search Input */}
        {searchOpen && (
          <div className="rounded-2xl bg-[var(--farhati-cream)]/95 border border-[var(--farhati-card-border)] shadow-xs px-3.5 py-2 flex items-center gap-2">
            <Search className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher une note..."
              aria-label="Rechercher dans les notes"
              autoFocus
              className="w-full bg-transparent text-[13.5px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Effacer la recherche"
                className="w-6 h-6 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        {/* Notes Cards List (no body preview, photo inside blush circle when present) */}
        {sortedNotes.length > 0 && (
          <div className="flex flex-col gap-3">
            {sortedNotes.map((note) => (
              <button
                key={note.id}
                type="button"
                onClick={() => handleOpenExistingNote(note.id)}
                className="w-full rounded-[24px] bg-[var(--farhati-cream)]/95 border border-[var(--farhati-card-border)] shadow-[0_10px_24px_-12px_rgba(120,74,80,0.22)] px-4 py-3.5 flex items-center justify-between gap-3.5 text-left hover:border-[var(--farhati-champagne)] hover:bg-[var(--farhati-cream)] active:scale-[0.99] transition-all cursor-pointer group"
              >
                <div className="flex items-center gap-3.5 flex-1 min-w-0">
                  {note.photo ? (
                    <div className="w-[54px] h-[54px] rounded-full bg-[var(--farhati-blush-mid)]/70 p-0.5 border border-[var(--farhati-card-border)] shrink-0 overflow-hidden">
                      <img
                        src={note.photo}
                        alt={note.title.trim() || "Photo de la note"}
                        referrerPolicy="no-referrer"
                        className="w-full h-full rounded-full object-cover"
                      />
                    </div>
                  ) : (
                    <NoteCardSpiralIcon />
                  )}

                  <div className="flex-1 min-w-0">
                    <h2 className="text-[16.5px] font-bold text-[var(--farhati-ink)] truncate leading-snug">
                      {note.title.trim() || "Note sans titre"}
                    </h2>

                    <p className="mt-1 flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--farhati-ink-muted)]">
                      <Calendar
                        className="w-3.5 h-3.5 shrink-0"
                        strokeWidth={1.8}
                      />
                      <span>{formatNoteDate(note.updatedAt)}</span>
                    </p>
                  </div>
                </div>

                <ChevronRight
                  className="w-5 h-5 text-[var(--farhati-ink-muted)] shrink-0 group-hover:translate-x-0.5 transition-transform"
                  strokeWidth={2}
                />
              </button>
            ))}
          </div>
        )}

        {/* Search no-match state */}
        {hasSearchFilter && sortedNotes.length === 0 && (
          <div className="rounded-[24px] bg-[var(--farhati-cream)]/95 border border-[var(--farhati-card-border)] shadow-[0_10px_24px_-12px_rgba(120,74,80,0.22)] px-5 py-10 text-center flex flex-col items-center justify-center gap-1.5 mt-1">
            <p className="text-[15px] font-semibold text-[var(--farhati-ink)]">
              Aucune note correspondante
            </p>
            <p className="text-[13px] text-[var(--farhati-ink-muted)]">
              Essayez un autre mot-clé dans votre recherche.
            </p>
          </div>
        )}

        {/* Illustration + Empty/End State Copy directly below the list */}
        {!hasSearchFilter && (
          <div className="pt-4 pb-16 flex flex-col items-center text-center">
            <NotesEmptyNotebookIllustrationSVG className="w-52 h-40" />

            <p className="mt-1 font-display text-[17.5px] font-medium text-[var(--farhati-ink)] inline-flex items-center justify-center gap-1.5">
              <span>
                {data.notes.length > 0
                  ? "Aucune autre note pour l'instant"
                  : "Aucune note pour le moment"}
              </span>
              <Heart
                className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0"
                strokeWidth={1.6}
              />
            </p>

            <p className="mt-1 font-display italic text-[20px] font-medium text-[var(--farhati-ink)] leading-snug">
              Ajoutez une note pour ne rien oublier !
            </p>

            <svg
              viewBox="0 0 130 10"
              aria-hidden="true"
              className="w-28 h-2.5 mt-1 opacity-70"
            >
              <path
                d="M6 7 Q65 1 124 4"
                fill="none"
                stroke="var(--farhati-champagne)"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Floating circular '+' button anchored at bottom-right above bottom nav */}
      <div className="sticky bottom-2 z-20 flex justify-end pointer-events-none pt-2">
        <div className="relative pointer-events-auto">
          {/* Tiny sage leaves peeking behind top-right of FAB */}
          <svg
            viewBox="0 0 36 36"
            aria-hidden="true"
            className="pointer-events-none absolute -top-2.5 -right-2 w-8 h-8 opacity-85"
          >
            <ellipse
              cx="22"
              cy="12"
              rx="7"
              ry="3"
              transform="rotate(-48 22 12)"
              fill="var(--farhati-sage)"
            />
            <ellipse
              cx="27"
              cy="20"
              rx="6"
              ry="2.6"
              transform="rotate(-14 27 20)"
              fill="var(--farhati-sage)"
              opacity="0.75"
            />
          </svg>

          <button
            type="button"
            onClick={handleOpenNewNote}
            aria-label="Nouvelle note"
            className="relative w-[56px] h-[56px] rounded-full bg-[var(--farhati-forest)] text-[var(--farhati-on-primary)] border-[3px] border-[var(--farhati-on-primary)] flex items-center justify-center shadow-[0_12px_26px_-6px_rgba(42,62,39,0.5)] hover:scale-105 active:scale-95 transition-transform cursor-pointer"
          >
            <Plus className="w-6 h-6" strokeWidth={2.3} />
          </button>
        </div>
      </div>
    </div>
  );
}

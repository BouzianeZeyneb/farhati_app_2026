import React, { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ImagePlus, Trash2, X } from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import { HeartDividerFlourish } from "../components/NotesArtwork";
import type { RouteScreenProps } from "../routes";
import { useNavigation } from "../navigationContext";
import { useFarhatiStore } from "../store/farhatiStore";

function resizeImageToMax800(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        const maxSide = 800;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, width);
        canvas.height = Math.max(1, height);
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error("Canvas context unavailable"));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
        URL.revokeObjectURL(objectUrl);
        resolve(dataUrl);
      } catch (err) {
        URL.revokeObjectURL(objectUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Failed to load image"));
    };
    img.src = objectUrl;
  });
}

export function NoteEditorScreen({ navigate, goBack }: RouteScreenProps) {
  const { history } = useNavigation();
  const {
    data,
    activeNoteId,
    setActiveNoteId,
    addNote,
    updateNote,
    deleteNote,
  } = useFarhatiStore();

  const existingNote = activeNoteId
    ? data.notes.find((n) => n.id === activeNoteId) || null
    : null;

  const [title, setTitle] = useState(() => existingNote?.title || "");
  const [content, setContent] = useState(() => existingNote?.content || "");
  const [photo, setPhoto] = useState<string | undefined>(
    () => existingNote?.photo
  );
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const titleInputRef = useRef<HTMLInputElement | null>(null);
  const bodyTextareaRef = useRef<HTMLTextAreaElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Refs for race-free auto-save & cleanup
  const draftIdRef = useRef<string | null>(existingNote?.id || null);
  const latestValuesRef = useRef({ title, content, photo });
  const lastSavedRef = useRef({
    title: existingNote?.title || "",
    content: existingNote?.content || "",
    photo: existingNote?.photo,
  });
  const debounceTimerRef = useRef<number | null>(null);
  const skipCleanupSaveRef = useRef(false);

  useEffect(() => {
    latestValuesRef.current = { title, content, photo };
  }, [title, content, photo]);

  // Open keyboard / focus directly on Titre when editor opens
  useEffect(() => {
    const timer = window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 40);
    return () => window.clearTimeout(timer);
  }, []);

  const persistNow = useCallback(
    (deleteIfCompletelyEmpty: boolean) => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }

      const {
        title: curTitle,
        content: curContent,
        photo: curPhoto,
      } = latestValuesRef.current;

      const isTextEmpty = !curTitle.trim() && !curContent.trim();
      const isCompletelyEmpty = isTextEmpty && !curPhoto;

      if (isCompletelyEmpty) {
        if (deleteIfCompletelyEmpty && draftIdRef.current) {
          deleteNote(draftIdRef.current);
          draftIdRef.current = null;
          setActiveNoteId(null);
        }
        return;
      }

      const unchanged =
        draftIdRef.current !== null &&
        curTitle === lastSavedRef.current.title &&
        curContent === lastSavedRef.current.content &&
        curPhoto === lastSavedRef.current.photo;

      if (unchanged) {
        return;
      }

      if (draftIdRef.current) {
        updateNote(draftIdRef.current, {
          title: curTitle,
          content: curContent,
          photo: curPhoto,
        });
      } else {
        const created = addNote({
          title: curTitle,
          content: curContent,
          category: "Général",
          photo: curPhoto,
        });
        draftIdRef.current = created.id;
        setActiveNoteId(created.id);
      }

      lastSavedRef.current = {
        title: curTitle,
        content: curContent,
        photo: curPhoto,
      };
    },
    [addNote, deleteNote, setActiveNoteId, updateNote]
  );

  // Debounced auto-save ~1 second after last change
  useEffect(() => {
    const changed =
      title !== lastSavedRef.current.title ||
      content !== lastSavedRef.current.content ||
      photo !== lastSavedRef.current.photo;

    if (!changed) return;

    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
    }

    debounceTimerRef.current = window.setTimeout(() => {
      persistNow(false);
    }, 1000);

    return () => {
      if (debounceTimerRef.current !== null) {
        window.clearTimeout(debounceTimerRef.current);
      }
    };
  }, [title, content, photo, persistNow]);

  // Ensure edits flush cleanly if component unmounts unexpectedly (unless deleted)
  useEffect(() => {
    return () => {
      if (!skipCleanupSaveRef.current) {
        persistNow(true);
      }
    };
  }, [persistNow]);

  const returnToNotesList = useCallback(() => {
    if (history.length >= 2 && history[history.length - 2] === "notes") {
      goBack();
    } else {
      navigate("notes");
    }
  }, [goBack, history, navigate]);

  const handleBack = () => {
    skipCleanupSaveRef.current = true;
    persistNow(true);
    setActiveNoteId(null);
    returnToNotesList();
  };

  const handlePhotoSelected = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    try {
      const resizedDataUrl = await resizeImageToMax800(file);
      setPhoto(resizedDataUrl);
    } catch {
      // Ignore unreadable image cleanly
    }
  };

  const handleRemovePhoto = () => {
    setPhoto(undefined);
  };

  const handleConfirmDelete = () => {
    skipCleanupSaveRef.current = true;
    if (debounceTimerRef.current !== null) {
      window.clearTimeout(debounceTimerRef.current);
      debounceTimerRef.current = null;
    }
    if (draftIdRef.current) {
      deleteNote(draftIdRef.current);
      draftIdRef.current = null;
    }
    setActiveNoteId(null);
    setConfirmDeleteOpen(false);
    returnToNotesList();
  };

  return (
    <main className="min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center sm:py-4 sm:px-4">
      <section
        aria-label="Éditeur de note"
        className="relative w-full h-[100dvh] sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_72px_-20px_rgba(110,72,78,0.20)] sm:border sm:border-[var(--farhati-card-border)] farhati-blush-bg flex flex-col"
      >
        <FloralDecor variant="default" />

        {/* Hidden image picker */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoSelected}
          aria-label="Choisir une photo"
          className="hidden"
        />

        {/* Top Header: Back | Ma note + heart flourish | Photo + Trash icons (NO Save button) */}
        <header className="relative z-10 px-3.5 pt-2.5 pb-1.5 flex flex-col items-center shrink-0">
          <div className="w-full flex items-center justify-between">
            <button
              type="button"
              onClick={handleBack}
              aria-label="Retour aux notes"
              className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" strokeWidth={1.9} />
            </button>

            <h1 className="font-display text-[26px] font-semibold text-[var(--farhati-ink)] tracking-tight text-center leading-none">
              Ma note
            </h1>

            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                aria-label={
                  photo ? "Remplacer la photo" : "Ajouter une photo"
                }
                className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--farhati-forest)] hover:bg-white/60 transition-colors cursor-pointer"
              >
                <ImagePlus className="w-[20px] h-[20px]" strokeWidth={1.9} />
              </button>

              <button
                type="button"
                onClick={() => setConfirmDeleteOpen(true)}
                aria-label="Supprimer la note"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[var(--farhati-error)] hover:bg-white/60 transition-colors cursor-pointer"
              >
                <Trash2 className="w-[19px] h-[19px]" strokeWidth={1.9} />
              </button>
            </div>
          </div>

          <HeartDividerFlourish className="mt-1.5" />
        </header>

        {/* Cream Rounded Card Writing Surface */}
        <div className="relative z-10 flex-1 overflow-y-auto px-4 pt-2 pb-5 flex flex-col">
          <div className="flex-1 rounded-[24px] bg-[var(--farhati-cream)]/95 border border-[var(--farhati-card-border)] shadow-[0_10px_24px_-12px_rgba(120,74,80,0.22)] px-4 pt-4 pb-5 flex flex-col gap-3">
            <input
              ref={titleInputRef}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  bodyTextareaRef.current?.focus();
                }
              }}
              placeholder="Titre"
              aria-label="Titre de la note"
              autoFocus
              className="w-full bg-transparent font-display text-[25px] font-bold text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)]/60 focus:outline-none leading-tight pb-2 border-b border-[var(--farhati-card-border)]/70"
            />

            {photo && (
              <div className="relative w-full rounded-2xl overflow-hidden border border-[var(--farhati-card-border)] bg-white/70 shadow-xs shrink-0">
                <img
                  src={photo}
                  alt={title.trim() || "Photo jointe à la note"}
                  referrerPolicy="no-referrer"
                  className="w-full max-h-56 object-cover"
                />
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  aria-label="Retirer la photo"
                  className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-[#2B352C]/75 text-white flex items-center justify-center hover:bg-[#2B352C] transition-colors cursor-pointer shadow-sm"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <textarea
              ref={bodyTextareaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Écrivez votre note…"
              aria-label="Contenu de la note"
              className="flex-1 min-h-[240px] w-full resize-none bg-transparent text-[15.5px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)]/65 leading-relaxed focus:outline-none"
            />
          </div>
        </div>

        {/* Delete Confirmation Dialog */}
        {confirmDeleteOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Supprimer cette note ?"
            className="absolute inset-0 z-30 flex items-center justify-center bg-[#2B352C]/35 backdrop-blur-[2px] p-5"
            onClick={() => setConfirmDeleteOpen(false)}
          >
            <div
              className="w-full max-w-[310px] rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] p-5 shadow-xl text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="font-display text-[21px] font-bold text-[var(--farhati-ink)]">
                Supprimer cette note ?
              </h2>
              <p className="mt-1.5 text-[13px] text-[var(--farhati-ink-muted)] leading-relaxed">
                Cette action est définitive.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteOpen(false)}
                  className="h-10 rounded-full border border-[var(--farhati-card-border)] bg-white text-[13.5px] font-medium text-[var(--farhati-ink)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="h-10 rounded-full bg-[var(--farhati-error)] hover:opacity-90 text-[var(--farhati-on-primary)] text-[13.5px] font-medium cursor-pointer"
                >
                  Supprimer
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}

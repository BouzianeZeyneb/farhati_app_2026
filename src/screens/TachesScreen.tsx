import React, { useMemo, useState } from "react";
import {
  Calendar,
  Check,
  ChevronLeft,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import { useGentleReminder } from "../components/GentleReminderContext";
import type { RouteScreenProps } from "../routes";
import { type StoreTaskItem, useFarhatiStore } from "../store/farhatiStore";

type TaskFilter = "all" | "pending" | "done";

function formatTaskDueDate(raw: string): string {
  const clean = raw.trim();
  if (!clean) return "";
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(clean);
  if (isoMatch) {
    return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
  }
  const parsed = Date.parse(clean);
  if (!Number.isNaN(parsed)) {
    const d = new Date(parsed);
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const yyyy = d.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }
  return clean;
}

export function TachesScreen({ navigate }: RouteScreenProps) {
  const { data, addTask, updateTask, toggleTaskCompleted, deleteTask } =
    useFarhatiStore();
  const { triggerTaskReminderIfEligible, clearTaskReminder } =
    useGentleReminder();

  const [filter, setFilter] = useState<TaskFilter>("all");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Add modal state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDueDate, setNewDueDate] = useState("");
  const [addError, setAddError] = useState("");

  // Edit modal state
  const [editingTask, setEditingTask] = useState<StoreTaskItem | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDueDate, setEditDueDate] = useState("");
  const [editError, setEditError] = useState("");

  // Shared delete confirmation modal state
  const [deletingTask, setDeletingTask] = useState<StoreTaskItem | null>(null);

  // Quick calendar date modal state
  const [dateEditingTask, setDateEditingTask] = useState<StoreTaskItem | null>(
    null
  );
  const [quickDateValue, setQuickDateValue] = useState("");

  const filteredTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    return data.taches.filter((task) => {
      if (filter === "pending" && task.completed) return false;
      if (filter === "done" && !task.completed) return false;
      if (
        normalizedQuery &&
        !task.title.toLowerCase().includes(normalizedQuery)
      ) {
        return false;
      }
      return true;
    });
  }, [data.taches, filter, searchQuery]);

  const openAddSheet = () => {
    setNewTitle("");
    setNewDueDate("");
    setAddError("");
    setIsAddOpen(true);
  };

  const handleSaveNewTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTitle.trim();
    if (!trimmed) {
      setAddError("Veuillez saisir un titre pour la tâche.");
      return;
    }
    const cleanDueDate = newDueDate.trim();
    addTask({
      title: trimmed,
      dueDate: cleanDueDate,
      category: "trousseau",
      completed: false,
    });
    setIsAddOpen(false);
    setNewTitle("");
    setNewDueDate("");
    setAddError("");
    triggerTaskReminderIfEligible({
      title: trimmed,
      dueDate: cleanDueDate,
      completed: false,
    });
  };

  const openEditSheet = (task: StoreTaskItem) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDueDate(task.dueDate || "");
    setEditError("");
  };

  const handleSaveEditedTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;
    const trimmed = editTitle.trim();
    if (!trimmed) {
      setEditError("Veuillez saisir un titre pour la tâche.");
      return;
    }
    const cleanDueDate = editDueDate.trim();
    const isCompleted = editingTask.completed;
    updateTask(editingTask.id, {
      title: trimmed,
      dueDate: cleanDueDate,
    });
    setEditingTask(null);
    triggerTaskReminderIfEligible({
      title: trimmed,
      dueDate: cleanDueDate,
      completed: isCompleted,
    });
  };

  const handleConfirmDeleteTask = () => {
    if (!deletingTask) return;
    const target = deletingTask;
    deleteTask(target.id);
    clearTaskReminder(target.title);
    setDeletingTask(null);
    if (editingTask?.id === target.id) {
      setEditingTask(null);
    }
    if (dateEditingTask?.id === target.id) {
      setDateEditingTask(null);
    }
  };

  const openDatePickerSheet = (task: StoreTaskItem) => {
    setDateEditingTask(task);
    setQuickDateValue(task.dueDate || "");
  };

  const handleSaveQuickDate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dateEditingTask) return;
    const cleanDueDate = quickDateValue.trim();
    const taskTitle = dateEditingTask.title;
    const isCompleted = dateEditingTask.completed;
    updateTask(dateEditingTask.id, { dueDate: cleanDueDate });
    setDateEditingTask(null);
    triggerTaskReminderIfEligible({
      title: taskTitle,
      dueDate: cleanDueDate,
      completed: isCompleted,
    });
  };

  const handleClearQuickDate = () => {
    if (!dateEditingTask) return;
    updateTask(dateEditingTask.id, { dueDate: "" });
    setDateEditingTask(null);
  };

  const toggleSearch = () => {
    setSearchOpen((prev) => {
      if (prev) setSearchQuery("");
      return !prev;
    });
  };

  return (
    <div className="relative grow shrink-0 min-h-full flex flex-col justify-between gap-3.5 pb-2">
      <FloralDecor variant="blush-shell" />

      {/* Top Section: Header + Filter Pills + Task List Card */}
      <div className="relative z-10 flex flex-col gap-3.5">
        {/* Header: Back to accueil | Title | Search icon */}
        <header className="flex items-center justify-between pt-0.5">
          <button
            type="button"
            onClick={() => navigate("accueil")}
            aria-label="Retour à l'accueil"
            className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-6 h-6" strokeWidth={1.9} />
          </button>

          <h1 className="font-display text-[23px] font-bold text-[var(--farhati-ink)] tracking-tight text-center">
            Mes tâches
          </h1>

          <button
            type="button"
            onClick={toggleSearch}
            aria-label={
              searchOpen ? "Fermer la recherche" : "Rechercher une tâche"
            }
            aria-expanded={searchOpen}
            className={`w-10 h-10 -mr-1 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
              searchOpen
                ? "bg-[var(--farhati-forest)] text-[var(--farhati-on-primary)]"
                : "text-[var(--farhati-ink)] hover:bg-white/60"
            }`}
          >
            <Search className="w-[19px] h-[19px]" strokeWidth={1.9} />
          </button>
        </header>

        {/* Expandable Search Input */}
        {searchOpen && (
          <div className="farhati-blush-card px-3.5 py-2 flex items-center gap-2">
            <Search className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher par titre..."
              aria-label="Filtrer les tâches par titre"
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

        {/* Filter Pills: Toutes | À faire | Terminées */}
        <div
          role="tablist"
          aria-label="Filtrer les tâches"
          className="grid grid-cols-3 gap-2.5"
        >
          {(
            [
              { id: "all", label: "Toutes" },
              { id: "pending", label: "À faire" },
              { id: "done", label: "Terminées" },
            ] as const
          ).map((tab) => {
            const isActive = filter === tab.id;
            return (
              <div
                key={tab.id}
                className="rounded-full p-1 bg-[#FFF9F9]/75 border border-[var(--farhati-card-border)] shadow-[0_6px_14px_-10px_rgba(120,76,82,0.22)]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(tab.id)}
                  className={`w-full h-9 rounded-full text-[13px] font-medium transition-all cursor-pointer ${
                    isActive
                      ? "bg-[var(--farhati-forest)] text-[var(--farhati-on-primary)] shadow-xs"
                      : "bg-transparent text-[var(--farhati-ink)] hover:bg-[var(--farhati-blush-soft)]/70"
                  }`}
                >
                  {tab.label}
                </button>
              </div>
            );
          })}
        </div>

        {/* Tasks List Card */}
        <section
          aria-label="Liste des tâches"
          className="farhati-blush-card overflow-hidden"
        >
          {filteredTasks.length > 0 ? (
            <ul className="divide-y divide-[var(--farhati-card-border)]/70">
              {filteredTasks.map((task) => {
                const formattedDate = formatTaskDueDate(task.dueDate);
                return (
                  <li
                    key={task.id}
                    className="px-3.5 py-3 flex items-center gap-3 hover:bg-[#FFFDFD]/60 transition-colors"
                  >
                    {/* Check circle */}
                    <button
                      type="button"
                      onClick={() => toggleTaskCompleted(task.id)}
                      aria-label={
                        task.completed
                          ? `Marquer "${task.title}" comme à faire`
                          : `Marquer "${task.title}" comme terminée`
                      }
                      aria-pressed={task.completed}
                      className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-all cursor-pointer ${
                        task.completed
                          ? "bg-[var(--farhati-success)] border border-[var(--farhati-success)] text-[var(--farhati-on-primary)] shadow-xs"
                          : "bg-white/90 border border-[var(--farhati-card-border)] hover:border-[var(--farhati-forest)]"
                      }`}
                    >
                      {task.completed && (
                        <Check className="w-3.5 h-3.5" strokeWidth={2.6} />
                      )}
                    </button>

                    {/* Task title + optional due date (clickable to edit/delete) */}
                    <button
                      type="button"
                      onClick={() => openEditSheet(task)}
                      className="flex-1 min-w-0 text-left cursor-pointer group"
                    >
                      <span
                        className={`block text-[14.5px] leading-snug transition-colors ${
                          task.completed
                            ? "line-through text-[var(--farhati-ink-muted)] font-normal"
                            : "text-[var(--farhati-ink)] font-medium group-hover:text-[var(--farhati-forest)]"
                        }`}
                      >
                        {task.title}
                      </span>
                      {formattedDate && (
                        <span className="block text-[11.5px] text-[var(--farhati-ink-muted)] mt-0.5 tabular-nums">
                          Échéance : {formattedDate}
                        </span>
                      )}
                    </button>

                    {/* Action icons: Calendar + Trash */}
                    <div className="flex items-center gap-0.5 shrink-0 -mr-1">
                      <button
                        type="button"
                        onClick={() => openDatePickerSheet(task)}
                        aria-label={`Modifier la date limite de "${task.title}"`}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors shrink-0 cursor-pointer ${
                          formattedDate
                            ? "text-[var(--farhati-forest)] bg-[var(--farhati-sage-soft)]/50 hover:bg-[var(--farhati-sage-soft)]"
                            : "text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)]"
                        }`}
                      >
                        <Calendar className="w-[17px] h-[17px]" strokeWidth={1.8} />
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingTask(task)}
                        aria-label={`Supprimer "${task.title}"`}
                        className="w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[var(--farhati-error)] hover:bg-[var(--farhati-error)]/10 active:scale-95 transition-all shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-[17px] h-[17px]" strokeWidth={1.85} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="px-5 py-10 text-center flex flex-col items-center justify-center gap-2">
              {data.taches.length === 0 ? (
                <>
                  <p className="text-[15px] font-semibold text-[var(--farhati-ink)]">
                    Aucune tâche pour le moment
                  </p>
                  <p className="text-[13px] text-[var(--farhati-ink-muted)] max-w-[240px] leading-relaxed">
                    Ajoutez votre première étape pour organiser sereinement
                    chaque préparatif de votre mariage.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-[14.5px] font-semibold text-[var(--farhati-ink)]">
                    Aucune tâche correspondante
                  </p>
                  <p className="text-[12.5px] text-[var(--farhati-ink-muted)]">
                    Modifiez votre filtre ou votre recherche pour voir vos
                    tâches.
                  </p>
                </>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Bottom Primary Button: + Ajouter une tâche */}
      <div className="relative z-10 flex justify-center pt-1 pb-1">
        <button
          type="button"
          onClick={openAddSheet}
          className="farhati-btn-primary h-[48px] px-8 text-[15px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2.2} />
          <span>Ajouter une tâche</span>
        </button>
      </div>

      {/* Bottom Sheet: Ajouter une tâche */}
      {isAddOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Ajouter une tâche"
          className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-[#2B352C]/35 backdrop-blur-[2px] sm:p-4"
          onClick={() => setIsAddOpen(false)}
        >
          <div
            className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-[0_-18px_40px_-14px_rgba(45,66,42,0.25)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3.5" />
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="font-display text-[21px] font-bold text-[var(--farhati-ink)]">
                Nouvelle tâche
              </h2>
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                aria-label="Fermer"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveNewTask} className="flex flex-col gap-3.5">
              <div>
                <label
                  htmlFor="new-task-title"
                  className="block text-[12.5px] font-semibold text-[var(--farhati-ink)] mb-1.5"
                >
                  Titre de la tâche *
                </label>
                <input
                  id="new-task-title"
                  type="text"
                  value={newTitle}
                  onChange={(e) => {
                    setNewTitle(e.target.value);
                    if (addError) setAddError("");
                  }}
                  placeholder="Ex : Réserver la salle de réception"
                  autoFocus
                  className="w-full h-11 px-3.5 rounded-2xl bg-[var(--farhati-blush-soft)]/50 border border-[var(--farhati-card-border)] text-[14px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none focus:border-[var(--farhati-forest)]"
                />
                {addError && (
                  <p className="mt-1.5 text-[12px] font-medium text-[var(--farhati-error)]">
                    {addError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="new-task-date"
                  className="block text-[12.5px] font-semibold text-[var(--farhati-ink)] mb-1.5"
                >
                  Date limite (facultative)
                </label>
                <input
                  id="new-task-date"
                  type="date"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-2xl bg-[var(--farhati-blush-soft)]/50 border border-[var(--farhati-card-border)] text-[14px] text-[var(--farhati-ink)] focus:outline-none focus:border-[var(--farhati-forest)]"
                />
              </div>

              <button
                type="submit"
                className="farhati-btn-primary h-11 w-full text-[14.5px] font-medium mt-1 cursor-pointer"
              >
                Enregistrer
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Bottom Sheet: Modifier / Supprimer une tâche */}
      {editingTask && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Modifier la tâche"
          className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-[#2B352C]/35 backdrop-blur-[2px] sm:p-4"
          onClick={() => setEditingTask(null)}
        >
          <div
            className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-[0_-18px_40px_-14px_rgba(45,66,42,0.25)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3.5" />
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="font-display text-[21px] font-bold text-[var(--farhati-ink)]">
                Modifier la tâche
              </h2>
              <button
                type="button"
                onClick={() => setEditingTask(null)}
                aria-label="Fermer"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveEditedTask}
              className="flex flex-col gap-3.5"
            >
              <div>
                <label
                  htmlFor="edit-task-title"
                  className="block text-[12.5px] font-semibold text-[var(--farhati-ink)] mb-1.5"
                >
                  Titre de la tâche *
                </label>
                <input
                  id="edit-task-title"
                  type="text"
                  value={editTitle}
                  onChange={(e) => {
                    setEditTitle(e.target.value);
                    if (editError) setEditError("");
                  }}
                  className="w-full h-11 px-3.5 rounded-2xl bg-[var(--farhati-blush-soft)]/50 border border-[var(--farhati-card-border)] text-[14px] text-[var(--farhati-ink)] focus:outline-none focus:border-[var(--farhati-forest)]"
                />
                {editError && (
                  <p className="mt-1.5 text-[12px] font-medium text-[var(--farhati-error)]">
                    {editError}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="edit-task-date"
                  className="block text-[12.5px] font-semibold text-[var(--farhati-ink)] mb-1.5"
                >
                  Date limite
                </label>
                <input
                  id="edit-task-date"
                  type="date"
                  value={editDueDate}
                  onChange={(e) => setEditDueDate(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-2xl bg-[var(--farhati-blush-soft)]/50 border border-[var(--farhati-card-border)] text-[14px] text-[var(--farhati-ink)] focus:outline-none focus:border-[var(--farhati-forest)]"
                />
              </div>

              <button
                type="submit"
                className="farhati-btn-primary h-11 w-full text-[14.5px] font-medium cursor-pointer"
              >
                Enregistrer
              </button>

              <button
                type="button"
                onClick={() => setDeletingTask(editingTask)}
                className="h-10 w-full rounded-full border border-[var(--farhati-error)]/40 text-[var(--farhati-error)] text-[13.5px] font-medium inline-flex items-center justify-center gap-1.5 hover:bg-[var(--farhati-error)]/10 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Supprimer la tâche</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Bottom Sheet: Sélecteur rapide de date limite */}
      {dateEditingTask && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Date limite de la tâche"
          className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-[#2B352C]/35 backdrop-blur-[2px] sm:p-4"
          onClick={() => setDateEditingTask(null)}
        >
          <div
            className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-[0_-18px_40px_-14px_rgba(45,66,42,0.25)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3.5" />
            <div className="flex items-center justify-between mb-3">
              <div className="min-w-0 pr-2">
                <h2 className="font-display text-[20px] font-bold text-[var(--farhati-ink)]">
                  Date limite
                </h2>
                <p className="text-[12.5px] text-[var(--farhati-ink-muted)] truncate">
                  {dateEditingTask.title}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDateEditingTask(null)}
                aria-label="Fermer"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSaveQuickDate}
              className="flex flex-col gap-3.5"
            >
              <input
                type="date"
                value={quickDateValue}
                onChange={(e) => setQuickDateValue(e.target.value)}
                aria-label="Choisir la date limite"
                className="w-full h-11 px-3.5 rounded-2xl bg-[var(--farhati-blush-soft)]/50 border border-[var(--farhati-blush-border)] text-[14px] text-[var(--farhati-ink)] focus:outline-none focus:border-[var(--farhati-forest)]"
              />

              <div className="flex flex-col gap-2">
                <button
                  type="submit"
                  className="farhati-btn-primary h-11 w-full text-[14.5px] font-medium cursor-pointer"
                >
                  Enregistrer
                </button>
                {dateEditingTask.dueDate && (
                  <button
                    type="button"
                    onClick={handleClearQuickDate}
                    className="h-9 w-full rounded-full border border-[var(--farhati-blush-border)] text-[13px] font-medium text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
                  >
                    Retirer la date
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirmation Dialog: Supprimer cette tâche ? */}
      {deletingTask && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Supprimer cette tâche ?"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B352C]/40 backdrop-blur-[2px] p-5"
          onClick={() => setDeletingTask(null)}
        >
          <div
            className="w-full max-w-[320px] rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] p-5 shadow-xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-[22px] font-bold text-[var(--farhati-ink)]">
              Supprimer cette tâche ?
            </h2>
            <p className="mt-1.5 text-[14px] font-medium text-[var(--farhati-ink-muted)] break-words">
              {deletingTask.title}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingTask(null)}
                className="h-10 rounded-full border border-[var(--farhati-card-border)] bg-white text-[13.5px] font-medium text-[var(--farhati-ink)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteTask}
                className="h-10 rounded-full bg-[var(--farhati-error)] hover:opacity-90 text-[var(--farhati-on-primary)] text-[13.5px] font-medium cursor-pointer"
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

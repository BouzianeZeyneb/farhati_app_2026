import React, { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  Heart,
  Lightbulb,
  MapPin,
  MessageSquare,
  Pencil,
  Plus,
  Share2,
  SlidersHorizontal,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { CollabCommentsThread } from "../../components/CollabCommentsThread";
import {
  FarhatiBlushHeader,
  FarhatiBlushIconButton,
  FarhatiBlushSurface,
} from "../../components/FarhatiBlushUI";
import { Modal } from "../../components/Modal";
import { useCollaboration } from "../../store/collaborationContext";
import type {
  CollabSharedEvent,
  CollabSharedTask,
  CollabSharedTrousseauItem,
  CollabTaskSubtask,
  TaskPriority,
  TaskStatus,
  TrousseauReactionType,
} from "../../types/collaboration";
import { getReactionMeta, getTrousseauItemImage } from "../member/memberHelpers";

const PRIORITY_LABEL: Record<TaskPriority, string> = {
  low: "Basse",
  medium: "Normale",
  high: "Prioritaire",
};

const STATUS_LABEL: Record<TaskStatus, string> = {
  todo: "À faire",
  in_progress: "En cours",
  waiting: "En attente",
  done: "Terminée",
};

const TROUSSEAU_CATEGORY_OPTIONS = [
  "Robes et tenues",
  "Abayas et vêtements",
  "Hijabs",
  "Chaussures",
  "Sacs",
  "Bijoux et accessoires",
  "Beauté et soins",
  "Décoration et articles pour la maison",
];

/* =========================================================================
   Shared Space 1: Tâches & Missions partagées
   ========================================================================= */
export function CollabSharedTasksView({
  onBack,
  initialTaskId,
}: {
  onBack: () => void;
  initialTaskId?: string;
}) {
  const {
    user,
    snapshot,
    addTask,
    toggleTask,
    updateTask,
    deleteTask,
    error,
    clearError,
  } = useCollaboration();

  const [filter, setFilter] = useState<"all" | "assigned" | "active" | "done">(
    "all"
  );
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(
    initialTaskId || null
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CollabSharedTask | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("2026-06-20");
  const [category, setCategory] = useState("Préparatifs");
  const [priority, setPriority] = useState<TaskPriority>("medium");
  const [status, setStatus] = useState<TaskStatus>("todo");
  const [assigneeUserId, setAssigneeUserId] = useState("");
  const [draftSubtasks, setDraftSubtasks] = useState<CollabTaskSubtask[]>([]);
  const [newDraftSubtask, setNewDraftSubtask] = useState("");
  const [detailNewSubtask, setDetailNewSubtask] = useState("");

  useEffect(() => {
    if (initialTaskId) setSelectedTaskId(initialTaskId);
  }, [initialTaskId]);

  if (!snapshot) return null;
  const isOwner = snapshot.space.isOwner;
  const perms = snapshot.space.myPermissions;
  const canView = isOwner || perms.viewTasks || perms.viewAssignedTasks;
  const canAdd = isOwner || perms.addTasks;
  const canEdit = isOwner || perms.editTasks;
  const canDelete = isOwner || perms.deleteTasks;
  const canCommentTasks = isOwner || perms.commentTasks;

  const activeMembers = snapshot.members.filter((m) => m.status === "active");
  const selectedTask = selectedTaskId
    ? snapshot.tasks.find((t) => t.id === selectedTaskId) || null
    : null;

  const filteredTasks = snapshot.tasks.filter((t) => {
    if (filter === "assigned") return Boolean(t.assigneeUserId);
    if (filter === "active") return !t.completed;
    if (filter === "done") return t.completed;
    return true;
  });

  const openAdd = () => {
    setEditing(null);
    setTitle("");
    setDescription("");
    setDueDate("2026-06-20");
    setCategory("Préparatifs");
    setPriority("medium");
    setStatus("todo");
    setAssigneeUserId("");
    setDraftSubtasks([]);
    setNewDraftSubtask("");
    setModalOpen(true);
  };

  const openEdit = (t: CollabSharedTask) => {
    setEditing(t);
    setTitle(t.title);
    setDescription(t.description || "");
    setDueDate(t.dueDate);
    setCategory(t.category);
    setPriority(t.priority || "medium");
    setStatus(t.status || (t.completed ? "done" : "todo"));
    setAssigneeUserId(t.assigneeUserId || "");
    setDraftSubtasks(t.subtasks ? [...t.subtasks] : []);
    setNewDraftSubtask("");
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    clearError();
    const ok = editing
      ? await updateTask(editing.id, {
          title: title.trim(),
          description: description.trim() || undefined,
          dueDate,
          category,
          priority,
          status,
          assigneeUserId,
          subtasks: draftSubtasks,
        })
      : await addTask({
          title: title.trim(),
          description: description.trim() || undefined,
          dueDate,
          category,
          priority,
          status,
          assigneeUserId: assigneeUserId || undefined,
          subtasks: draftSubtasks,
        });
    if (ok) setModalOpen(false);
  };

  if (selectedTask) {
    const isAssignedToMe = Boolean(
      user && selectedTask.assigneeUserId === user.id
    );
    const canUpdateThis =
      canEdit || (perms.updateAssignedTasks && isAssignedToMe);
    const subtasks = selectedTask.subtasks || [];
    const progress =
      typeof selectedTask.progress === "number"
        ? selectedTask.progress
        : selectedTask.completed
          ? 100
          : 0;
    const taskStatus: TaskStatus =
      selectedTask.status || (selectedTask.completed ? "done" : "todo");

    const toggleSubtask = async (subId: string) => {
      if (!canUpdateThis) return;
      const next = subtasks.map((st) =>
        st.id === subId ? { ...st, done: !st.done } : st
      );
      await updateTask(selectedTask.id, { subtasks: next });
    };

    const handleAddSubtaskDetail = async () => {
      const clean = detailNewSubtask.trim();
      if (!clean || !canUpdateThis) return;
      const next: CollabTaskSubtask[] = [
        ...subtasks,
        { id: `sub-${Date.now()}`, title: clean, done: false },
      ];
      const ok = await updateTask(selectedTask.id, { subtasks: next });
      if (ok) setDetailNewSubtask("");
    };

    return (
      <FarhatiBlushSurface>
        <div className="space-y-4">
          <FarhatiBlushHeader
            title="Détails de la mission"
            onBack={() => setSelectedTaskId(null)}
            rightSlot={
              canEdit ? (
                <FarhatiBlushIconButton
                  onClick={() => openEdit(selectedTask)}
                  ariaLabel="Modifier la mission"
                >
                  <Pencil className="w-4 h-4" />
                </FarhatiBlushIconButton>
              ) : undefined
            }
          />

          {error && (
            <div className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-xs text-[#9B3B46]">
              {error}
            </div>
          )}

          <div className="farhati-blush-card p-4 space-y-3">
            <div className="text-[11px] text-[#7A9175] flex flex-wrap items-center gap-1.5">
              <span>{selectedTask.category}</span>
              <span aria-hidden="true">·</span>
              <span>Échéance {selectedTask.dueDate}</span>
              <span aria-hidden="true">·</span>
              <span>
                Priorité {PRIORITY_LABEL[selectedTask.priority || "medium"]}
              </span>
            </div>

            <h2 className="text-lg font-bold text-[#222D23]">
              {selectedTask.title}
            </h2>

            {selectedTask.description && (
              <p className="text-xs text-[#4E5A4E] leading-relaxed">
                {selectedTask.description}
              </p>
            )}

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#334A34]">
                  Avancement · {STATUS_LABEL[taskStatus]}
                </span>
                <span className="font-semibold text-[#5A6559] tabular-nums">
                  {progress}%
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#EFE6DA] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#334A34]"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            <div className="text-xs text-[#5A6559] pt-1 space-y-1 border-t border-[#F0E6DC]">
              <div>
                Responsable :{" "}
                <strong className="text-[#222D23]">
                  {selectedTask.assigneeName || "Non assignée"}
                </strong>
                {selectedTask.assigneeName && (
                  <span className="text-[11px] text-[#7A9175]">
                    {" "}
                    {selectedTask.assignmentAccepted
                      ? "(Acceptée)"
                      : "(En attente)"}
                  </span>
                )}
              </div>
              <div>
                Créée par {selectedTask.createdBy}
                {selectedTask.updatedBy
                  ? ` · Modifiée par ${selectedTask.updatedBy}`
                  : ""}
                {selectedTask.completedBy
                  ? ` · Terminée par ${selectedTask.completedBy}`
                  : ""}
              </div>
            </div>

            {isAssignedToMe &&
              !selectedTask.assignmentAccepted &&
              canUpdateThis && (
                <button
                  type="button"
                  onClick={() =>
                    void updateTask(selectedTask.id, {
                      assignmentAccepted: true,
                    })
                  }
                  className="w-full min-h-[44px] rounded-full bg-[#334A34] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <UserCheck className="w-4 h-4" />
                  <span>Accepter cette mission</span>
                </button>
              )}

            {canUpdateThis && (
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {(["todo", "in_progress", "waiting", "done"] as const).map(
                  (st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() =>
                        void updateTask(selectedTask.id, { status: st })
                      }
                      className={`min-h-[38px] px-1.5 rounded-xl text-[10.5px] font-semibold border whitespace-nowrap cursor-pointer ${
                        taskStatus === st
                          ? "bg-[#334A34] border-[#334A34] text-white"
                          : "bg-[#FAF6EF] border-[#DFD4C3] text-[#4E5A4E]"
                      }`}
                    >
                      {STATUS_LABEL[st]}
                    </button>
                  )
                )}
              </div>
            )}
          </div>

          {/* Subtasks Checklist */}
          <div className="rounded-[20px] bg-[#FFFDF9] border border-[#EADAD3] p-4 space-y-2.5">
            <div className="text-xs font-bold text-[#222D23]">
              Sous-tâches ({subtasks.filter((s) => s.done).length}/
              {subtasks.length})
            </div>

            {subtasks.length === 0 ? (
              <p className="text-xs text-[#6A7468]">
                Aucune sous-tâche définie pour cette mission.
              </p>
            ) : (
              <div className="divide-y divide-[#F0E6DC]">
                {subtasks.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    disabled={!canUpdateThis}
                    onClick={() => void toggleSubtask(st.id)}
                    className={`w-full py-2.5 flex items-center gap-2.5 text-start ${
                      canUpdateThis ? "cursor-pointer" : "cursor-default"
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 ${
                        st.done
                          ? "bg-[#334A34] border-[#334A34] text-white"
                          : "border-[#9AA897] bg-white"
                      }`}
                    >
                      {st.done && <Check className="w-3.5 h-3.5" />}
                    </span>
                    <span
                      className={`text-xs ${
                        st.done
                          ? "line-through text-[#8B9288]"
                          : "text-[#222D23]"
                      }`}
                    >
                      {st.title}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {canUpdateThis && (
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  value={detailNewSubtask}
                  onChange={(e) => setDetailNewSubtask(e.target.value)}
                  placeholder="Ajouter une étape..."
                  className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
                />
                <button
                  type="button"
                  onClick={() => void handleAddSubtaskDetail()}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#334A34] text-white text-xs font-semibold cursor-pointer"
                >
                  Ajouter
                </button>
              </div>
            )}
          </div>

          <CollabCommentsThread
            targetType="task"
            targetId={selectedTask.id}
            canComment={canCommentTasks}
            title="Échanges sur la mission"
          />
        </div>
      </FarhatiBlushSurface>
    );
  }

  return (
    <FarhatiBlushSurface>
      <div className="space-y-4">
        <FarhatiBlushHeader
          title="Tâches & Missions"
          onBack={onBack}
          rightSlot={
            canAdd ? (
              <button
                type="button"
                onClick={openAdd}
                aria-label="Ajouter une tâche"
                className="w-10 h-10 rounded-full bg-[var(--farhati-forest)] text-white flex items-center justify-center shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            ) : undefined
          }
        />

        {canView && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {(
              [
                { id: "all", label: "Toutes" },
                { id: "assigned", label: "Assignées" },
                { id: "active", label: "En cours" },
                { id: "done", label: "Terminées" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold border whitespace-nowrap cursor-pointer ${
                  filter === f.id
                    ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)] text-white shadow-xs"
                    : "bg-[var(--farhati-blush-card-soft)] border-[var(--farhati-blush-border)] text-[var(--farhati-ink-muted)]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        )}

        {error && (
          <div className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-xs text-[#9B3B46]">
            {error}
          </div>
        )}

        {!canView ? (
          <div className="farhati-blush-card p-6 text-center text-xs text-[var(--farhati-ink-muted)]">
            La mariée ne vous a pas encore donné accès aux tâches partagées.
          </div>
        ) : (
          <div className="farhati-blush-card divide-y divide-[#F1DCDC] overflow-hidden">
            {filteredTasks.length === 0 ? (
              <div className="p-8 text-center text-xs text-[#6A7468]">
                Aucune mission dans cette vue.
              </div>
            ) : (
              filteredTasks.map((task) => {
                const isMine = Boolean(user && task.assigneeUserId === user.id);
                const canToggle =
                  canEdit || (perms.updateAssignedTasks && isMine);
                const commentCount = (snapshot.comments || []).filter(
                  (c) => c.targetType === "task" && c.targetId === task.id
                ).length;

                return (
                  <div
                    key={task.id}
                    className="px-4 py-3 flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      disabled={!canToggle}
                      onClick={() => void toggleTask(task.id, !task.completed)}
                      aria-label={
                        task.completed ? "Marquer non terminée" : "Terminer"
                      }
                      className={`w-8 h-8 flex items-center justify-center shrink-0 ${
                        canToggle ? "cursor-pointer" : "cursor-default"
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                          task.completed
                            ? "bg-[#334A34] border-[#334A34] text-white"
                            : "border-[#9AA897] bg-white"
                        }`}
                      >
                        {task.completed && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedTaskId(task.id)}
                      className="min-w-0 flex-1 text-start cursor-pointer"
                    >
                      <div
                        className={`text-sm font-medium truncate ${
                          task.completed
                            ? "line-through text-[#8B9288]"
                            : "text-[#222D23]"
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="text-[11px] text-[#7A9175] truncate">
                        {task.dueDate} · {task.category}
                        {task.assigneeName
                          ? ` · Assignée à ${task.assigneeName}`
                          : ""}
                        {commentCount > 0 ? ` · ${commentCount} avis` : ""}
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      {canEdit && (
                        <button
                          type="button"
                          onClick={() => openEdit(task)}
                          aria-label="Modifier"
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[#5A6559] hover:bg-[#F3ECE0] cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => void deleteTask(task.id)}
                          aria-label="Supprimer"
                          className="w-8 h-8 rounded-full flex items-center justify-center text-[#9B3B46] hover:bg-[#FDF2F2] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedTaskId(task.id)}
                        aria-label="Détails"
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[#7A9175] cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Modifier la mission" : "Nouvelle mission partagée"}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Intitulé
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex : Confirmer le traiteur"
              className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Description (facultative)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1">
                Échéance
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1">
                Catégorie
              </label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1">
                Priorité
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full min-h-[44px] px-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
              >
                <option value="low">Basse</option>
                <option value="medium">Normale</option>
                <option value="high">Prioritaire</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1">
                Assigner à
              </label>
              <select
                value={assigneeUserId}
                onChange={(e) => setAssigneeUserId(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
              >
                <option value="">Toute l&apos;équipe</option>
                {activeMembers.map((m) => (
                  <option key={m.id} value={m.userId}>
                    {m.name} ({m.relation})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FAF6EF] border border-[#E7DCD0] p-3 space-y-2">
            <div className="text-xs font-semibold text-[#334A34]">
              Sous-tâches ({draftSubtasks.length})
            </div>
            {draftSubtasks.map((st, idx) => (
              <div
                key={st.id}
                className="flex items-center justify-between gap-2 text-xs bg-white rounded-xl px-2.5 py-1.5 border border-[#E7DCD0]"
              >
                <span className="truncate">{st.title}</span>
                <button
                  type="button"
                  onClick={() =>
                    setDraftSubtasks((prev) => prev.filter((_, i) => i !== idx))
                  }
                  className="text-[#9B3B46] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newDraftSubtask}
                onChange={(e) => setNewDraftSubtask(e.target.value)}
                placeholder="Ajouter une sous-tâche..."
                className="flex-1 min-h-[38px] px-3 rounded-xl bg-white border border-[#DFD4C3] text-xs"
              />
              <button
                type="button"
                onClick={() => {
                  const clean = newDraftSubtask.trim();
                  if (!clean) return;
                  setDraftSubtasks((prev) => [
                    ...prev,
                    { id: `sub-${Date.now()}-${prev.length}`, title: clean, done: false },
                  ]);
                  setNewDraftSubtask("");
                }}
                className="min-h-[38px] px-3 rounded-xl bg-[#EEF3EC] text-[#334A34] text-xs font-semibold cursor-pointer"
              >
                + Ajouter
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[40px] px-4 rounded-full border border-[#DFD4C3] text-xs cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[40px] px-5 rounded-full bg-[#334A34] text-white text-xs font-semibold cursor-pointer"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </Modal>
    </FarhatiBlushSurface>
  );
}

/* =========================================================================
   Shared Space 2: Trousseau partagé & Visibilité sélective
   ========================================================================= */
export function CollabSharedTrousseauView({
  onBack,
  initialItemId,
  initialTab = "items",
}: {
  onBack: () => void;
  initialItemId?: string;
  initialTab?: "items" | "suggestions";
}) {
  const {
    snapshot,
    addTrousseauItem,
    updateTrousseauItem,
    deleteTrousseauItem,
    respondTrousseauSuggestion,
    updateHiddenTrousseauCategories,
    addTrousseauReview,
    error,
    clearError,
  } = useCollaboration();

  const [tab, setTab] = useState<"items" | "suggestions">(initialTab);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(
    initialItemId || null
  );
  const [categoriesModalOpen, setCategoriesModalOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CollabSharedTrousseauItem | null>(
    null
  );

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [categoryLabel, setCategoryLabel] = useState("Robes et tenues");
  const [quantity, setQuantity] = useState(1);
  const [priceDA, setPriceDA] = useState(5000);
  const [notes, setNotes] = useState("");
  const [visibleToMembers, setVisibleToMembers] = useState(true);
  const [visibleMemberIds, setVisibleMemberIds] = useState<string[]>([]);
  const [showPriceToMembers, setShowPriceToMembers] = useState(true);
  const [showStatusToMembers, setShowStatusToMembers] = useState(true);
  const [allowComments, setAllowComments] = useState(true);
  const [allowSuggestions, setAllowSuggestions] = useState(true);
  const [allowEditing, setAllowEditing] = useState(true);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  const [reviewReaction, setReviewReaction] =
    useState<TrousseauReactionType>("adore");
  const [reviewText, setReviewText] = useState("");

  useEffect(() => {
    if (initialItemId) setSelectedItemId(initialItemId);
  }, [initialItemId]);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const nonOwnerMembers = useMemo(
    () =>
      (snapshot?.members || []).filter(
        (m) => m.role !== "owner" && m.status === "active"
      ),
    [snapshot?.members]
  );

  if (!snapshot) return null;
  const isOwner = snapshot.space.isOwner;
  const perms = snapshot.space.myPermissions;
  const canView = isOwner || perms.viewTrousseau;
  const canAdd = isOwner || perms.addTrousseau;
  const canEdit = isOwner || perms.editTrousseau;
  const canDelete = isOwner || perms.deleteTrousseau;
  const hiddenCategories = snapshot.settings.hiddenTrousseauCategories || [];

  const allCategoryNames = Array.from(
    new Set([
      ...TROUSSEAU_CATEGORY_OPTIONS,
      ...snapshot.trousseau.map((i) => i.categoryLabel),
    ])
  );

  const pendingSuggestions = (snapshot.suggestions || []).filter(
    (s) => s.status === "pending"
  );
  const selectedItem = selectedItemId
    ? snapshot.trousseau.find((i) => i.id === selectedItemId) || null
    : null;

  const openAdd = () => {
    setEditing(null);
    setName("");
    setDescription("");
    setCategoryLabel("Robes et tenues");
    setQuantity(1);
    setPriceDA(5000);
    setNotes("");
    setVisibleToMembers(true);
    setVisibleMemberIds([]);
    setShowPriceToMembers(true);
    setShowStatusToMembers(true);
    setAllowComments(true);
    setAllowSuggestions(true);
    setAllowEditing(true);
    setModalOpen(true);
  };

  const openEdit = (item: CollabSharedTrousseauItem) => {
    setEditing(item);
    setName(item.name);
    setDescription(item.description || "");
    setCategoryLabel(item.categoryLabel);
    setQuantity(item.quantity);
    setPriceDA(item.priceDA);
    setNotes(item.notes || "");
    setVisibleToMembers(item.visibleToMembers !== false);
    setVisibleMemberIds(
      Array.isArray(item.visibleMemberIds) ? [...item.visibleMemberIds] : []
    );
    setShowPriceToMembers(item.showPriceToMembers !== false);
    setShowStatusToMembers(item.showStatusToMembers !== false);
    setAllowComments(item.allowComments !== false);
    setAllowSuggestions(item.allowSuggestions !== false);
    setAllowEditing(item.allowEditing !== false);
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    clearError();
    const ownerFields = isOwner
      ? {
          visibleToMembers,
          visibleMemberIds,
          showPriceToMembers,
          showStatusToMembers,
          allowComments,
          allowSuggestions,
          allowEditing,
        }
      : {};
    const ok = editing
      ? await updateTrousseauItem(editing.id, {
          name: name.trim(),
          description: description.trim() || undefined,
          categoryLabel,
          quantity: Math.max(1, Number(quantity) || 1),
          priceDA: Math.max(0, Number(priceDA) || 0),
          notes,
          ...ownerFields,
        })
      : await addTrousseauItem({
          name: name.trim(),
          description: description.trim() || undefined,
          categoryLabel,
          quantity: Math.max(1, Number(quantity) || 1),
          priceDA: Math.max(0, Number(priceDA) || 0),
          notes,
          ...ownerFields,
        });
    if (ok) setModalOpen(false);
  };

  const toggleHiddenCategory = async (cat: string) => {
    const exists = hiddenCategories.includes(cat);
    const next = exists
      ? hiddenCategories.filter((c) => c !== cat)
      : [...hiddenCategories, cat];
    await updateHiddenTrousseauCategories(next);
  };

  if (selectedItem) {
    const canCommentThis =
      isOwner ||
      (perms.commentTrousseau && selectedItem.allowComments !== false);
    const canEditThis =
      isOwner || (canEdit && selectedItem.allowEditing !== false);
    const reviews = selectedItem.reviews || [];

    return (
      <FarhatiBlushSurface>
        <div className="space-y-4">
          <FarhatiBlushHeader
            title="Détail article"
            onBack={() => setSelectedItemId(null)}
            rightSlot={
              canEditThis ? (
                <FarhatiBlushIconButton
                  onClick={() => openEdit(selectedItem)}
                  ariaLabel="Modifier"
                >
                  <Pencil className="w-4 h-4" />
                </FarhatiBlushIconButton>
              ) : undefined
            }
          />

          {error && (
            <div className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-xs text-[#9B3B46]">
              {error}
            </div>
          )}

          <div className="farhati-blush-card overflow-hidden">
            <img
              src={getTrousseauItemImage(selectedItem)}
              alt={selectedItem.name}
              referrerPolicy="no-referrer"
              className="w-full h-48 object-cover bg-[#F7EFE7]"
            />
            <div className="p-4 space-y-2.5">
              <div className="text-[11px] text-[#7A9175]">
                {selectedItem.categoryLabel} · Qté {selectedItem.quantity}
                {!selectedItem.priceHidden &&
                  ` · ${selectedItem.priceDA.toLocaleString("fr-DZ")} DA`}
              </div>
              <h2 className="text-lg font-bold text-[#222D23]">
                {selectedItem.name}
              </h2>
              {selectedItem.description && (
                <p className="text-xs text-[#4E5A4E] leading-relaxed">
                  {selectedItem.description}
                </p>
              )}
              {selectedItem.notes && (
                <p className="text-xs text-[#6A7468] italic">
                  {selectedItem.notes}
                </p>
              )}
              <div className="text-[11px] text-[#7A9175] pt-1 border-t border-[#F0E6DC]">
                {!selectedItem.statusHidden && (
                  <span>
                    {selectedItem.purchased ? "Acheté" : "À acheter"} ·{" "}
                  </span>
                )}
                <span>Ajouté par {selectedItem.createdBy}</span>
              </div>
            </div>
          </div>

          {/* Reviews summary + quick form */}
          <div className="rounded-[20px] bg-[#FFFDF9] border border-[#EADAD3] p-4 space-y-3">
            <div className="text-xs font-bold text-[#222D23]">
              Avis &amp; réactions ({reviews.length})
            </div>
            {reviews.map((rev) => {
              const meta = getReactionMeta(rev.reaction);
              return (
                <div
                  key={rev.id}
                  className="rounded-xl bg-[#FAF6EF] px-3 py-2 text-xs flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <strong className="text-[#222D23]">{rev.authorName}</strong>
                    {rev.comment ? ` : ${rev.comment}` : ""}
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold shrink-0 ${meta.chipBg} ${meta.chipText}`}
                  >
                    {meta.emoji} {meta.label}
                  </span>
                </div>
              );
            })}
            {canCommentThis && (
              <div className="space-y-2 pt-1 border-t border-[#F0E6DC]">
                <div className="grid grid-cols-4 gap-1.5">
                  {(["adore", "like", "neutral", "dislike"] as const).map(
                    (rk) => {
                      const meta = getReactionMeta(rk);
                      return (
                        <button
                          key={rk}
                          type="button"
                          onClick={() => setReviewReaction(rk)}
                          className={`min-h-[36px] rounded-xl text-[10.5px] font-semibold border cursor-pointer ${
                            reviewReaction === rk
                              ? "bg-[#EEF3EC] border-[#334A34] text-[#334A34]"
                              : "bg-[#FAF6EF] border-[#DFD4C3] text-[#5A6559]"
                          }`}
                        >
                          {meta.emoji} {meta.label}
                        </button>
                      );
                    }
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={reviewText}
                    onChange={(e) => setReviewText(e.target.value)}
                    placeholder="Votre avis en un mot..."
                    className="flex-1 min-h-[40px] px-3 rounded-xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const ok = await addTrousseauReview(selectedItem.id, {
                        reaction: reviewReaction,
                        comment: reviewText.trim() || undefined,
                      });
                      if (ok) setReviewText("");
                    }}
                    className="min-h-[40px] px-4 rounded-xl bg-[#334A34] text-white text-xs font-semibold cursor-pointer"
                  >
                    Noter
                  </button>
                </div>
              </div>
            )}
          </div>

          <CollabCommentsThread
            targetType="trousseau"
            targetId={selectedItem.id}
            canComment={canCommentThis}
            title="Discussions sur l'article"
          />
        </div>
      </FarhatiBlushSurface>
    );
  }

  return (
    <FarhatiBlushSurface>
      <div className="space-y-4">
        <FarhatiBlushHeader
          title="Trousseau partagé"
          onBack={onBack}
          rightSlot={
            <div className="flex items-center gap-1.5">
              {isOwner && (
                <FarhatiBlushIconButton
                  onClick={() => setCategoriesModalOpen(true)}
                  ariaLabel="Catégories visibles"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                </FarhatiBlushIconButton>
              )}
              {canAdd && (
                <button
                  type="button"
                  onClick={openAdd}
                  aria-label="Ajouter un article"
                  className="w-10 h-10 rounded-full bg-[var(--farhati-forest)] text-white flex items-center justify-center shadow-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              )}
            </div>
          }
        />

        {isOwner && (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setTab("items")}
              className={`min-h-[38px] rounded-full text-xs font-semibold border cursor-pointer tabular-nums ${
                tab === "items"
                  ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)] text-white shadow-xs"
                  : "bg-[var(--farhati-blush-card-soft)] border-[var(--farhati-blush-border)] text-[var(--farhati-ink-muted)]"
              }`}
            >
              Articles ({snapshot.trousseau.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("suggestions")}
              className={`min-h-[38px] rounded-full text-xs font-semibold border cursor-pointer tabular-nums ${
                tab === "suggestions"
                  ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)] text-white shadow-xs"
                  : "bg-[var(--farhati-blush-card-soft)] border-[var(--farhati-blush-border)] text-[var(--farhati-ink-muted)]"
              }`}
            >
              Suggestions ({pendingSuggestions.length})
            </button>
          </div>
        )}

        {error && (
          <div className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-xs text-[#9B3B46]">
            {error}
          </div>
        )}

        {isOwner && tab === "suggestions" ? (
          <div className="space-y-2.5">
            {(snapshot.suggestions || []).length === 0 ? (
              <div className="farhati-blush-card p-8 text-center text-xs text-[var(--farhati-ink-muted)]">
                Aucune suggestion reçue de vos proches pour le moment.
              </div>
            ) : (
              (snapshot.suggestions || []).map((sug) => (
                <div
                  key={sug.id}
                  className="farhati-blush-card p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span className="w-9 h-9 rounded-xl bg-[#FBF4E4] text-[#8F6F30] flex items-center justify-center shrink-0">
                        <Lightbulb className="w-4 h-4" />
                      </span>
                      <div className="min-w-0">
                        {sug.targetItemName && (
                          <div className="text-[10.5px] font-semibold text-[#334A34]">
                            Modification proposée pour « {sug.targetItemName} »
                          </div>
                        )}
                        <div className="text-sm font-bold text-[#222D23] truncate">
                          {sug.name}
                        </div>
                        <div className="text-[11px] text-[#6A7468]">
                          Par {sug.authorName} · {sug.categoryLabel}
                        </div>
                        <p className="text-xs text-[#4E5A4E] mt-1">
                          {sug.description}
                        </p>
                        {sug.messageToBride && (
                          <p className="text-[11px] italic text-[#8C5B63] mt-1">
                            « {sug.messageToBride} »
                          </p>
                        )}
                      </div>
                    </div>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                        sug.status === "accepted"
                          ? "bg-[#EEF3EC] text-[#334A34]"
                          : sug.status === "rejected"
                            ? "bg-[#FDF1F2] text-[#9B3B46]"
                            : "bg-[#FBF4E4] text-[#8F6F30]"
                      }`}
                    >
                      {sug.status === "accepted"
                        ? "Acceptée"
                        : sug.status === "rejected"
                          ? "Refusée"
                          : "En attente"}
                    </span>
                  </div>

                  {sug.status === "pending" && (
                    <div className="space-y-2 pt-1 border-t border-[#F0E6DC]">
                      <input
                        type="text"
                        value={replyDrafts[sug.id] || ""}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [sug.id]: e.target.value,
                          }))
                        }
                        placeholder="Réponse pour votre proche (facultatif)..."
                        className="w-full min-h-[38px] px-3 rounded-xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void respondTrousseauSuggestion(
                              sug.id,
                              "accepted",
                              replyDrafts[sug.id]
                            )
                          }
                          className="min-h-[38px] rounded-full bg-[#334A34] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>
                            {sug.targetItemId
                              ? "Accepter & appliquer"
                              : "Accepter & ajouter"}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void respondTrousseauSuggestion(
                              sug.id,
                              "rejected",
                              replyDrafts[sug.id]
                            )
                          }
                          className="min-h-[38px] rounded-full bg-[#FDF1F2] border border-[#E7B6BC] text-[#9B3B46] text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Refuser</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        ) : !canView ? (
          <div className="farhati-blush-card p-6 text-center text-xs text-[var(--farhati-ink-muted)]">
            La mariée ne vous a pas encore donné accès au trousseau partagé.
          </div>
        ) : (
          <div className="space-y-2.5">
            {snapshot.trousseau.length === 0 ? (
              <div className="farhati-blush-card p-8 text-center text-xs text-[var(--farhati-ink-muted)]">
                Aucun article dans le trousseau partagé.
              </div>
            ) : (
              snapshot.trousseau.map((item) => {
                const reviews = item.reviews || [];
                const canEditItem =
                  isOwner || (canEdit && item.allowEditing !== false);
                return (
                  <div
                    key={item.id}
                    className="farhati-blush-card p-3.5 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedItemId(item.id)}
                        className="flex items-center gap-3 min-w-0 flex-1 text-start cursor-pointer"
                      >
                        <img
                          src={getTrousseauItemImage(item)}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 rounded-xl object-cover shrink-0 bg-[#F7EFE7]"
                        />
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#222D23] truncate">
                            {item.name}
                          </div>
                          <div className="text-[11px] text-[#6A7468] truncate">
                            {item.categoryLabel} · Qté {item.quantity}
                            {!item.priceHidden &&
                              ` · ${item.priceDA.toLocaleString("fr-DZ")} DA`}
                          </div>
                          <div className="text-[10.5px] text-[#7A9175] flex flex-wrap items-center gap-1.5">
                            {!item.statusHidden && (
                              <span>
                                {item.purchased ? "Acheté" : "À acheter"}
                              </span>
                            )}
                            <span>· Par {item.createdBy}</span>
                            {isOwner && item.visibleToMembers === false && (
                              <span className="inline-flex items-center gap-0.5 text-[#9B3B46] font-semibold">
                                <EyeOff className="w-3 h-3" /> Masqué
                              </span>
                            )}
                            {isOwner &&
                              (item.visibleMemberIds?.length || 0) > 0 && (
                                <span className="inline-flex items-center gap-0.5 text-[#334A34] font-semibold">
                                  <Eye className="w-3 h-3" />{" "}
                                  {item.visibleMemberIds?.length} membre(s)
                                </span>
                              )}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        {canEditItem && (
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            aria-label="Modifier"
                            className="w-8 h-8 rounded-full flex items-center justify-center text-[#5A6559] hover:bg-[#F3ECE0] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => void deleteTrousseauItem(item.id)}
                            aria-label="Supprimer"
                            className="w-8 h-8 rounded-full flex items-center justify-center text-[#9B3B46] hover:bg-[#FDF2F2] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {reviews.length > 0 && (
                      <div className="pt-2 border-t border-[#F0E6DC] space-y-1.5">
                        <div className="text-[10.5px] font-bold text-[#334A34]">
                          Avis des membres ({reviews.length})
                        </div>
                        {reviews.slice(0, 2).map((rev) => {
                          const meta = getReactionMeta(rev.reaction);
                          return (
                            <div
                              key={rev.id}
                              className="rounded-xl bg-[#FAF6EF] px-2.5 py-1.5 text-[11px] flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0 truncate">
                                <strong className="text-[#222D23]">
                                  {rev.authorName}
                                </strong>
                                {rev.comment ? ` : ${rev.comment}` : ""}
                              </div>
                              <span
                                className={`px-2 py-0.5 rounded-full border text-[10px] font-semibold shrink-0 ${meta.chipBg} ${meta.chipText}`}
                              >
                                {meta.emoji} {meta.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Category Visibility Modal (Owner ONLY) */}
      <Modal
        open={categoriesModalOpen}
        onClose={() => setCategoriesModalOpen(false)}
        title="Catégories partagées"
      >
        <div className="space-y-3">
          <p className="text-xs text-[#5A6559]">
            Activez ou masquez des catégories entières du trousseau pour les membres.
          </p>
          <div className="divide-y divide-[#F0E6DC] rounded-2xl bg-[#FAF6EF] border border-[#E7DCD0]">
            {allCategoryNames.map((cat) => {
              const isVisible = !hiddenCategories.includes(cat);
              return (
                <div
                  key={cat}
                  className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                >
                  <span className="font-medium text-[#222D23]">{cat}</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={isVisible}
                    onClick={() => void toggleHiddenCategory(cat)}
                    className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                      isVisible ? "bg-[#334A34]" : "bg-[#DDD3C7]"
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                        isVisible ? "translate-x-5" : "translate-x-0"
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </Modal>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editing ? "Modifier l'article" : "Ajouter au trousseau partagé"
        }
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Nom de l&apos;article
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex : Robe de soirée"
              className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Description (facultative)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full p-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Catégorie
            </label>
            <select
              value={categoryLabel}
              onChange={(e) => setCategoryLabel(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
            >
              {TROUSSEAU_CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1">
                Quantité
              </label>
              <input
                type="number"
                min={1}
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1">
                Prix estimé (DA)
              </label>
              <input
                type="number"
                min={0}
                step={500}
                value={priceDA}
                onChange={(e) => setPriceDA(Number(e.target.value))}
                className="w-full min-h-[44px] px-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Notes (facultatif)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
            />
          </div>

          {isOwner && (
            <div className="rounded-2xl bg-[#FAF6EF] border border-[#E7DCD0] p-3 space-y-2 text-xs">
              <div className="font-semibold text-[#334A34]">
                Partage &amp; contrôles mariée
              </div>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Article visible aux membres</span>
                <input
                  type="checkbox"
                  checked={visibleToMembers}
                  onChange={(e) => setVisibleToMembers(e.target.checked)}
                />
              </label>
              {visibleToMembers && nonOwnerMembers.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="text-[11px] text-[#6A7468]">
                    Membres autorisées (aucune sélection = toutes) :
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {nonOwnerMembers.map((m) => {
                      const picked = visibleMemberIds.includes(m.userId);
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() =>
                            setVisibleMemberIds((prev) =>
                              picked
                                ? prev.filter((id) => id !== m.userId)
                                : [...prev, m.userId]
                            )
                          }
                          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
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
                </div>
              )}
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Afficher le prix estimé</span>
                <input
                  type="checkbox"
                  checked={showPriceToMembers}
                  onChange={(e) => setShowPriceToMembers(e.target.checked)}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Afficher le statut d&apos;achat</span>
                <input
                  type="checkbox"
                  checked={showStatusToMembers}
                  onChange={(e) => setShowStatusToMembers(e.target.checked)}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Autoriser avis &amp; commentaires</span>
                <input
                  type="checkbox"
                  checked={allowComments}
                  onChange={(e) => setAllowComments(e.target.checked)}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Autoriser suggestions de modif</span>
                <input
                  type="checkbox"
                  checked={allowSuggestions}
                  onChange={(e) => setAllowSuggestions(e.target.checked)}
                />
              </label>
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Autoriser modification membre</span>
                <input
                  type="checkbox"
                  checked={allowEditing}
                  onChange={(e) => setAllowEditing(e.target.checked)}
                />
              </label>
            </div>
          )}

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
              className="farhati-btn-primary min-h-[40px] px-5 text-xs font-semibold cursor-pointer"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </Modal>
    </FarhatiBlushSurface>
  );
}

/* =========================================================================
   Shared Space 3: Planning partagé & Propositions d'ajustement
   ========================================================================= */
export function CollabSharedPlanningView({
  onBack,
  initialEventId,
}: {
  onBack: () => void;
  initialEventId?: string;
}) {
  const {
    snapshot,
    addPlanningEvent,
    updatePlanningEvent,
    deletePlanningEvent,
    suggestEventChange,
    respondEventSuggestion,
    error,
    clearError,
  } = useCollaboration();

  const [selectedEventId, setSelectedEventId] = useState<string | null>(
    initialEventId || null
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<CollabSharedEvent | null>(null);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("2026-06-25");
  const [time, setTime] = useState("15:00");
  const [location, setLocation] = useState("Alger");
  const [notes, setNotes] = useState("");
  const [visibleToMembers, setVisibleToMembers] = useState(true);
  const [visibleMemberIds, setVisibleMemberIds] = useState<string[]>([]);

  const [proposedDate, setProposedDate] = useState("");
  const [proposedTime, setProposedTime] = useState("");
  const [proposedLocation, setProposedLocation] = useState("");
  const [suggestReason, setSuggestReason] = useState("");
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  useEffect(() => {
    if (initialEventId) setSelectedEventId(initialEventId);
  }, [initialEventId]);

  const nonOwnerMembers = useMemo(
    () =>
      (snapshot?.members || []).filter(
        (m) => m.role !== "owner" && m.status === "active"
      ),
    [snapshot?.members]
  );

  if (!snapshot) return null;
  const isOwner = snapshot.space.isOwner;
  const perms = snapshot.space.myPermissions;
  const canView = isOwner || perms.viewPlanning;
  const canEdit = isOwner || perms.editPlanning;
  const canCommentPlanning = isOwner || perms.commentPlanning;
  const canSuggestPlanning = !isOwner && perms.suggestPlanning;

  const selectedEvent = selectedEventId
    ? snapshot.planning.find((ev) => ev.id === selectedEventId) || null
    : null;

  const openAdd = () => {
    setEditing(null);
    setTitle("");
    setDate("2026-06-25");
    setTime("15:00");
    setLocation("Alger");
    setNotes("");
    setVisibleToMembers(true);
    setVisibleMemberIds([]);
    setModalOpen(true);
  };

  const openEdit = (ev: CollabSharedEvent) => {
    setEditing(ev);
    setTitle(ev.title);
    setDate(ev.date);
    setTime(ev.time);
    setLocation(ev.location);
    setNotes(ev.notes || "");
    setVisibleToMembers(ev.visibleToMembers !== false);
    setVisibleMemberIds(
      Array.isArray(ev.visibleMemberIds) ? [...ev.visibleMemberIds] : []
    );
    setModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    clearError();
    const ownerFields = isOwner
      ? { visibleToMembers, visibleMemberIds }
      : {};
    const ok = editing
      ? await updatePlanningEvent(editing.id, {
          title: title.trim(),
          date,
          time,
          location,
          notes: notes.trim() || undefined,
          ...ownerFields,
        })
      : await addPlanningEvent({
          title: title.trim(),
          date,
          time,
          location,
          notes: notes.trim() || undefined,
          ...ownerFields,
        });
    if (ok) setModalOpen(false);
  };

  if (selectedEvent) {
    const evSuggestions = (snapshot.eventSuggestions || []).filter(
      (s) => s.eventId === selectedEvent.id
    );

    return (
      <FarhatiBlushSurface>
        <div className="space-y-4">
          <FarhatiBlushHeader
            title="Détail événement"
            onBack={() => setSelectedEventId(null)}
            rightSlot={
              canEdit ? (
                <FarhatiBlushIconButton
                  onClick={() => openEdit(selectedEvent)}
                  ariaLabel="Modifier l'événement"
                >
                  <Pencil className="w-4 h-4" />
                </FarhatiBlushIconButton>
              ) : undefined
            }
          />

          {error && (
            <div className="rounded-2xl bg-[#FDF1F2] border border-[#E7B6BC] px-3.5 py-2 text-xs text-[#9B3B46]">
              {error}
            </div>
          )}

          <div className="farhati-blush-card p-4 space-y-2.5">
            <h2 className="text-lg font-bold text-[#222D23]">
              {selectedEvent.title}
            </h2>
            <div className="text-xs text-[#5A6559] flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#7A9175]" />
                {selectedEvent.date} · {selectedEvent.time}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#7A9175]" />
                {selectedEvent.location}
              </span>
            </div>
            {selectedEvent.notes && (
              <p className="text-xs text-[#4E5A4E] leading-relaxed">
                {selectedEvent.notes}
              </p>
            )}
          </div>

          {evSuggestions.length > 0 && (
            <div className="rounded-[20px] bg-[#FFFDF9] border border-[#EADAD3] p-4 space-y-2.5">
              <div className="text-xs font-bold text-[#222D23]">
                Ajustements proposés ({evSuggestions.length})
              </div>
              {evSuggestions.map((sug) => (
                <div
                  key={sug.id}
                  className="rounded-2xl bg-[#FAF6EF] border border-[#E7DCD0] p-3 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#222D23]">
                      {sug.authorName}
                    </span>
                    <span className="text-[11px] font-semibold text-[#7A9175]">
                      {sug.status === "accepted"
                        ? "Validée"
                        : sug.status === "rejected"
                          ? "Refusée"
                          : "En attente"}
                    </span>
                  </div>
                  <p className="text-[#4E5A4E]">{sug.reason}</p>
                  <div className="text-[11px] text-[#6A7468]">
                    {sug.proposedDate ? `Date : ${sug.proposedDate} · ` : ""}
                    {sug.proposedTime ? `Heure : ${sug.proposedTime} · ` : ""}
                    {sug.proposedLocation ? `Lieu : ${sug.proposedLocation}` : ""}
                  </div>
                  {sug.brideReply && (
                    <p className="text-[11px] italic text-[#334A34]">
                      Réponse mariée : {sug.brideReply}
                    </p>
                  )}
                  {isOwner && sug.status === "pending" && (
                    <div className="space-y-2 pt-1">
                      <input
                        type="text"
                        value={replyDrafts[sug.id] || ""}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({
                            ...prev,
                            [sug.id]: e.target.value,
                          }))
                        }
                        placeholder="Votre réponse (facultative)..."
                        className="w-full min-h-[36px] px-3 rounded-xl bg-white border border-[#DFD4C3] text-xs"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            void respondEventSuggestion(
                              sug.id,
                              "accepted",
                              replyDrafts[sug.id]
                            )
                          }
                          className="min-h-[38px] rounded-full bg-[#334A34] text-white text-xs font-semibold cursor-pointer"
                        >
                          Accepter &amp; appliquer
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void respondEventSuggestion(
                              sug.id,
                              "rejected",
                              replyDrafts[sug.id]
                            )
                          }
                          className="min-h-[38px] rounded-full bg-[#FDF1F2] border border-[#E7B6BC] text-[#9B3B46] text-xs font-semibold cursor-pointer"
                        >
                          Refuser
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {canSuggestPlanning && (
            <div className="rounded-[20px] bg-[#FFFDF9] border border-[#EADAD3] p-4 space-y-2.5">
              <div className="text-xs font-bold text-[#222D23]">
                Proposer un ajustement
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  value={proposedDate}
                  onChange={(e) => setProposedDate(e.target.value)}
                  className="min-h-[40px] px-3 rounded-xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
                />
                <input
                  type="time"
                  value={proposedTime}
                  onChange={(e) => setProposedTime(e.target.value)}
                  className="min-h-[40px] px-3 rounded-xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
                />
              </div>
              <input
                type="text"
                value={proposedLocation}
                onChange={(e) => setProposedLocation(e.target.value)}
                placeholder="Autre lieu (facultatif)"
                className="w-full min-h-[40px] px-3 rounded-xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
              />
              <input
                type="text"
                value={suggestReason}
                onChange={(e) => setSuggestReason(e.target.value)}
                placeholder="Motif de la proposition..."
                className="w-full min-h-[40px] px-3 rounded-xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
              />
              <button
                type="button"
                disabled={!suggestReason.trim()}
                onClick={async () => {
                  const ok = await suggestEventChange(selectedEvent.id, {
                    proposedDate: proposedDate || undefined,
                    proposedTime: proposedTime || undefined,
                    proposedLocation: proposedLocation.trim() || undefined,
                    reason: suggestReason.trim(),
                  });
                  if (ok) {
                    setProposedDate("");
                    setProposedTime("");
                    setProposedLocation("");
                    setSuggestReason("");
                  }
                }}
                className="w-full min-h-[42px] rounded-full bg-[#334A34] text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                Envoyer à la mariée
              </button>
            </div>
          )}

          <CollabCommentsThread
            targetType="event"
            targetId={selectedEvent.id}
            canComment={canCommentPlanning}
            title="Notes & commentaires"
          />
        </div>
      </FarhatiBlushSurface>
    );
  }

  return (
    <FarhatiBlushSurface>
      <div className="space-y-4">
        <FarhatiBlushHeader
          title="Planning partagé"
          onBack={onBack}
          rightSlot={
            canEdit ? (
              <button
                type="button"
                onClick={openAdd}
                aria-label="Ajouter un événement"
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

        {!canView ? (
          <div className="farhati-blush-card p-6 text-center text-xs text-[var(--farhati-ink-muted)]">
            La mariée ne vous a pas encore donné accès au planning partagé.
          </div>
        ) : (
          <div className="space-y-2.5">
            {snapshot.planning.length === 0 ? (
              <div className="farhati-blush-card p-8 text-center text-xs text-[var(--farhati-ink-muted)]">
                Aucun rendez-vous ou cérémonie planifié.
              </div>
            ) : (
              [...snapshot.planning]
                .sort((a, b) => a.date.localeCompare(b.date))
                .map((ev) => (
                  <div
                    key={ev.id}
                    className="farhati-blush-card p-3.5 flex items-center justify-between gap-3"
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedEventId(ev.id)}
                      className="flex items-center gap-3 min-w-0 flex-1 text-start cursor-pointer"
                    >
                      <span className="w-10 h-10 rounded-xl bg-[#EEF3EC] text-[#334A34] flex items-center justify-center shrink-0">
                        <CalendarDays className="w-5 h-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-[#222D23] truncate">
                          {ev.title}
                        </div>
                        <div className="text-[11px] text-[#6A7468] flex flex-wrap items-center gap-2 mt-0.5">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-[#7A9175]" />
                            {ev.date} · {ev.time}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#7A9175]" />
                            {ev.location}
                          </span>
                        </div>
                        {isOwner && ev.visibleToMembers === false && (
                          <div className="text-[10.5px] text-[#9B3B46] font-semibold mt-0.5">
                            Privé (non partagé)
                          </div>
                        )}
                      </div>
                    </button>

                    <div className="flex items-center gap-1 shrink-0">
                      {canEdit && (
                        <>
                          <button
                            type="button"
                            onClick={() => openEdit(ev)}
                            aria-label="Modifier"
                            className="w-8 h-8 rounded-full flex items-center justify-center text-[#5A6559] hover:bg-[#F3ECE0] cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deletePlanningEvent(ev.id)}
                            aria-label="Supprimer"
                            className="w-8 h-8 rounded-full flex items-center justify-center text-[#9B3B46] hover:bg-[#FDF2F2] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => setSelectedEventId(ev.id)}
                        aria-label="Ouvrir l'événement"
                        className="w-8 h-8 rounded-full flex items-center justify-center text-[#7A9175] cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
            )}
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Modifier l'événement" : "Nouvel événement partagé"}
      >
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Titre
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex : Essayage robe blanche"
              className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1">
                Date
              </label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#5A6559] mb-1">
                Heure
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full min-h-[44px] px-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Lieu
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Notes (facultatives)
            </label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
            />
          </div>
          {isOwner && (
            <div className="rounded-2xl bg-[#FAF6EF] border border-[#E7DCD0] p-3 space-y-2 text-xs">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span>Visible aux membres</span>
                <input
                  type="checkbox"
                  checked={visibleToMembers}
                  onChange={(e) => setVisibleToMembers(e.target.checked)}
                />
              </label>
              {visibleToMembers && nonOwnerMembers.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {nonOwnerMembers.map((m) => {
                    const picked = visibleMemberIds.includes(m.userId);
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() =>
                          setVisibleMemberIds((prev) =>
                            picked
                              ? prev.filter((id) => id !== m.userId)
                              : [...prev, m.userId]
                          )
                        }
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border cursor-pointer ${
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
            </div>
          )}
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[40px] px-4 rounded-full border border-[#DFD4C3] text-xs cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="min-h-[40px] px-5 rounded-full bg-[#334A34] text-white text-xs font-semibold cursor-pointer"
            >
              Enregistrer
            </button>
          </div>
        </form>
      </Modal>
    </FarhatiBlushSurface>
  );
}

/* =========================================================================
   Shared Space 4: Idées communes & Commentaires
   ========================================================================= */
export function CollabSharedIdeasView({
  onBack,
  initialIdeaId,
}: {
  onBack: () => void;
  initialIdeaId?: string;
}) {
  const {
    user,
    snapshot,
    addSharedIdea,
    toggleIdeaLike,
    shareIdea,
    error,
    clearError,
  } = useCollaboration();
  const [modalOpen, setModalOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Décoration");
  const [description, setDescription] = useState("");
  const [expandedComments, setExpandedComments] = useState<
    Record<string, boolean>
  >(() => (initialIdeaId ? { [initialIdeaId]: true } : {}));

  if (!snapshot) return null;
  const isOwner = snapshot.space.isOwner;
  const perms = snapshot.space.myPermissions;
  const canAccess = isOwner || perms.viewSharedIdeas;
  const canAddIdea = isOwner || (perms.viewSharedIdeas && perms.addSharedIdeas);
  const canCommentIdea = isOwner || perms.commentIdeas;

  const handleAddIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    clearError();
    const ok = await addSharedIdea({
      title: title.trim(),
      category,
      description: description.trim() || title.trim(),
    });
    if (ok) {
      setTitle("");
      setDescription("");
      setModalOpen(false);
    }
  };

  return (
    <FarhatiBlushSurface>
      <div className="space-y-4">
        <FarhatiBlushHeader
          title="Idées communes"
          onBack={onBack}
          rightSlot={
            canAddIdea ? (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                aria-label="Ajouter une idée"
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

        {!canAccess ? (
          <div className="farhati-blush-card p-6 text-center text-xs text-[var(--farhati-ink-muted)]">
            La mariée ne vous a pas encore donné accès aux idées communes.
          </div>
        ) : (
          <div className="space-y-3">
            {snapshot.ideas.length === 0 ? (
              <div className="farhati-blush-card p-8 text-center text-xs text-[var(--farhati-ink-muted)]">
                Partagez ici vos idées de décoration, tenues ou cadeaux d&apos;invités.
              </div>
            ) : (
              snapshot.ideas.map((idea) => {
                const isLiked = user
                  ? (idea.likes || []).includes(user.id)
                  : false;
                const threadCount = (snapshot.comments || []).filter(
                  (c) => c.targetType === "idea" && c.targetId === idea.id
                ).length;
                const showComments =
                  Boolean(expandedComments[idea.id]) ||
                  initialIdeaId === idea.id;

                return (
                  <div
                    key={idea.id}
                    className={`farhati-blush-card p-4 space-y-2.5 ${
                      initialIdeaId === idea.id
                        ? "ring-2 ring-[var(--farhati-forest)]/40"
                        : ""
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] font-medium text-[#9E5963]">
                          {idea.category} · Par {idea.authorName}
                        </div>
                        <h2 className="text-[15px] font-bold text-[#222D23] mt-0.5">
                          {idea.title}
                        </h2>
                      </div>
                    </div>

                    {idea.imageUrl && (
                      <img
                        src={idea.imageUrl}
                        alt={idea.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-40 rounded-2xl object-cover border border-[#EADAD3]"
                      />
                    )}

                    <p className="text-xs text-[#4E5A4E] leading-relaxed">
                      {idea.description}
                    </p>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-4">
                        <button
                          type="button"
                          onClick={() => void toggleIdeaLike(idea.id)}
                          className={`inline-flex items-center gap-1 text-xs font-semibold cursor-pointer ${
                            isLiked ? "text-[#C95A66]" : "text-[#5A6559]"
                          }`}
                        >
                          <Heart
                            className={`w-4 h-4 ${isLiked ? "fill-current" : ""}`}
                          />
                          <span className="tabular-nums">
                            {idea.likes?.length || 0}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedComments((prev) => ({
                              ...prev,
                              [idea.id]: !showComments,
                            }))
                          }
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A6559] cursor-pointer"
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span className="tabular-nums">
                            {Math.max(threadCount, idea.comments.length)}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => void shareIdea(idea.id)}
                          aria-label="Mettre en avant"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#5A6559] cursor-pointer"
                        >
                          <Share2 className="w-4 h-4" />
                          <span className="tabular-nums">
                            {idea.sharesCount || 0}
                          </span>
                        </button>
                      </div>
                    </div>

                    {showComments && (
                      <div className="pt-2">
                        <CollabCommentsThread
                          targetType="idea"
                          targetId={idea.id}
                          canComment={canCommentIdea}
                          title="Commentaires"
                        />
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Nouvelle idée commune"
      >
        <form onSubmit={handleAddIdea} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Titre de l&apos;idée
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex : Décoration florale pastel"
              className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5A6559] mb-1">
              Thème
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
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
              className="w-full p-3.5 rounded-2xl bg-[#FAF6EF] border border-[#DFD4C3] text-xs"
            />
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
              className="farhati-btn-primary min-h-[40px] px-5 text-xs font-semibold cursor-pointer"
            >
              Partager
            </button>
          </div>
        </form>
      </Modal>
    </FarhatiBlushSurface>
  );
}

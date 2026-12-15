import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowRightLeft,
  Check,
  ChevronLeft,
  Pencil,
  Plus,
  Search,
  Trash2,
  UserPlus,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import { HeartDividerFlourish } from "../components/NotesArtwork";
import type { RouteScreenProps } from "../routes";
import {
  FIXED_TABLE_CAPACITY,
  type StoreGuestItem,
  type StoreGuestTable,
  useFarhatiStore,
} from "../store/farhatiStore";
import { getGuestInitials, getGuestStatusMeta } from "../utils/guestHelpers";

export function TablesScreen({ goBack }: RouteScreenProps) {
  const {
    data,
    addTable,
    updateTable,
    deleteTable,
    assignGuestToTable,
    getTableOccupiedSeats,
  } = useFarhatiStore();

  // Create / Edit table modal state
  const [isTableFormOpen, setIsTableFormOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<StoreGuestTable | null>(
    null
  );
  const [tableName, setTableName] = useState("");
  const [tableFormError, setTableFormError] = useState("");

  // Delete confirmation modal
  const [deletingTable, setDeletingTable] = useState<StoreGuestTable | null>(
    null
  );

  // Assign guests to a specific table modal
  const [assigningToTable, setAssigningToTable] =
    useState<StoreGuestTable | null>(null);
  const [assignSearch, setAssignSearch] = useState("");
  const [assignError, setAssignError] = useState("");

  // Move single guest to another table modal
  const [movingGuest, setMovingGuest] = useState<StoreGuestItem | null>(null);
  const [moveError, setMoveError] = useState("");

  const summary = useMemo(() => {
    const totalCapacity = data.tables.length * FIXED_TABLE_CAPACITY;
    const totalOccupied = data.tables.reduce(
      (sum, t) => sum + getTableOccupiedSeats(t.id),
      0
    );
    const unassignedGuestsCount = data.invites.filter((g) => !g.tableId).length;
    return { totalCapacity, totalOccupied, unassignedGuestsCount };
  }, [data.tables, data.invites, getTableOccupiedSeats]);

  const guestsByTableId = useMemo(() => {
    const map = new Map<string, StoreGuestItem[]>();
    for (const t of data.tables) {
      map.set(t.id, []);
    }
    for (const g of data.invites) {
      if (g.tableId && map.has(g.tableId)) {
        map.get(g.tableId)!.push(g);
      }
    }
    return map;
  }, [data.tables, data.invites]);

  const tableNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const t of data.tables) {
      map.set(t.id, t.name);
    }
    return map;
  }, [data.tables]);

  const openCreateTable = () => {
    setEditingTable(null);
    setTableName(`Table ${data.tables.length + 1}`);
    setTableFormError("");
    setIsTableFormOpen(true);
  };

  const openEditTable = (table: StoreGuestTable) => {
    setEditingTable(table);
    setTableName(table.name);
    setTableFormError("");
    setIsTableFormOpen(true);
  };

  const handleSaveTable = (e: React.FormEvent) => {
    e.preventDefault();
    const res = editingTable
      ? updateTable(editingTable.id, {
          name: tableName,
        })
      : addTable({
          name: tableName,
        });

    if (!res.ok) {
      setTableFormError(res.error);
      return;
    }

    setTableFormError("");
    setIsTableFormOpen(false);
    setEditingTable(null);
  };

  const handleConfirmDeleteTable = () => {
    if (!deletingTable) return;
    deleteTable(deletingTable.id);
    setDeletingTable(null);
  };

  const candidateGuestsForAssign = useMemo(() => {
    if (!assigningToTable) return [];
    const q = assignSearch.trim().toLowerCase();
    return data.invites.filter((g) => {
      if (g.tableId === assigningToTable.id) return false;
      if (q) {
        const full = `${g.firstName} ${g.lastName}`.toLowerCase();
        return full.includes(q) || g.phone.toLowerCase().includes(q);
      }
      return true;
    });
  }, [assigningToTable, assignSearch, data.invites]);

  const handleAssignGuest = (guest: StoreGuestItem) => {
    if (!assigningToTable) return;
    const res = assignGuestToTable(guest.id, assigningToTable.id);
    if (!res.ok) {
      setAssignError(res.error);
      return;
    }
    setAssignError("");
  };

  const handleMoveGuestTo = (targetTableId: string) => {
    if (!movingGuest) return;
    const res = assignGuestToTable(movingGuest.id, targetTableId);
    if (!res.ok) {
      setMoveError(res.error);
      return;
    }
    setMoveError("");
    setMovingGuest(null);
  };

  return (
    <main className="min-h-[100dvh] w-full farhati-silk-bg flex items-center justify-center sm:py-4 sm:px-4">
      <section
        aria-label="Gestion des tables"
        className="relative w-full h-[100dvh] sm:h-[min(93dvh,844px)] sm:w-auto sm:aspect-[390/844] sm:max-w-[94vw] overflow-hidden sm:rounded-[34px] sm:shadow-[0_28px_72px_-20px_rgba(110,72,78,0.20)] sm:border sm:border-[var(--farhati-card-border)] farhati-blush-bg flex flex-col"
      >
        <FloralDecor variant="default" />

        {/* Header */}
        <header className="relative z-10 px-4 pt-3 pb-2 shrink-0 flex flex-col items-center">
          <div className="w-full flex items-center justify-between">
            <button
              type="button"
              onClick={goBack}
              aria-label="Retour"
              className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" strokeWidth={1.9} />
            </button>

            <h1 className="font-display text-[24px] font-semibold text-[var(--farhati-ink)] tracking-tight text-center leading-none">
              Gestion des tables
            </h1>

            <button
              type="button"
              onClick={openCreateTable}
              aria-label="Créer une table"
              className="w-10 h-10 -mr-1 rounded-full bg-[var(--farhati-forest)] text-white flex items-center justify-center shadow-xs hover:opacity-95 transition-opacity cursor-pointer"
            >
              <Plus className="w-5 h-5" strokeWidth={2.2} />
            </button>
          </div>

          <HeartDividerFlourish className="mt-1.5" />
        </header>

        {/* Scrollable Content */}
        <div className="relative z-10 flex-1 overflow-y-auto px-4 pt-1 pb-6 flex flex-col gap-3">
          {/* Overview Stats Card */}
          <section
            aria-label="Résumé des tables"
            className="farhati-blush-card px-3 py-3 grid grid-cols-3 divide-x divide-[var(--farhati-card-border)] text-center"
          >
            <div className="px-1">
              <p className="text-[18px] font-bold text-[var(--farhati-ink)] tabular-nums leading-tight">
                {data.tables.length}
              </p>
              <p className="text-[11px] font-medium text-[var(--farhati-ink-muted)] mt-0.5">
                Tables
              </p>
            </div>
            <div className="px-1">
              <p className="text-[18px] font-bold text-[var(--farhati-forest)] tabular-nums leading-tight">
                {summary.totalOccupied} / {summary.totalCapacity}
              </p>
              <p className="text-[11px] font-medium text-[var(--farhati-ink-muted)] mt-0.5">
                Places occupées
              </p>
            </div>
            <div className="px-1">
              <p className="text-[18px] font-bold text-[var(--farhati-ink)] tabular-nums leading-tight">
                {summary.unassignedGuestsCount}
              </p>
              <p className="text-[11px] font-medium text-[var(--farhati-ink-muted)] mt-0.5">
                Sans table
              </p>
            </div>
          </section>

          {/* Tables List */}
          {data.tables.length > 0 ? (
            <div className="flex flex-col gap-3">
              {data.tables.map((table) => {
                const seated = guestsByTableId.get(table.id) || [];
                const occupied = getTableOccupiedSeats(table.id);
                const remaining = Math.max(0, FIXED_TABLE_CAPACITY - occupied);
                const fillPercent = Math.min(
                  100,
                  Math.round((occupied / FIXED_TABLE_CAPACITY) * 100)
                );
                const isFull = occupied >= FIXED_TABLE_CAPACITY;

                return (
                  <article
                    key={table.id}
                    className="farhati-blush-card p-3.5 flex flex-col gap-2.5"
                  >
                    {/* Table Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-10 h-10 rounded-full bg-[var(--farhati-sage-soft)]/70 border border-[var(--farhati-card-border)] flex items-center justify-center text-[var(--farhati-forest)] shrink-0">
                          <UtensilsCrossed
                            className="w-[18px] h-[18px]"
                            strokeWidth={1.85}
                          />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h2 className="font-display text-[19px] font-bold text-[var(--farhati-ink)] truncate leading-tight">
                              {table.name}
                            </h2>
                            {isFull && (
                              <span className="px-2 py-0.5 rounded-full bg-[#FADCE1] border border-[#EFC0C8] text-[10.5px] font-semibold text-[var(--farhati-error)] whitespace-nowrap shrink-0">
                                Table complète
                              </span>
                            )}
                          </div>
                          <p className="text-[12px] text-[var(--farhati-ink-muted)] tabular-nums mt-0.5">
                            <strong className="text-[var(--farhati-ink)]">
                              {occupied}/{FIXED_TABLE_CAPACITY}
                            </strong>{" "}
                            places ·{" "}
                            <span
                              className={
                                isFull
                                  ? "font-semibold text-[var(--farhati-error)]"
                                  : "font-semibold text-[var(--farhati-forest)]"
                              }
                            >
                              {isFull
                                ? "0 restante"
                                : `${remaining} restante${remaining > 1 ? "s" : ""}`}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5 shrink-0 -mr-1">
                        <button
                          type="button"
                          onClick={() => openEditTable(table)}
                          aria-label={`Modifier ${table.name}`}
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] hover:text-[var(--farhati-forest)] cursor-pointer"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingTable(table)}
                          aria-label={`Supprimer ${table.name}`}
                          className="w-9 h-9 rounded-xl flex items-center justify-center text-[var(--farhati-error)] hover:bg-[var(--farhati-error)]/10 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Capacity Progress Bar */}
                    <div className="w-full h-1.5 rounded-full bg-[var(--farhati-blush-soft)] overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          isFull
                            ? "bg-[var(--farhati-champagne)]"
                            : "bg-[var(--farhati-forest)]"
                        }`}
                        style={{ width: `${fillPercent}%` }}
                      />
                    </div>

                    {/* Seated Guests */}
                    {seated.length > 0 ? (
                      <ul className="divide-y divide-[var(--farhati-card-border)]/60 rounded-2xl bg-white/65 border border-[var(--farhati-card-border)]/70">
                        {seated.map((guest) => {
                          const statusMeta = getGuestStatusMeta(guest.status);
                          const seatsUsed = 1 + Math.max(0, guest.companions);
                          return (
                            <li
                              key={guest.id}
                              className="px-3 py-2 flex items-center justify-between gap-2"
                            >
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span className="w-8 h-8 rounded-full bg-[var(--farhati-blush-soft)] border border-[var(--farhati-card-border)] flex items-center justify-center text-[11px] font-bold text-[var(--farhati-forest)] overflow-hidden shrink-0">
                                  {guest.photo ? (
                                    <img
                                      src={guest.photo}
                                      alt=""
                                      className="w-full h-full object-cover"
                                    />
                                  ) : (
                                    getGuestInitials(
                                      guest.firstName,
                                      guest.lastName
                                    )
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <p className="text-[13px] font-semibold text-[var(--farhati-ink)] truncate">
                                    {guest.firstName} {guest.lastName}
                                  </p>
                                  <p className="text-[11px] text-[var(--farhati-ink-muted)] truncate">
                                    {seatsUsed} place{seatsUsed > 1 ? "s" : ""}{" "}
                                    · {statusMeta.label}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-1 shrink-0">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMoveError("");
                                    setMovingGuest(guest);
                                  }}
                                  aria-label={`Déplacer ${guest.firstName} ${guest.lastName}`}
                                  title="Déplacer vers une autre table"
                                  className="w-8 h-8 rounded-xl flex items-center justify-center text-[var(--farhati-forest)] hover:bg-[var(--farhati-sage-soft)]/60 cursor-pointer"
                                >
                                  <ArrowRightLeft className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    assignGuestToTable(guest.id, "")
                                  }
                                  aria-label={`Retirer ${guest.firstName} ${guest.lastName} de la table`}
                                  title="Retirer de la table"
                                  className="w-8 h-8 rounded-xl flex items-center justify-center text-[var(--farhati-error)] hover:bg-[var(--farhati-error)]/10 cursor-pointer"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <p className="text-[12.5px] text-[var(--farhati-ink-muted)] text-center py-2 bg-white/45 rounded-2xl border border-dashed border-[var(--farhati-card-border)]">
                        Aucun invité assigné à cette table.
                      </p>
                    )}

                    {/* Assign Guest Trigger */}
                    <button
                      type="button"
                      onClick={() => {
                        setAssignSearch("");
                        setAssignError("");
                        setAssigningToTable(table);
                      }}
                      disabled={isFull || data.invites.length === 0}
                      className="h-9 w-full rounded-full border border-[var(--farhati-card-border)] bg-white/80 text-[12.5px] font-semibold text-[var(--farhati-forest)] inline-flex items-center justify-center gap-1.5 hover:bg-white disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer transition-colors"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      <span>
                        {isFull
                          ? "Table complète"
                          : data.invites.length === 0
                            ? "Aucun invité à affecter"
                            : "Affecter un invité"}
                      </span>
                    </button>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="farhati-blush-card px-5 py-10 text-center flex flex-col items-center justify-center gap-2.5 mt-2">
              <div className="w-12 h-12 rounded-full bg-[var(--farhati-sage-soft)]/60 border border-[var(--farhati-card-border)] flex items-center justify-center text-[var(--farhati-forest)]">
                <UtensilsCrossed className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <p className="text-[15px] font-semibold text-[var(--farhati-ink)]">
                Aucune table créée pour le moment
              </p>
              <p className="text-[13px] text-[var(--farhati-ink-muted)] max-w-[250px] leading-relaxed">
                Créez vos tables et définissez leur nombre de places pour
                organiser le placement de vos invités.
              </p>
              <button
                type="button"
                onClick={openCreateTable}
                className="farhati-btn-primary h-10 px-6 text-[13.5px] font-medium inline-flex items-center gap-1.5 mt-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Créer une table</span>
              </button>
            </div>
          )}
        </div>

        {/* Create / Edit Table Modal */}
        {isTableFormOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={editingTable ? "Modifier la table" : "Créer une table"}
            className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-[#2B352C]/35 backdrop-blur-[2px] sm:p-4"
            onClick={() => setIsTableFormOpen(false)}
          >
            <div
              className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3.5" />
              <div className="flex items-center justify-between mb-3.5">
                <h2 className="font-display text-[21px] font-bold text-[var(--farhati-ink)]">
                  {editingTable ? "Modifier la table" : "Nouvelle table"}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsTableFormOpen(false)}
                  aria-label="Fermer"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveTable} className="flex flex-col gap-3.5">
                <div>
                  <label
                    htmlFor="table-name-input"
                    className="block text-[12.5px] font-semibold text-[var(--farhati-ink)] mb-1.5"
                  >
                    Nom ou numéro de table *
                  </label>
                  <input
                    id="table-name-input"
                    type="text"
                    value={tableName}
                    onChange={(e) => {
                      setTableName(e.target.value);
                      if (tableFormError) setTableFormError("");
                    }}
                    placeholder="Ex : Table 1, Table d'honneur..."
                    autoFocus
                    className="w-full h-11 px-3.5 rounded-2xl bg-[var(--farhati-blush-soft)]/50 border border-[var(--farhati-card-border)] text-[14px] text-[var(--farhati-ink)] focus:outline-none focus:border-[var(--farhati-forest)]"
                  />
                </div>

                <div className="px-3.5 py-2.5 rounded-2xl bg-[var(--farhati-sage-soft)]/50 border border-[var(--farhati-card-border)] flex items-center justify-between text-[13px]">
                  <span className="font-medium text-[var(--farhati-ink)]">
                    Capacité fixe
                  </span>
                  <span className="font-bold text-[var(--farhati-forest)] tabular-nums">
                    {FIXED_TABLE_CAPACITY} personnes maximum
                  </span>
                </div>

                {tableFormError && (
                  <div className="px-3 py-2 rounded-2xl bg-[var(--farhati-error)]/10 border border-[var(--farhati-error)]/35 flex items-start gap-2 text-[12px] font-medium text-[var(--farhati-error)]">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{tableFormError}</span>
                  </div>
                )}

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

        {/* Assign Guests Picker Modal */}
        {assigningToTable && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Affecter un invité à ${assigningToTable.name}`}
            className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-[#2B352C]/35 backdrop-blur-[2px] sm:p-4"
            onClick={() => setAssigningToTable(null)}
          >
            <div
              className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3.5" />
              <div className="flex items-center justify-between mb-2">
                <div className="min-w-0 pr-2">
                  <h2 className="font-display text-[20px] font-bold text-[var(--farhati-ink)] truncate">
                    {assigningToTable.name}
                  </h2>
                  {(() => {
                    const occupied = getTableOccupiedSeats(assigningToTable.id);
                    const remaining = Math.max(
                      0,
                      FIXED_TABLE_CAPACITY - occupied
                    );
                    const isTableFull = occupied >= FIXED_TABLE_CAPACITY;
                    return (
                      <p className="text-[12px] text-[var(--farhati-ink-muted)] tabular-nums">
                        {occupied}/{FIXED_TABLE_CAPACITY} places ·{" "}
                        {isTableFull
                          ? "Table complète"
                          : `${remaining} restante${remaining > 1 ? "s" : ""}`}
                      </p>
                    );
                  })()}
                </div>
                <button
                  type="button"
                  onClick={() => setAssigningToTable(null)}
                  aria-label="Fermer"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="h-10 px-3 rounded-full bg-[var(--farhati-blush-soft)]/50 border border-[var(--farhati-card-border)] flex items-center gap-2 mb-3">
                <Search className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0" />
                <input
                  type="text"
                  value={assignSearch}
                  onChange={(e) => setAssignSearch(e.target.value)}
                  placeholder="Rechercher un invité..."
                  className="w-full bg-transparent text-[13px] text-[var(--farhati-ink)] focus:outline-none"
                />
              </div>

              {assignError && (
                <div className="mb-3 px-3 py-2 rounded-2xl bg-[var(--farhati-error)]/10 border border-[var(--farhati-error)]/35 flex items-start gap-2 text-[12px] font-medium text-[var(--farhati-error)]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{assignError}</span>
                </div>
              )}

              <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-0.5">
                {candidateGuestsForAssign.length > 0 ? (
                  candidateGuestsForAssign.map((guest) => {
                    const needed = 1 + Math.max(0, guest.companions);
                    const occupied = getTableOccupiedSeats(assigningToTable.id);
                    const remaining = Math.max(
                      0,
                      FIXED_TABLE_CAPACITY - occupied
                    );
                    const isTableFull = occupied >= FIXED_TABLE_CAPACITY;
                    const fits = !isTableFull && needed <= remaining;
                    const currentTableName = guest.tableId
                      ? tableNameById.get(guest.tableId)
                      : "";

                    return (
                      <button
                        key={guest.id}
                        type="button"
                        disabled={!fits}
                        onClick={() => handleAssignGuest(guest)}
                        className={`w-full px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between gap-2 transition-colors ${
                          fits
                            ? "bg-[#FFF9F9] border-[var(--farhati-card-border)] hover:bg-[var(--farhati-blush-soft)]/50 cursor-pointer"
                            : "bg-[#FAF4F4] border-[var(--farhati-error)]/30 opacity-65 cursor-not-allowed"
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="text-[13.5px] font-semibold text-[var(--farhati-ink)] truncate">
                            {guest.firstName} {guest.lastName}
                          </p>
                          <p className="text-[11.5px] text-[var(--farhati-ink-muted)] truncate">
                            {needed} place{needed > 1 ? "s" : ""}
                            {currentTableName
                              ? ` · Actuellement : ${currentTableName}`
                              : " · Sans table"}
                          </p>
                        </div>

                        {fits ? (
                          <span className="h-7 px-2.5 rounded-full bg-[var(--farhati-forest)] text-white text-[11.5px] font-medium inline-flex items-center shrink-0">
                            Assigner
                          </span>
                        ) : (
                          <span className="text-[11px] font-semibold text-[var(--farhati-error)] shrink-0">
                            {isTableFull
                              ? "Table complète"
                              : "Places insuffisantes"}
                          </span>
                        )}
                      </button>
                    );
                  })
                ) : (
                  <div className="py-6 text-center text-[13px] text-[var(--farhati-ink-muted)] flex flex-col items-center gap-1.5">
                    <Users className="w-5 h-5 opacity-70" />
                    <span>Aucun autre invité disponible.</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Move Guest to Another Table Modal */}
        {movingGuest && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Déplacer l'invité"
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2B352C]/40 backdrop-blur-[2px] sm:p-4"
            onClick={() => setMovingGuest(null)}
          >
            <div
              className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3.5" />
              <div className="flex items-center justify-between mb-2">
                <div className="min-w-0 pr-2">
                  <h2 className="font-display text-[20px] font-bold text-[var(--farhati-ink)]">
                    Déplacer l&apos;invité
                  </h2>
                  <p className="text-[12.5px] text-[var(--farhati-ink-muted)] truncate">
                    {movingGuest.firstName} {movingGuest.lastName} ·{" "}
                    {1 + Math.max(0, movingGuest.companions)} place
                    {movingGuest.companions > 0 ? "s" : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMovingGuest(null)}
                  aria-label="Fermer"
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {moveError && (
                <div className="mb-3 px-3 py-2 rounded-2xl bg-[var(--farhati-error)]/10 border border-[var(--farhati-error)]/35 flex items-start gap-2 text-[12px] font-medium text-[var(--farhati-error)]">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{moveError}</span>
                </div>
              )}

              <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-0.5">
                {data.tables.map((t) => {
                  const occupiedExcl = getTableOccupiedSeats(
                    t.id,
                    movingGuest.id
                  );
                  const occupiedTotal = getTableOccupiedSeats(t.id);
                  const remaining = Math.max(
                    0,
                    FIXED_TABLE_CAPACITY - occupiedTotal
                  );
                  const isFull = occupiedTotal >= FIXED_TABLE_CAPACITY;
                  const needed = 1 + Math.max(0, movingGuest.companions);
                  const fits =
                    needed <= FIXED_TABLE_CAPACITY &&
                    occupiedExcl + needed <= FIXED_TABLE_CAPACITY;
                  const isCurrent = movingGuest.tableId === t.id;

                  return (
                    <button
                      key={t.id}
                      type="button"
                      disabled={!isCurrent && !fits}
                      onClick={() => handleMoveGuestTo(t.id)}
                      className={`w-full px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between gap-2 ${
                        isCurrent
                          ? "bg-[var(--farhati-sage-soft)]/60 border-[var(--farhati-forest)] cursor-pointer"
                          : fits
                            ? "bg-[#FFF9F9] border-[var(--farhati-card-border)] hover:bg-[var(--farhati-blush-soft)]/50 cursor-pointer"
                            : "bg-[#FAF4F4] border-[var(--farhati-error)]/30 opacity-65 cursor-not-allowed"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold text-[var(--farhati-ink)] truncate">
                          {t.name}
                        </p>
                        <p className="text-[11.5px] text-[var(--farhati-ink-muted)] tabular-nums">
                          {occupiedTotal}/{FIXED_TABLE_CAPACITY} ·{" "}
                          {isFull
                            ? "Table complète"
                            : `${remaining} restante${remaining > 1 ? "s" : ""}`}
                        </p>
                      </div>
                      {isCurrent ? (
                        <Check className="w-4 h-4 text-[var(--farhati-forest)] shrink-0" />
                      ) : isFull ? (
                        <span className="text-[11px] font-semibold text-[var(--farhati-error)] shrink-0">
                          Table complète
                        </span>
                      ) : !fits ? (
                        <span className="text-[11px] font-semibold text-[var(--farhati-error)] shrink-0">
                          Places insuffisantes
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Confirmation Dialog: Supprimer cette table ? */}
        {deletingTable && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Supprimer cette table ?"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B352C]/40 backdrop-blur-[2px] p-5"
            onClick={() => setDeletingTable(null)}
          >
            <div
              className="w-full max-w-[320px] rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] p-5 shadow-xl text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="font-display text-[22px] font-bold text-[var(--farhati-ink)]">
                Supprimer cette table ?
              </h2>
              <p className="mt-1.5 text-[14px] font-medium text-[var(--farhati-ink-muted)] break-words">
                {deletingTable.name}
              </p>
              <p className="mt-1 text-[12px] text-[var(--farhati-ink-muted)]">
                Les invités qui y sont assis resteront enregistrés mais sans
                table assignée.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setDeletingTable(null)}
                  className="h-10 rounded-full border border-[var(--farhati-card-border)] bg-white text-[13.5px] font-medium text-[var(--farhati-ink)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteTable}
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

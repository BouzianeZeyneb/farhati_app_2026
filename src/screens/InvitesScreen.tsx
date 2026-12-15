import React, { useMemo, useState } from "react";
import {
  AlertCircle,
  Check,
  ChevronLeft,
  Clock,
  Filter,
  MoreVertical,
  Pencil,
  Phone,
  Plus,
  Search,
  Trash2,
  User,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import { HeartDividerFlourish } from "../components/NotesArtwork";
import type { RouteScreenProps } from "../routes";
import {
  FIXED_TABLE_CAPACITY,
  type GuestCategory,
  type GuestStatus,
  type StoreGuestItem,
  useFarhatiStore,
} from "../store/farhatiStore";
import {
  GUEST_CATEGORY_OPTIONS,
  GUEST_STATUS_OPTIONS,
  getGuestInitials,
  getGuestStatusMeta,
} from "../utils/guestHelpers";

type CategoryFilter = "all" | GuestCategory;
type StatusFilter = "all" | GuestStatus;

export function InvitesScreen({ navigate }: RouteScreenProps) {
  const {
    data,
    stats,
    setActiveGuestId,
    deleteGuest,
    assignGuestToTable,
    getTableOccupiedSeats,
  } = useFarhatiStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [tableFilter, setTableFilter] = useState<string>("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Action menu / modals
  const [menuGuest, setMenuGuest] = useState<StoreGuestItem | null>(null);
  const [deletingGuest, setDeletingGuest] = useState<StoreGuestItem | null>(
    null
  );
  const [tableAssignGuest, setTableAssignGuest] =
    useState<StoreGuestItem | null>(null);
  const [tableAssignError, setTableAssignError] = useState("");

  const tableNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const t of data.tables) {
      map.set(t.id, t.name);
    }
    return map;
  }, [data.tables]);

  const categoryCounts = useMemo(() => {
    const counts: Record<CategoryFilter, number> = {
      all: data.invites.length,
      famille: 0,
      amis: 0,
      collegues: 0,
      belle_famille: 0,
    };
    for (const g of data.invites) {
      if (g.category in counts) {
        counts[g.category] += 1;
      }
    }
    return counts;
  }, [data.invites]);

  const filteredGuests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return data.invites.filter((guest) => {
      if (categoryFilter !== "all" && guest.category !== categoryFilter) {
        return false;
      }
      if (statusFilter !== "all" && guest.status !== statusFilter) {
        return false;
      }
      if (tableFilter === "unassigned" && guest.tableId) {
        return false;
      }
      if (
        tableFilter !== "all" &&
        tableFilter !== "unassigned" &&
        guest.tableId !== tableFilter
      ) {
        return false;
      }
      if (q) {
        const fullName = `${guest.firstName} ${guest.lastName}`.toLowerCase();
        const reverseName =
          `${guest.lastName} ${guest.firstName}`.toLowerCase();
        const phone = guest.phone.toLowerCase();
        const tableName = (tableNameById.get(guest.tableId) || "").toLowerCase();
        if (
          !fullName.includes(q) &&
          !reverseName.includes(q) &&
          !phone.includes(q) &&
          !tableName.includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [
    data.invites,
    searchQuery,
    categoryFilter,
    statusFilter,
    tableFilter,
    tableNameById,
  ]);

  const hasSecondaryFilters = statusFilter !== "all" || tableFilter !== "all";

  const handleOpenAddGuest = () => {
    setActiveGuestId(null);
    navigate("invite-editeur");
  };

  const handleEditGuest = (guest: StoreGuestItem) => {
    setMenuGuest(null);
    setActiveGuestId(guest.id);
    navigate("invite-editeur");
  };

  const handleOpenTableAssign = (guest: StoreGuestItem) => {
    setMenuGuest(null);
    setTableAssignError("");
    setTableAssignGuest(guest);
  };

  const handleSelectTableForGuest = (targetTableId: string) => {
    if (!tableAssignGuest) return;
    const res = assignGuestToTable(tableAssignGuest.id, targetTableId);
    if (!res.ok) {
      setTableAssignError(res.error);
      return;
    }
    setTableAssignError("");
    setTableAssignGuest(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingGuest) return;
    deleteGuest(deletingGuest.id);
    setDeletingGuest(null);
  };

  return (
    <div className="relative grow shrink-0 min-h-full flex flex-col justify-between gap-3 pb-2">
      <FloralDecor variant="blush-shell" />

      <div className="relative z-10 flex flex-col gap-3">
        {/* Top Row: Back | FARHATI Crown Lockup | Tables Shortcut */}
        <header className="flex items-center justify-between pt-0.5">
          <button
            type="button"
            onClick={() => navigate("plus")}
            aria-label="Retour au menu Plus"
            className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-6 h-6" strokeWidth={1.9} />
          </button>

          {/* Compact FARHATI Crown & Wordmark */}
          <div className="flex flex-col items-center select-none pointer-events-none -mt-0.5">
            <svg
              viewBox="0 0 110 48"
              className="w-12 h-6 drop-shadow-[0_1px_1px_rgba(180,136,56,0.18)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient
                  id="invitesCrownGold"
                  x1="0%"
                  y1="0%"
                  x2="100%"
                  y2="100%"
                >
                  <stop offset="0%" stopColor="#E6C984" />
                  <stop offset="50%" stopColor="#C49A45" />
                  <stop offset="100%" stopColor="#9A7228" />
                </linearGradient>
              </defs>
              <path
                d="M25 39 L20 19 L36 28 L45 13 L55 22 L65 13 L74 28 L90 19 L85 39 Z"
                fill="#FDF4DF"
                fillOpacity="0.45"
                stroke="url(#invitesCrownGold)"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
              <circle cx="20" cy="17" r="2.2" fill="url(#invitesCrownGold)" />
              <circle cx="45" cy="11" r="2" fill="url(#invitesCrownGold)" />
              <circle cx="55" cy="7" r="2.6" fill="url(#invitesCrownGold)" />
              <circle cx="65" cy="11" r="2" fill="url(#invitesCrownGold)" />
              <circle cx="90" cy="17" r="2.2" fill="url(#invitesCrownGold)" />
            </svg>
            <span className="font-display text-[17px] leading-none font-medium tracking-[0.2em] text-[var(--farhati-forest)]">
              FARHATI
            </span>
          </div>

          <button
            type="button"
            onClick={() => navigate("tables")}
            aria-label="Gestion des tables"
            className="h-9 px-2.5 -mr-0.5 rounded-full bg-[#FFF9F9]/90 border border-[var(--farhati-card-border)] flex items-center gap-1.5 text-[12px] font-semibold text-[var(--farhati-forest)] shadow-xs hover:bg-white transition-colors cursor-pointer shrink-0"
          >
            <UtensilsCrossed className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Tables</span>
          </button>
        </header>

        {/* Title with Group Icon & Heart Divider */}
        <div className="flex flex-col items-center -mt-0.5">
          <div className="flex items-center justify-center gap-2">
            <Users
              className="w-6 h-6 text-[var(--farhati-forest)] shrink-0"
              strokeWidth={1.85}
            />
            <h1 className="font-display text-[24px] font-bold text-[var(--farhati-ink)] tracking-tight leading-none">
              Gestion des invités
            </h1>
          </div>
          <HeartDividerFlourish className="mt-1.5" />
        </div>

        {/* Search Input + Sage Filter Button */}
        <div className="flex items-center gap-2">
          <div className="flex-1 h-11 px-3.5 rounded-full bg-[#FFF9F9]/92 border border-[var(--farhati-card-border)] shadow-[0_6px_14px_-10px_rgba(120,76,82,0.2)] flex items-center gap-2 focus-within:border-[var(--farhati-forest)] transition-colors">
            <Search className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un invité..."
              aria-label="Rechercher un invité"
              className="w-full bg-transparent text-[13.5px] text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Effacer la recherche"
                className="w-6 h-6 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsFilterOpen(true)}
            aria-label="Filtrer par statut ou table"
            className={`relative w-11 h-11 rounded-full border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              hasSecondaryFilters
                ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)] text-[var(--farhati-on-primary)]"
                : "bg-[var(--farhati-sage-soft)]/75 border-[var(--farhati-card-border)] text-[var(--farhati-forest)] hover:bg-[var(--farhati-sage-soft)]"
            }`}
          >
            <Filter className="w-[18px] h-[18px]" strokeWidth={1.9} />
            {hasSecondaryFilters && (
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[var(--farhati-champagne)]"
              />
            )}
          </button>
        </div>

        {/* 4 Stat Cards: Total | Confirmés | En attente | Refusés */}
        <section
          aria-label="Statistiques des invités"
          className="grid grid-cols-4 gap-2"
        >
          <button
            type="button"
            onClick={() => setStatusFilter("all")}
            className={`farhati-blush-card px-1.5 py-2.5 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
              statusFilter === "all"
                ? "ring-1 ring-[var(--farhati-champagne)]/70"
                : "opacity-90 hover:opacity-100"
            }`}
          >
            <Users
              className="w-5 h-5 text-[var(--farhati-forest)] mb-1"
              strokeWidth={1.9}
            />
            <span className="text-[11px] font-medium text-[var(--farhati-ink-muted)] leading-tight">
              Total
            </span>
            <span className="text-[17px] font-bold text-[var(--farhati-ink)] tabular-nums leading-tight mt-0.5">
              {stats.guestsTotalCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              setStatusFilter((prev) =>
                prev === "confirme" ? "all" : "confirme"
              )
            }
            className={`farhati-blush-card px-1.5 py-2.5 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
              statusFilter === "confirme"
                ? "ring-2 ring-[var(--farhati-success)]"
                : ""
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-[var(--farhati-success)] text-white flex items-center justify-center mb-1">
              <Check className="w-3.5 h-3.5" strokeWidth={2.6} />
            </span>
            <span className="text-[11px] font-medium text-[var(--farhati-ink-muted)] leading-tight">
              Confirmés
            </span>
            <span className="text-[17px] font-bold text-[var(--farhati-ink)] tabular-nums leading-tight mt-0.5">
              {stats.guestsConfirmedCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              setStatusFilter((prev) =>
                prev === "en_attente" ? "all" : "en_attente"
              )
            }
            className={`farhati-blush-card px-1.5 py-2.5 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
              statusFilter === "en_attente"
                ? "ring-2 ring-[#C9923E]"
                : ""
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-[#FBE5BE] text-[#9A6518] flex items-center justify-center mb-1">
              <Clock className="w-3.5 h-3.5" strokeWidth={2.2} />
            </span>
            <span className="text-[11px] font-medium text-[var(--farhati-ink-muted)] leading-tight">
              En attente
            </span>
            <span className="text-[17px] font-bold text-[var(--farhati-ink)] tabular-nums leading-tight mt-0.5">
              {stats.guestsPendingCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              setStatusFilter((prev) => (prev === "refuse" ? "all" : "refuse"))
            }
            className={`farhati-blush-card px-1.5 py-2.5 flex flex-col items-center justify-center text-center transition-all cursor-pointer ${
              statusFilter === "refuse"
                ? "ring-2 ring-[var(--farhati-error)]"
                : ""
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-[#FAD9DF] text-[var(--farhati-error)] flex items-center justify-center mb-1">
              <X className="w-3.5 h-3.5" strokeWidth={2.6} />
            </span>
            <span className="text-[11px] font-medium text-[var(--farhati-ink-muted)] leading-tight">
              Refusés
            </span>
            <span className="text-[17px] font-bold text-[var(--farhati-ink)] tabular-nums leading-tight mt-0.5">
              {stats.guestsRefusedCount}
            </span>
          </button>
        </section>

        {/* Horizontal Category Filter Pills */}
        <div
          role="tablist"
          aria-label="Filtrer par catégorie d'invité"
          className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={categoryFilter === "all"}
            onClick={() => setCategoryFilter("all")}
            className={`h-9 px-3.5 rounded-full text-[12.5px] font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 ${
              categoryFilter === "all"
                ? "bg-[var(--farhati-forest)] text-[var(--farhati-on-primary)] shadow-xs"
                : "bg-[#FFF9F9]/88 border border-[var(--farhati-card-border)] text-[var(--farhati-ink)] hover:bg-white"
            }`}
          >
            Tous ({categoryCounts.all})
          </button>

          {GUEST_CATEGORY_OPTIONS.map((cat) => {
            const isActive = categoryFilter === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setCategoryFilter(cat.id)}
                className={`h-9 px-3.5 rounded-full text-[12.5px] font-medium whitespace-nowrap transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? "bg-[var(--farhati-forest)] text-[var(--farhati-on-primary)] shadow-xs"
                    : "bg-[#FFF9F9]/88 border border-[var(--farhati-card-border)] text-[var(--farhati-ink)] hover:bg-white"
                }`}
              >
                {cat.label} ({categoryCounts[cat.id]})
              </button>
            );
          })}
        </div>

        {/* Active Secondary Filter Chip Summary */}
        {hasSecondaryFilters && (
          <div className="flex items-center justify-between px-3 py-1.5 rounded-2xl bg-[#FFF9F9]/85 border border-[var(--farhati-card-border)] text-[12px] text-[var(--farhati-ink-muted)]">
            <span className="truncate">
              Filtre actif :{" "}
              <strong className="text-[var(--farhati-ink)]">
                {statusFilter !== "all"
                  ? getGuestStatusMeta(statusFilter).label
                  : ""}
                {statusFilter !== "all" && tableFilter !== "all" ? " · " : ""}
                {tableFilter === "unassigned"
                  ? "Sans table"
                  : tableFilter !== "all"
                    ? tableNameById.get(tableFilter) || "Table"
                    : ""}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => {
                setStatusFilter("all");
                setTableFilter("all");
              }}
              className="text-[var(--farhati-error)] font-semibold ml-2 shrink-0 cursor-pointer hover:underline"
            >
              Réinitialiser
            </button>
          </div>
        )}

        {/* Guest List */}
        <section aria-label="Liste des invités" className="flex flex-col gap-2">
          {filteredGuests.length > 0 ? (
            filteredGuests.map((guest) => {
              const statusMeta = getGuestStatusMeta(guest.status);
              const tableName = guest.tableId
                ? tableNameById.get(guest.tableId)
                : "";
              const fullName = `${guest.firstName} ${guest.lastName}`.trim();

              return (
                <article
                  key={guest.id}
                  className="farhati-blush-card px-3 py-2.5 flex items-center gap-2.5 hover:bg-[#FFFDFD]/95 transition-colors"
                >
                  {/* Circular Avatar */}
                  <button
                    type="button"
                    onClick={() => handleEditGuest(guest)}
                    aria-label={`Modifier ${fullName}`}
                    className="w-11 h-11 rounded-full bg-[var(--farhati-blush-soft)] border border-[var(--farhati-card-border)] overflow-hidden flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    {guest.photo ? (
                      <img
                        src={guest.photo}
                        alt={fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[13px] font-bold text-[var(--farhati-forest)]">
                        {getGuestInitials(guest.firstName, guest.lastName)}
                      </span>
                    )}
                  </button>

                  {/* Name, Phone, Optional Table & Companions */}
                  <button
                    type="button"
                    onClick={() => handleEditGuest(guest)}
                    className="flex-1 min-w-0 text-left cursor-pointer"
                  >
                    <h2 className="text-[14.5px] font-semibold text-[var(--farhati-ink)] truncate leading-snug">
                      {fullName}
                    </h2>
                    <div className="flex items-center gap-1.5 text-[12px] text-[var(--farhati-ink-muted)] mt-0.5 tabular-nums">
                      <Phone className="w-3 h-3 shrink-0" strokeWidth={1.9} />
                      <span className="truncate">{guest.phone}</span>
                    </div>
                    {(tableName || guest.companions > 0) && (
                      <p className="text-[11px] text-[var(--farhati-forest)]/85 mt-0.5 truncate tabular-nums">
                        {tableName
                          ? `${tableName} (${getTableOccupiedSeats(guest.tableId)}/${FIXED_TABLE_CAPACITY})`
                          : "Sans table"}
                        {guest.companions > 0
                          ? ` · +${guest.companions} accomp.`
                          : ""}
                      </p>
                    )}
                  </button>

                  {/* Status Badge + 3-Dot Action Menu */}
                  <div className="flex items-center gap-1 shrink-0 -mr-1">
                    <span
                      className={`px-2.5 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap ${statusMeta.badgeClass}`}
                    >
                      {statusMeta.label}
                    </span>

                    <button
                      type="button"
                      onClick={() => setMenuGuest(guest)}
                      aria-label={`Actions pour ${fullName}`}
                      className="w-9 h-10 min-w-[36px] min-h-[40px] rounded-xl flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] hover:text-[var(--farhati-ink)] transition-colors cursor-pointer"
                    >
                      <MoreVertical className="w-[18px] h-[18px]" />
                    </button>
                  </div>
                </article>
              );
            })
          ) : (
            <div className="farhati-blush-card px-5 py-9 text-center flex flex-col items-center justify-center gap-2">
              <div className="w-12 h-12 rounded-full bg-[var(--farhati-sage-soft)]/60 border border-[var(--farhati-card-border)] flex items-center justify-center text-[var(--farhati-forest)] mb-0.5">
                <Users className="w-6 h-6" strokeWidth={1.75} />
              </div>
              {data.invites.length === 0 ? (
                <>
                  <p className="text-[15px] font-semibold text-[var(--farhati-ink)]">
                    Aucun invité pour le moment
                  </p>
                  <p className="text-[13px] text-[var(--farhati-ink-muted)] max-w-[250px] leading-relaxed">
                    Ajoutez vos invités pour suivre les confirmations et
                    organiser vos tables sereinement.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-[14.5px] font-semibold text-[var(--farhati-ink)]">
                    Aucun invité correspondant
                  </p>
                  <p className="text-[12.5px] text-[var(--farhati-ink-muted)]">
                    Modifiez votre recherche ou vos filtres pour afficher la
                    liste.
                  </p>
                </>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Bottom CTA: + Ajouter un invité */}
      <div className="relative z-10 flex justify-center pt-1 pb-1">
        <button
          type="button"
          onClick={handleOpenAddGuest}
          className="farhati-btn-primary h-[46px] px-7 text-[15px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2.2} />
          <span>Ajouter un invité</span>
        </button>
      </div>

      {/* Filter Bottom Sheet */}
      {isFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filtrer les invités"
          className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-[#2B352C]/35 backdrop-blur-[2px] sm:p-4"
          onClick={() => setIsFilterOpen(false)}
        >
          <div
            className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3.5" />
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="font-display text-[21px] font-bold text-[var(--farhati-ink)]">
                Filtrer la liste
              </h2>
              <button
                type="button"
                onClick={() => setIsFilterOpen(false)}
                aria-label="Fermer"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <p className="text-[12.5px] font-semibold text-[var(--farhati-ink)] mb-2">
                  Statut de présence
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setStatusFilter("all")}
                    className={`h-9 px-3.5 rounded-full text-[12.5px] font-medium cursor-pointer ${
                      statusFilter === "all"
                        ? "bg-[var(--farhati-forest)] text-white"
                        : "bg-[var(--farhati-blush-soft)]/70 border border-[var(--farhati-card-border)] text-[var(--farhati-ink)]"
                    }`}
                  >
                    Tous
                  </button>
                  {GUEST_STATUS_OPTIONS.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStatusFilter(st.id)}
                      className={`h-9 px-3.5 rounded-full text-[12.5px] font-medium cursor-pointer ${
                        statusFilter === st.id
                          ? "bg-[var(--farhati-forest)] text-white"
                          : "bg-[var(--farhati-blush-soft)]/70 border border-[var(--farhati-card-border)] text-[var(--farhati-ink)]"
                      }`}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-[12.5px] font-semibold text-[var(--farhati-ink)]">
                    Table assignée
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setIsFilterOpen(false);
                      navigate("tables");
                    }}
                    className="text-[12px] font-semibold text-[var(--farhati-forest)] hover:underline cursor-pointer"
                  >
                    Gérer les tables
                  </button>
                </div>
                <select
                  value={tableFilter}
                  onChange={(e) => setTableFilter(e.target.value)}
                  aria-label="Filtrer par table"
                  className="w-full h-11 px-3.5 rounded-2xl bg-[var(--farhati-blush-soft)]/50 border border-[var(--farhati-card-border)] text-[13.5px] text-[var(--farhati-ink)] focus:outline-none focus:border-[var(--farhati-forest)]"
                >
                  <option value="all">Toutes les tables</option>
                  <option value="unassigned">Invités sans table</option>
                  {data.tables.map((t) => {
                    const occupied = getTableOccupiedSeats(t.id);
                    return (
                      <option key={t.id} value={t.id}>
                        {t.name} ({occupied}/{FIXED_TABLE_CAPACITY}
                        {occupied >= FIXED_TABLE_CAPACITY
                          ? " · Table complète"
                          : ""}
                        )
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("all");
                    setTableFilter("all");
                  }}
                  className="h-10 rounded-full border border-[var(--farhati-card-border)] text-[13.5px] font-medium text-[var(--farhati-ink)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
                >
                  Réinitialiser
                </button>
                <button
                  type="button"
                  onClick={() => setIsFilterOpen(false)}
                  className="farhati-btn-primary h-10 text-[13.5px] font-medium cursor-pointer"
                >
                  Appliquer
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3-Dot Action Menu Sheet */}
      {menuGuest && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Options de l'invité"
          className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-[#2B352C]/35 backdrop-blur-[2px] sm:p-4"
          onClick={() => setMenuGuest(null)}
        >
          <div
            className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3.5" />
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-full bg-[var(--farhati-blush-soft)] border border-[var(--farhati-card-border)] flex items-center justify-center text-[var(--farhati-forest)] shrink-0">
                  <User className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <h2 className="font-display text-[19px] font-bold text-[var(--farhati-ink)] truncate">
                    {menuGuest.firstName} {menuGuest.lastName}
                  </h2>
                  <p className="text-[12px] text-[var(--farhati-ink-muted)] truncate">
                    {menuGuest.phone}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMenuGuest(null)}
                aria-label="Fermer"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={() => handleEditGuest(menuGuest)}
                className="w-full h-11 px-4 rounded-2xl bg-[var(--farhati-blush-soft)]/55 border border-[var(--farhati-card-border)] flex items-center gap-3 text-[14px] font-medium text-[var(--farhati-ink)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
              >
                <Pencil className="w-4 h-4 text-[var(--farhati-forest)]" />
                <span>Modifier l&apos;invité</span>
              </button>

              <button
                type="button"
                onClick={() => handleOpenTableAssign(menuGuest)}
                className="w-full h-11 px-4 rounded-2xl bg-[var(--farhati-blush-soft)]/55 border border-[var(--farhati-card-border)] flex items-center gap-3 text-[14px] font-medium text-[var(--farhati-ink)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer"
              >
                <UtensilsCrossed className="w-4 h-4 text-[var(--farhati-forest)]" />
                <span>
                  {menuGuest.tableId
                    ? "Changer de table"
                    : "Assigner à une table"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const target = menuGuest;
                  setMenuGuest(null);
                  setDeletingGuest(target);
                }}
                className="w-full h-11 px-4 rounded-2xl bg-[var(--farhati-error)]/8 border border-[var(--farhati-error)]/30 flex items-center gap-3 text-[14px] font-medium text-[var(--farhati-error)] hover:bg-[var(--farhati-error)]/14 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                <span>Supprimer l&apos;invité</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Quick Table Assignment Modal */}
      {tableAssignGuest && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Choisir une table"
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#2B352C]/40 backdrop-blur-[2px] sm:p-4"
          onClick={() => setTableAssignGuest(null)}
        >
          <div
            className="w-full max-w-[390px] rounded-t-3xl sm:rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] px-5 pt-4 pb-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1 rounded-full bg-[var(--farhati-card-border)] mx-auto mb-3.5" />
            <div className="flex items-center justify-between mb-2">
              <div className="min-w-0 pr-2">
                <h2 className="font-display text-[20px] font-bold text-[var(--farhati-ink)]">
                  Assigner une table
                </h2>
                <p className="text-[12.5px] text-[var(--farhati-ink-muted)] truncate">
                  {tableAssignGuest.firstName} {tableAssignGuest.lastName} ·{" "}
                  {1 + Math.max(0, tableAssignGuest.companions)} place
                  {tableAssignGuest.companions > 0 ? "s" : ""} requise
                  {tableAssignGuest.companions > 0 ? "s" : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTableAssignGuest(null)}
                aria-label="Fermer"
                className="w-8 h-8 rounded-full flex items-center justify-center text-[var(--farhati-ink-muted)] hover:bg-[var(--farhati-blush-soft)] cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {tableAssignError && (
              <div className="mb-3 px-3 py-2 rounded-2xl bg-[var(--farhati-error)]/10 border border-[var(--farhati-error)]/35 flex items-start gap-2 text-[12px] font-medium text-[var(--farhati-error)]">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{tableAssignError}</span>
              </div>
            )}

            {data.tables.length === 0 ? (
              <div className="py-5 text-center flex flex-col items-center gap-2.5">
                <p className="text-[13.5px] text-[var(--farhati-ink-muted)]">
                  Aucune table n&apos;a encore été créée.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setTableAssignGuest(null);
                    navigate("tables");
                  }}
                  className="farhati-btn-primary h-10 px-5 text-[13.5px] font-medium cursor-pointer"
                >
                  Créer une table
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-0.5">
                <button
                  type="button"
                  onClick={() => handleSelectTableForGuest("")}
                  className={`w-full px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between text-[13.5px] cursor-pointer ${
                    !tableAssignGuest.tableId
                      ? "bg-[var(--farhati-sage-soft)]/60 border-[var(--farhati-forest)] font-semibold text-[var(--farhati-forest)]"
                      : "bg-[var(--farhati-blush-soft)]/45 border-[var(--farhati-card-border)] text-[var(--farhati-ink)]"
                  }`}
                >
                  <span>Aucune table</span>
                  {!tableAssignGuest.tableId && <Check className="w-4 h-4" />}
                </button>

                {data.tables.map((t) => {
                  const occupiedExcl = getTableOccupiedSeats(
                    t.id,
                    tableAssignGuest.id
                  );
                  const occupiedTotal = getTableOccupiedSeats(t.id);
                  const needed = 1 + Math.max(0, tableAssignGuest.companions);
                  const remaining = Math.max(
                    0,
                    FIXED_TABLE_CAPACITY - occupiedTotal
                  );
                  const isFull = occupiedTotal >= FIXED_TABLE_CAPACITY;
                  const fits =
                    needed <= FIXED_TABLE_CAPACITY &&
                    occupiedExcl + needed <= FIXED_TABLE_CAPACITY;
                  const isCurrent = tableAssignGuest.tableId === t.id;

                  return (
                    <button
                      key={t.id}
                      type="button"
                      disabled={!isCurrent && !fits}
                      onClick={() => handleSelectTableForGuest(t.id)}
                      className={`w-full px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between gap-2 transition-colors ${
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
                            : `${remaining} place${remaining > 1 ? "s" : ""} restante${remaining > 1 ? "s" : ""}`}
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
            )}
          </div>
        </div>
      )}

      {/* Confirmation Dialog: Supprimer cet invité ? */}
      {deletingGuest && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Supprimer cet invité ?"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B352C]/40 backdrop-blur-[2px] p-5"
          onClick={() => setDeletingGuest(null)}
        >
          <div
            className="w-full max-w-[320px] rounded-3xl bg-[#FFFDFB] border border-[var(--farhati-card-border)] p-5 shadow-xl text-center"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="font-display text-[22px] font-bold text-[var(--farhati-ink)]">
              Supprimer cet invité ?
            </h2>
            <p className="mt-1.5 text-[14px] font-medium text-[var(--farhati-ink-muted)] break-words">
              {deletingGuest.firstName} {deletingGuest.lastName}
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingGuest(null)}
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
    </div>
  );
}

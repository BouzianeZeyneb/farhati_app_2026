import React, { useMemo, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Filter,
  Plus,
  Search,
  X,
} from "lucide-react";
import { FloralDecor } from "../components/FloralDecor";
import { HeartDividerFlourish } from "../components/NotesArtwork";
import {
  ArticleEditorModal,
  BagCategoryPhoto,
  CartonMiniIcon,
  CategoryPhotoCardsGrid,
  ContainerThumbnail,
  FarhatiCrownWordmark,
  ValiseMiniIcon,
} from "../components/ValisesArtwork";
import type { RouteScreenProps } from "../routes";
import {
  type BagItemCategory,
  type StoreBagArticle,
  type StoreBagContainer,
  useFarhatiStore,
} from "../store/farhatiStore";
import {
  BAG_STATUS_OPTIONS,
  getBagCategoryMeta,
  getBagStatusMeta,
  normalizeBagStatus,
  type TwoBagStatus,
} from "../utils/valisesHelpers";

type ContainerTypeFilter = "all" | "valise" | "carton";
type ContainerStatusFilter = "all" | TwoBagStatus;

interface GlobalArticleSearchMatch {
  container: StoreBagContainer;
  article: StoreBagArticle;
  categoryLabel: string;
}

export function ValisesScreen({ navigate }: RouteScreenProps) {
  const { data, setActiveBagId, updateBagContainer, addBagArticle } =
    useFarhatiStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<ContainerTypeFilter>("all");
  const [statusFilter, setStatusFilter] =
    useState<ContainerStatusFilter>("all");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // Quick Add Article Modal from main screen or category cards
  const [isAddArticleOpen, setIsAddArticleOpen] = useState(false);
  const [preselectedCategory, setPreselectedCategory] =
    useState<BagItemCategory>("robe");

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Global search across ALL suitcases and ALL cartons
  const globalArticleMatches = useMemo<GlobalArticleSearchMatch[]>(() => {
    if (!normalizedQuery) return [];
    const matches: GlobalArticleSearchMatch[] = [];
    for (const container of data.valises) {
      for (const article of container.articles) {
        const categoryMeta = getBagCategoryMeta(article.category);
        const matchesName = article.name
          .toLowerCase()
          .includes(normalizedQuery);
        const matchesCategory = categoryMeta.label
          .toLowerCase()
          .includes(normalizedQuery);
        if (matchesName || matchesCategory) {
          matches.push({
            container,
            article,
            categoryLabel: categoryMeta.label,
          });
        }
      }
    }
    return matches;
  }, [data.valises, normalizedQuery]);

  const filteredResults = useMemo(() => {
    return data.valises
      .filter((container) => {
        if (typeFilter !== "all" && container.type !== typeFilter) {
          return false;
        }
        const normalizedStatus = normalizeBagStatus(container.status);
        if (statusFilter !== "all" && normalizedStatus !== statusFilter) {
          return false;
        }
        if (!normalizedQuery) return true;

        const containerMatches =
          container.codeNumber.toLowerCase().includes(normalizedQuery) ||
          container.name.toLowerCase().includes(normalizedQuery) ||
          (container.notes || "").toLowerCase().includes(normalizedQuery);

        const articleMatches = container.articles.some((art) => {
          const catLabel = getBagCategoryMeta(art.category).label.toLowerCase();
          return (
            art.name.toLowerCase().includes(normalizedQuery) ||
            catLabel.includes(normalizedQuery)
          );
        });
        return containerMatches || articleMatches;
      })
      .map((container) => {
        const matchedArticles = normalizedQuery
          ? container.articles.filter((art) => {
              const catLabel = getBagCategoryMeta(
                art.category
              ).label.toLowerCase();
              return (
                art.name.toLowerCase().includes(normalizedQuery) ||
                catLabel.includes(normalizedQuery)
              );
            })
          : [];
        return { container, matchedArticles };
      });
  }, [data.valises, normalizedQuery, typeFilter, statusFilter]);

  const hasSecondaryFilters = statusFilter !== "all";

  const handleOpenDetails = (id: string) => {
    setActiveBagId(id);
    navigate("valise-details");
  };

  const handleCreateNew = () => {
    setActiveBagId(null);
    navigate("valise-editeur");
  };

  const handleOpenQuickAddArticle = (category: BagItemCategory = "robe") => {
    if (data.valises.length === 0) {
      handleCreateNew();
      return;
    }
    setPreselectedCategory(category);
    setIsAddArticleOpen(true);
  };

  const handleToggleQuickStatus = (
    e: React.MouseEvent,
    containerId: string,
    currentStatus: string
  ) => {
    e.stopPropagation();
    const next: TwoBagStatus =
      normalizeBagStatus(currentStatus) === "prete"
        ? "en_preparation"
        : "prete";
    updateBagContainer(containerId, { status: next });
  };

  return (
    <div className="relative grow shrink-0 min-h-full flex flex-col justify-between gap-3 pb-2">
      <FloralDecor variant="blush-shell" />

      <div className="relative z-10 flex flex-col gap-3">
        {/* Top Row: Back | FARHATI Crown Lockup | Centered Spacer (identical to Gestion des invités) */}
        <header className="flex items-center justify-between pt-0.5">
          <button
            type="button"
            onClick={() => navigate("plus")}
            aria-label="Retour au menu Plus"
            className="w-10 h-10 -ml-1 rounded-full flex items-center justify-center text-[var(--farhati-ink)] hover:bg-white/60 transition-colors cursor-pointer shrink-0"
          >
            <ChevronLeft className="w-6 h-6" strokeWidth={1.9} />
          </button>

          <FarhatiCrownWordmark />

          <div className="w-10 shrink-0" aria-hidden="true" />
        </header>

        {/* Title with Suitcase Icon & Heart Divider */}
        <div className="flex flex-col items-center -mt-0.5">
          <div className="flex items-center justify-center gap-2">
            <ValiseMiniIcon className="w-6 h-6" tone="forest" />
            <h1 className="font-display text-[24px] font-bold text-[var(--farhati-ink)] tracking-tight leading-none">
              Mes valises &amp; cartons
            </h1>
          </div>
          <HeartDividerFlourish className="mt-1.5" />
        </div>

        {/* Search Input + Sage Circular Filter Button */}
        <div className="flex items-center gap-2">
          <div className="flex-1 h-11 px-3.5 rounded-full bg-[#FFF9F9]/92 border border-[var(--farhati-card-border)] shadow-[0_6px_14px_-10px_rgba(120,76,82,0.2)] flex items-center gap-2 focus-within:border-[var(--farhati-forest)] transition-colors">
            <Search className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Rechercher un article..."
              aria-label="Rechercher un article"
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
            aria-label="Filtrer par statut"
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

        {/* 3 Filter Tabs: Tous | Valises | Cartons */}
        <div
          role="tablist"
          aria-label="Filtrer par type de contenant"
          className="grid grid-cols-3 gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={typeFilter === "all"}
            onClick={() => setTypeFilter("all")}
            className={`min-h-[40px] px-2.5 rounded-full text-[13px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              typeFilter === "all"
                ? "bg-[var(--farhati-forest)] text-[var(--farhati-on-primary)] shadow-xs"
                : "bg-[#FFF9F9]/88 border border-[var(--farhati-card-border)] text-[var(--farhati-ink)] hover:bg-white"
            }`}
          >
            <ValiseMiniIcon
              className="w-4 h-4"
              tone={typeFilter === "all" ? "white" : "brown"}
            />
            <span>Tous</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={typeFilter === "valise"}
            onClick={() => setTypeFilter("valise")}
            className={`min-h-[40px] px-2.5 rounded-full text-[13px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              typeFilter === "valise"
                ? "bg-[var(--farhati-forest)] text-[var(--farhati-on-primary)] shadow-xs"
                : "bg-[#FFF9F9]/88 border border-[var(--farhati-card-border)] text-[var(--farhati-ink)] hover:bg-white"
            }`}
          >
            <ValiseMiniIcon
              className="w-4 h-4"
              tone={typeFilter === "valise" ? "white" : "brown"}
            />
            <span>Valises</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={typeFilter === "carton"}
            onClick={() => setTypeFilter("carton")}
            className={`min-h-[40px] px-2.5 rounded-full text-[13px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
              typeFilter === "carton"
                ? "bg-[var(--farhati-forest)] text-[var(--farhati-on-primary)] shadow-xs"
                : "bg-[#FFF9F9]/88 border border-[var(--farhati-card-border)] text-[var(--farhati-ink)] hover:bg-white"
            }`}
          >
            <CartonMiniIcon
              className="w-4 h-4"
              tone={typeFilter === "carton" ? "white" : "brown"}
            />
            <span>Cartons</span>
          </button>
        </div>

        {/* Active Secondary Filter Chip Summary */}
        {hasSecondaryFilters && (
          <div className="flex items-center justify-between px-3 py-1.5 rounded-2xl bg-[#FFF9F9]/85 border border-[var(--farhati-card-border)] text-[12px] text-[var(--farhati-ink-muted)]">
            <span className="truncate">
              Filtre actif :{" "}
              <strong className="text-[var(--farhati-ink)]">
                {getBagStatusMeta(statusFilter).label}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className="text-[var(--farhati-error)] font-semibold ml-2 shrink-0 cursor-pointer hover:underline"
            >
              Réinitialiser
            </button>
          </div>
        )}

        {/* Global Article Search Results across ALL suitcases and ALL cartons */}
        {normalizedQuery && (
          <section
            aria-label="Résultats de recherche d'articles"
            className="flex flex-col gap-2"
          >
            <div className="flex items-center justify-between px-0.5">
              <h2 className="font-display text-[17px] font-bold text-[var(--farhati-ink)]">
                Articles trouvés ({globalArticleMatches.length})
              </h2>
              <span className="text-[11.5px] text-[var(--farhati-ink-muted)]">
                Toutes valises &amp; cartons
              </span>
            </div>

            {globalArticleMatches.length > 0 ? (
              <div className="flex flex-col gap-2">
                {globalArticleMatches.map(
                  ({ container, article, categoryLabel }) => (
                    <button
                      key={`${container.id}-${article.id}`}
                      type="button"
                      onClick={() => handleOpenDetails(container.id)}
                      className="farhati-blush-card p-2.5 flex items-center gap-3 text-left hover:bg-[#FFFDFD] transition-colors cursor-pointer"
                    >
                      <BagCategoryPhoto
                        category={article.category}
                        className="w-12 h-12 rounded-xl"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-[14px] font-bold text-[var(--farhati-ink)] truncate">
                          {article.name}
                        </p>
                        <p className="text-[11.5px] text-[var(--farhati-ink-muted)] truncate">
                          {categoryLabel}
                        </p>
                        <div className="mt-1 flex items-center gap-1.5 flex-wrap">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#DCE7D5] text-[var(--farhati-forest)] text-[11px] font-bold">
                            Quantité :{" "}
                            {Math.max(1, Math.floor(article.quantity || 1))}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FBF0ED] border border-[var(--farhati-card-border)] text-[var(--farhati-ink)] text-[11px] font-semibold">
                            {container.type === "valise" ? (
                              <ValiseMiniIcon
                                className="w-3 h-3"
                                tone="brown"
                              />
                            ) : (
                              <CartonMiniIcon
                                className="w-3 h-3"
                                tone="brown"
                              />
                            )}
                            <span>{container.codeNumber}</span>
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[var(--farhati-ink-muted)] shrink-0" />
                    </button>
                  )
                )}
              </div>
            ) : (
              <div className="farhati-blush-card px-4 py-3 text-center text-[12.5px] text-[var(--farhati-ink-muted)]">
                Aucun article nommé « {searchQuery.trim()} » dans vos valises ou
                cartons.
              </div>
            )}
          </section>
        )}

        {/* Visual Categories Strip with Real Photos */}
        {!normalizedQuery && (
          <section aria-label="Catégories d'articles" className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between px-0.5">
              <h2 className="text-[12.5px] font-semibold text-[var(--farhati-ink)]">
                Catégories
              </h2>
              {data.valises.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleOpenQuickAddArticle("robe")}
                  className="text-[12px] font-semibold text-[var(--farhati-forest)] hover:underline cursor-pointer"
                >
                  + Ajouter un article
                </button>
              )}
            </div>
            <CategoryPhotoCardsGrid
              variant="strip"
              onSelect={(cat) => handleOpenQuickAddArticle(cat)}
            />
          </section>
        )}

        {/* Containers List */}
        <section
          aria-label="Liste des valises et cartons"
          className="flex flex-col gap-2.5"
        >
          {filteredResults.length > 0 ? (
            filteredResults.map(({ container, matchedArticles }) => {
              const status = normalizeBagStatus(container.status);
              const isReady = status === "prete";

              // Prioritize matched articles when searching
              const orderedArticles =
                matchedArticles.length > 0
                  ? [
                      ...matchedArticles,
                      ...container.articles.filter(
                        (a) => !matchedArticles.some((m) => m.id === a.id)
                      ),
                    ]
                  : container.articles;
              const previewArticles = orderedArticles.slice(0, 4);
              const remainingCount = Math.max(
                0,
                orderedArticles.length - previewArticles.length
              );

              return (
                <article
                  key={container.id}
                  className="farhati-blush-card p-3 flex items-stretch gap-3 hover:bg-[#FFFDFD]/95 transition-colors"
                >
                  {/* Left Photo Thumbnail */}
                  <button
                    type="button"
                    onClick={() => handleOpenDetails(container.id)}
                    aria-label={`Ouvrir ${container.codeNumber}`}
                    className="w-[106px] min-h-[132px] rounded-[16px] overflow-hidden border border-[#EED9DC] bg-[#FFF4F5] shrink-0 cursor-pointer group"
                  >
                    <ContainerThumbnail
                      type={container.type}
                      photo={container.photo}
                      alt={container.name || container.codeNumber}
                      className="w-full h-full group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </button>

                  {/* Right Content Column */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5">
                    <div>
                      {/* Container Title: Icon + Automatic Code Number */}
                      <button
                        type="button"
                        onClick={() => handleOpenDetails(container.id)}
                        className="w-full flex items-center gap-1.5 text-left cursor-pointer"
                      >
                        {container.type === "valise" ? (
                          <ValiseMiniIcon
                            className="w-[18px] h-[18px]"
                            tone="brown"
                          />
                        ) : (
                          <CartonMiniIcon
                            className="w-[18px] h-[18px]"
                            tone="brown"
                          />
                        )}
                        <h2 className="font-display text-[20px] font-bold text-[var(--farhati-ink)] leading-tight truncate">
                          {container.codeNumber}
                        </h2>
                      </button>

                      {/* Optional custom name when distinct from codeNumber */}
                      {container.name &&
                        container.name.trim().toLowerCase() !==
                          container.codeNumber.trim().toLowerCase() && (
                          <p className="text-[11.5px] font-medium text-[var(--farhati-ink-muted)] truncate mt-0.5">
                            {container.name}
                          </p>
                        )}

                      {/* Status Pill (Strictly 2 statuses: En préparation / Prêt(e)) */}
                      <button
                        type="button"
                        onClick={(e) =>
                          handleToggleQuickStatus(
                            e,
                            container.id,
                            container.status
                          )
                        }
                        title="Changer le statut"
                        className={`mt-1.5 inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[12px] font-semibold transition-colors cursor-pointer ${
                          isReady
                            ? "bg-[#DCE7D5] text-[var(--farhati-forest)] border border-[#B8CCA9]"
                            : "bg-[var(--farhati-sage-soft)]/80 text-[var(--farhati-ink)] border border-[var(--farhati-sage)]/30"
                        }`}
                      >
                        {isReady ? (
                          <span className="w-4 h-4 rounded-full bg-[var(--farhati-forest)] text-white flex items-center justify-center shrink-0">
                            <Check className="w-2.5 h-2.5" strokeWidth={3} />
                          </span>
                        ) : (
                          <Clock
                            className="w-3.5 h-3.5 text-[var(--farhati-forest)] shrink-0"
                            strokeWidth={2}
                          />
                        )}
                        <span>{isReady ? "Prêt(e)" : "En préparation"}</span>
                      </button>
                    </div>

                    {/* Inline Articles & Quantities List with Real Category Photos */}
                    <div className="flex flex-col gap-1 my-0.5">
                      {previewArticles.length > 0 ? (
                        previewArticles.map((art) => {
                          const isSearchMatch = matchedArticles.some(
                            (m) => m.id === art.id
                          );
                          return (
                            <div
                              key={art.id}
                              className={`flex items-center justify-between gap-2 text-[13px] leading-tight rounded-lg ${
                                isSearchMatch
                                  ? "bg-[var(--farhati-sage-soft)]/70 px-1.5 py-0.5 -mx-1.5 font-semibold text-[var(--farhati-forest)]"
                                  : "text-[var(--farhati-ink)]"
                              }`}
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <BagCategoryPhoto
                                  category={art.category}
                                  className="w-5 h-5 rounded-md"
                                />
                                <span className="truncate">{art.name}</span>
                              </div>
                              <span className="text-[12.5px] font-semibold text-[var(--farhati-ink)] tabular-nums shrink-0">
                                ×{Math.max(1, Math.floor(art.quantity || 1))}
                              </span>
                            </div>
                          );
                        })
                      ) : (
                        <p className="text-[11.5px] italic text-[var(--farhati-ink-muted)] py-0.5">
                          Aucun article ajouté
                        </p>
                      )}
                      {remainingCount > 0 && (
                        <p className="text-[11px] font-medium text-[var(--farhati-ink-muted)]">
                          +{remainingCount} autre
                          {remainingCount > 1 ? "s" : ""} article
                          {remainingCount > 1 ? "s" : ""}
                        </p>
                      )}
                    </div>

                    {/* Voir détails Pill Button */}
                    <button
                      type="button"
                      onClick={() => handleOpenDetails(container.id)}
                      className="w-full min-h-[36px] px-3 rounded-full bg-[#FBF0ED] hover:bg-[#F5E4E0] border border-[var(--farhati-card-border)] text-[13px] font-semibold text-[var(--farhati-ink)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Eye
                        className="w-4 h-4 text-[var(--farhati-forest)]"
                        strokeWidth={2}
                      />
                      <span>Voir détails</span>
                    </button>
                  </div>
                </article>
              );
            })
          ) : !normalizedQuery ? (
            <div className="farhati-blush-card px-5 py-8 text-center flex flex-col items-center justify-center gap-2.5">
              <div className="w-20 h-24 rounded-2xl overflow-hidden border border-[var(--farhati-card-border)] bg-[#FFF4F5]">
                <ContainerThumbnail
                  type={typeFilter === "carton" ? "carton" : "valise"}
                  alt="Illustration contenant"
                  className="w-full h-full"
                />
              </div>
              {data.valises.length === 0 ? (
                <>
                  <p className="text-[15px] font-semibold text-[var(--farhati-ink)]">
                    Aucune valise ni carton pour le moment
                  </p>
                  <p className="text-[13px] text-[var(--farhati-ink-muted)] max-w-[255px] leading-relaxed">
                    Ajoutez une valise ou un carton pour organiser vos articles et
                    suivre leurs quantités sereinement.
                  </p>
                </>
              ) : (
                <>
                  <p className="text-[14.5px] font-semibold text-[var(--farhati-ink)]">
                    Aucun contenant correspondant
                  </p>
                  <p className="text-[12.5px] text-[var(--farhati-ink-muted)]">
                    Modifiez vos filtres pour afficher la liste.
                  </p>
                  {(typeFilter !== "all" || statusFilter !== "all") && (
                    <button
                      type="button"
                      onClick={() => {
                        setTypeFilter("all");
                        setStatusFilter("all");
                      }}
                      className="mt-1 px-4 py-1.5 rounded-full bg-[#FBF0ED] border border-[var(--farhati-card-border)] text-[12.5px] font-semibold text-[var(--farhati-ink)] hover:bg-[#F5E4E0] cursor-pointer"
                    >
                      Tout afficher
                    </button>
                  )}
                </>
              )}
            </div>
          ) : null}
        </section>
      </div>

      {/* Bottom Action Buttons */}
      <div className="relative z-10 flex flex-col gap-2 pt-1 pb-1">
        {data.valises.length > 0 && (
          <button
            type="button"
            onClick={() => handleOpenQuickAddArticle("robe")}
            className="farhati-btn-secondary h-[44px] w-full px-5 text-[14px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[var(--farhati-forest)]" strokeWidth={2.2} />
            <span>Ajouter un article</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleCreateNew}
          className="farhati-btn-primary h-[48px] w-full px-6 text-[15px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Plus className="w-4 h-4" strokeWidth={2.3} />
          <span>Ajouter une valise ou un carton</span>
        </button>
      </div>

      {/* 4-Step Quick Add Article Modal */}
      <ArticleEditorModal
        isOpen={isAddArticleOpen}
        onClose={() => setIsAddArticleOpen(false)}
        containers={data.valises}
        initialCategory={preselectedCategory}
        onSave={({ containerId, name, quantity, category }) => {
          const res = addBagArticle(containerId, { name, quantity, category });
          return res.ok ? { ok: true } : res;
        }}
      />

      {/* Status Filter Bottom Sheet (identical style to Gestion des invités) */}
      {isFilterOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filtrer par statut"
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
                  Statut du contenant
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
                  {BAG_STATUS_OPTIONS.map((st) => (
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

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setStatusFilter("all")}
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
    </div>
  );
}

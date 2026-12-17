import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  Heart,
  Pencil,
  Plus,
  Shirt,
  Trash2,
} from "lucide-react";
import floralTop from "../assets/images/trousseau_floral_top_right.png";
import floralBottom from "../assets/images/trousseau_floral_bottom_left.png";
import type { RouteScreenProps } from "../routes";
import {
  useFarhatiStore,
  type StoreTrousseauItem,
  type StoreTrousseauLook,
  type TrousseauCategoryDef,
} from "../store/farhatiStore";
import { resolveTrousseauItemImage } from "../utils/trousseauItemImages";

type PageView = "create" | "list" | "details";
type OccasionFilter = "Tous" | "Quotidien" | "Soirée" | "Mariage";

const OCCASIONS = ["Mariage", "Quotidien", "Soirée", "Cérémonie", "Autre"];
const LOOK_TO_EDIT_KEY = "farhati:trousseau-look-to-edit";
const LOOK_TO_VIEW_KEY = "farhati:trousseau-look-to-view";

function categoryLabel(
  item: StoreTrousseauItem,
  categories: TrousseauCategoryDef[],
) {
  return (
    categories.find(
      (category) =>
        category.id === item.categoryId ||
        (!item.categoryId && category.legacyCategory === item.category),
    )?.label ||
    item.categoryId ||
    item.category
  );
}

export function TrousseauLooksScreen(props: RouteScreenProps) {
  return <TrousseauLooksWorkspace {...props} initialPage="create" />;
}

export function TrousseauSavedLooksScreen(props: RouteScreenProps) {
  return <TrousseauLooksWorkspace {...props} initialPage="list" />;
}

export function TrousseauLookDetailsScreen(props: RouteScreenProps) {
  return <TrousseauLooksWorkspace {...props} initialPage="details" />;
}

function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={`flex items-center justify-center gap-2 text-[#34483C] ${
        compact ? "" : "py-1"
      }`}
      aria-label="FARHATI"
    >
      <Heart
        className={`text-[#C5A66A] ${
          compact ? "h-3.5 w-3.5" : "h-5 w-5"
        }`}
        fill="rgba(197,166,106,.18)"
      />
      <span
        className={`font-display tracking-[0.28em] ${
          compact ? "text-[10px]" : "text-sm"
        }`}
      >
        FARHATI
      </span>
    </div>
  );
}

function TrousseauLooksWorkspace({
  navigate,
  goBack,
  initialPage,
}: RouteScreenProps & { initialPage: PageView }) {
  const {
    data,
    addTrousseauLook,
    updateTrousseauLook,
    deleteTrousseauLook,
  } = useFarhatiStore();
  const page = initialPage;
  const [name, setName] = useState("");
  const [occasion, setOccasion] = useState("Mariage");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [occasionFilter, setOccasionFilter] =
    useState<OccasionFilter>("Tous");
  const [editingLookId, setEditingLookId] = useState<string | null>(null);
  const [detailsLookId, setDetailsLookId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");

  const categoryLabels = data.trousseauCategories;
  const detailsLook =
    data.trousseauLooks.find((look) => look.id === detailsLookId) || null;

  useEffect(() => {
    if (initialPage === "create") {
      const lookId = sessionStorage.getItem(LOOK_TO_EDIT_KEY);
      if (!lookId) return;
      const look = data.trousseauLooks.find((candidate) => candidate.id === lookId);
      if (!look) return;
      setEditingLookId(look.id);
      setName(look.name);
      setOccasion(OCCASIONS.includes(look.occasion) ? look.occasion : "Autre");
      setSelectedIds(
        look.itemIds.filter((id) =>
          data.trousseau.some((item) => item.id === id),
        ),
      );
      return;
    }

    if (initialPage === "details") {
      const lookId = sessionStorage.getItem(LOOK_TO_VIEW_KEY);
      if (!lookId) return;
      setDetailsLookId(lookId);
    }
  }, [data.trousseau, data.trousseauLooks, initialPage]);

  const categories = categoryLabels;

  const visibleItems = useMemo(
    () =>
      categoryFilter === "all"
        ? data.trousseau
        : data.trousseau.filter((item) => {
            const category = categories.find((candidate) => candidate.id === categoryFilter);
            return (
              item.categoryId === categoryFilter ||
              (!item.categoryId &&
                category?.legacyCategory === item.category)
            );
          }),
    [categoryFilter, data.trousseau, categories],
  );

  const selectedItems = useMemo(
    () =>
      selectedIds
        .map((id) => data.trousseau.find((item) => item.id === id))
        .filter((item): item is StoreTrousseauItem => Boolean(item)),
    [selectedIds, data.trousseau],
  );

  const filteredLooks = useMemo(
    () =>
      occasionFilter === "Tous"
        ? data.trousseauLooks
        : data.trousseauLooks.filter((look) => look.occasion === occasionFilter),
    [data.trousseauLooks, occasionFilter],
  );

  const lookItems = (look: StoreTrousseauLook) =>
    look.itemIds
      .map((id) => data.trousseau.find((item) => item.id === id))
      .filter((item): item is StoreTrousseauItem => Boolean(item));
  const itemImage = (item: StoreTrousseauItem) =>
    resolveTrousseauItemImage(item, categoryLabels);

  const toggleItem = (id: string) => {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((itemId) => itemId !== id)
        : [...current, id],
    );
  };

  const resetComposer = () => {
    setName("");
    setOccasion("Mariage");
    setSelectedIds([]);
    setEditingLookId(null);
    setCategoryFilter("all");
  };

  const openCreate = () => {
    resetComposer();
    setNotice("");
    sessionStorage.removeItem(LOOK_TO_EDIT_KEY);
    if (page !== "create") navigate("trousseau-looks");
  };

  const openList = () => {
    setNotice("");
    sessionStorage.removeItem(LOOK_TO_VIEW_KEY);
    navigate("trousseau-mes-looks");
  };

  const saveLook = () => {
    if (!name.trim() || selectedIds.length === 0) return;
    const payload = {
      name: name.trim(),
      occasion,
      itemIds: selectedIds,
    };
    if (editingLookId) {
      updateTrousseauLook(editingLookId, payload);
    } else {
      addTrousseauLook(payload);
    }
    sessionStorage.removeItem(LOOK_TO_EDIT_KEY);
    setNotice(
      editingLookId
        ? "Votre look a été mis à jour."
        : "Votre look a été enregistré avec succès.",
    );
    setName("");
    setOccasion("Mariage");
    setSelectedIds([]);
    setEditingLookId(null);
  };

  const startEditing = (look: StoreTrousseauLook) => {
    sessionStorage.setItem(LOOK_TO_EDIT_KEY, look.id);
    navigate("trousseau-looks");
  };

  const removeLook = (look: StoreTrousseauLook) => {
    if (window.confirm(`Supprimer « ${look.name} » ?`)) {
      deleteTrousseauLook(look.id);
      if (detailsLook?.id === look.id) navigate("trousseau-mes-looks");
    }
  };

  const openDetails = (look: StoreTrousseauLook) => {
    sessionStorage.setItem(LOOK_TO_VIEW_KEY, look.id);
    navigate("trousseau-look-details");
  };

  const screenHeader = (title: string, subtitle: string) => (
    <header className="relative overflow-hidden rounded-[24px] border border-[#E8D3B5]/75 bg-gradient-to-br from-[#FFF9F5] via-[#FCEBED] to-[#F6DDE0] px-4 pb-4 pt-3 shadow-[0_14px_36px_-28px_rgba(52,72,60,.38)]">
      <img
        src={floralTop}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 h-28 w-28 object-contain opacity-40"
      />
      <img
        src={floralBottom}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-24 w-24 -rotate-6 object-contain opacity-25"
      />
      <div className="relative z-10 grid grid-cols-[44px_1fr_44px] items-center">
        <button
          type="button"
          aria-label="Retour"
          onClick={goBack}
          className="grid h-11 w-11 place-items-center rounded-full border border-[#E8D3B5]/80 bg-white/85 text-[#34483C] shadow-sm"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <BrandMark />
        <span />
      </div>
      <div className="relative z-10 mt-3 text-center">
        <h1 className="font-display text-[25px] font-semibold leading-tight text-[#34483C]">
          {title}
        </h1>
        <p className="mx-auto mt-1 max-w-[330px] text-xs leading-relaxed text-[#59665D]">
          {subtitle}
        </p>
      </div>
    </header>
  );

  if (page === "details" && detailsLook) {
    const pieces = lookItems(detailsLook);
    return (
      <div className="mx-auto w-full max-w-[520px] pb-2">
        {screenHeader(detailsLook.name, `${detailsLook.occasion} · ${pieces.length} ${pieces.length === 1 ? "pièce" : "pièces"}`)}
        <section className="mt-4 rounded-[24px] border border-[#E8D3B5]/70 bg-[#FFF9F5]/95 p-3 shadow-sm">
          {pieces.length === 0 ? (
            <div className="grid min-h-48 place-items-center rounded-2xl border border-dashed border-[#C5A66A]/60 p-6 text-center text-sm text-[#59665D]">
              Les pièces de ce look ont été retirées du trousseau.
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {pieces.map((item) => (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-[#E8D3B5]/70 bg-white"
                >
                  <div className="aspect-[4/5] overflow-hidden bg-[#F3E7DE]">
                    {itemImage(item) ? (
                      <img
                        src={itemImage(item)}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-[#7D927B]">
                        <Shirt className="h-9 w-9" />
                      </div>
                    )}
                  </div>
                  <div className="p-2.5">
                    <p className="truncate text-xs font-semibold text-[#34483C]">
                      {item.name}
                    </p>
                    <p className="mt-0.5 truncate text-[10px] text-[#788178]">
                      {categoryLabel(item, categoryLabels)}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          )}
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => startEditing(detailsLook)}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#34483C] bg-white text-sm font-semibold text-[#34483C]"
            >
              <Pencil className="h-4 w-4" /> Modifier
            </button>
            <button
              type="button"
              onClick={() => removeLook(detailsLook)}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#9B6767] text-sm font-semibold text-white"
            >
              <Trash2 className="h-4 w-4" /> Supprimer
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (page === "details") {
    return (
      <div className="mx-auto w-full max-w-[520px] pb-2">
        {screenHeader("Mes Looks", "Vos tenues préférées, toujours à portée de main ♡")}
        <div className="mt-4 rounded-[24px] border border-dashed border-[#C5A66A]/70 bg-[#FFF9F5]/85 p-6 text-center">
          <p className="text-sm text-[#59665D]">Ce look n’est plus disponible.</p>
          <button
            type="button"
            onClick={openList}
            className="mt-3 min-h-11 rounded-full bg-[#34483C] px-5 text-xs font-semibold text-white"
          >
            Revenir à Mes Looks
          </button>
        </div>
      </div>
    );
  }

  if (page === "list") {
    return (
      <div className="mx-auto w-full max-w-[520px] pb-2">
        {screenHeader("Mes Looks", "Vos tenues préférées, toujours à portée de main ♡")}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={openCreate}
            className="min-h-11 rounded-full border border-[#E8D3B5] bg-white text-xs font-semibold text-[#59665D]"
          >
            Créer un Look
          </button>
          <button
            type="button"
            aria-current="page"
            className="min-h-11 rounded-full bg-[#34483C] text-xs font-semibold text-white"
          >
            Mes Looks
          </button>
        </div>

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1" aria-label="Filtrer les looks">
          {(["Tous", "Quotidien", "Soirée", "Mariage"] as OccasionFilter[]).map(
            (filter) => (
              <button
                key={filter}
                type="button"
                onClick={() => setOccasionFilter(filter)}
                className={`min-h-10 shrink-0 rounded-full border px-4 text-xs font-semibold ${
                  occasionFilter === filter
                    ? "border-[#34483C] bg-[#34483C] text-white"
                    : "border-[#E8D3B5] bg-white text-[#59665D]"
                }`}
              >
                {filter}
              </button>
            ),
          )}
        </div>

        {filteredLooks.length === 0 ? (
          <section className="mt-4 grid min-h-[300px] place-items-center rounded-[24px] border border-dashed border-[#C5A66A]/70 bg-[#FFF9F5]/85 p-6 text-center">
            <div>
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#FCEBED] text-[#7D927B]">
                <Shirt className="h-7 w-7" />
              </span>
              <h2 className="mt-4 font-display text-xl font-semibold text-[#34483C]">
                Votre garde-robe attend
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-[#59665D]">
                Composez votre première tenue à partir de vos vrais articles.
              </p>
              <button
                type="button"
                onClick={openCreate}
                className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#34483C] px-5 text-sm font-semibold text-white"
              >
                <Plus className="h-4 w-4" /> Créer un Look
              </button>
            </div>
          </section>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {filteredLooks.map((look) => {
              const pieces = lookItems(look);
              return (
                <article
                  key={look.id}
                  className="overflow-hidden rounded-[20px] border border-[#E8D3B5]/75 bg-[#FFFDF9] shadow-[0_8px_22px_-18px_rgba(52,72,60,.5)]"
                >
                  <button
                    type="button"
                    onClick={() => openDetails(look)}
                    className="block w-full text-left"
                    aria-label={`Voir les détails de ${look.name}`}
                  >
                    <div className="grid h-32 grid-cols-2 gap-0.5 bg-[#F3E7DE]">
                      {pieces.slice(0, 4).map((item) => (
                        itemImage(item) ? (
                          <img
                            key={item.id}
                            src={itemImage(item)}
                            alt={item.name}
                            loading="lazy"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div
                            key={item.id}
                            className="grid h-full place-items-center bg-[#F8ECE7] text-[#7D927B]"
                          >
                            <Shirt className="h-6 w-6" />
                          </div>
                        )
                      ))}
                      {pieces.length === 0 && (
                        <div className="col-span-2 grid h-full place-items-center text-[#7D927B]">
                          <Shirt className="h-8 w-8" />
                        </div>
                      )}
                    </div>
                    <div className="px-3 pb-2 pt-2.5">
                      <h2 className="truncate font-display text-[16px] font-semibold text-[#34483C]">
                        {look.name}
                      </h2>
                      <p className="mt-0.5 text-[10px] text-[#788178]">
                        {look.occasion} · {pieces.length} pièces
                      </p>
                    </div>
                  </button>
                  <div className="flex gap-1 border-t border-[#E8D3B5]/50 px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => openDetails(look)}
                      className="inline-flex min-h-9 flex-1 items-center justify-center rounded-lg bg-[#FCEBED] text-[10px] font-semibold text-[#34483C]"
                    >
                      Détails
                    </button>
                    <button
                      type="button"
                      onClick={() => startEditing(look)}
                      aria-label={`Modifier ${look.name}`}
                      className="grid h-9 w-9 place-items-center rounded-lg text-[#7D927B]"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeLook(look)}
                      aria-label={`Supprimer ${look.name}`}
                      className="grid h-9 w-9 place-items-center rounded-lg text-[#9B6767]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {filteredLooks.length > 0 && (
          <button
            type="button"
            onClick={openCreate}
            aria-label="Créer un nouveau look"
            className="absolute bottom-[78px] right-4 z-20 grid h-14 w-14 place-items-center rounded-full bg-[#34483C] text-white shadow-[0_10px_24px_-8px_rgba(52,72,60,.7)]"
          >
            <Plus className="h-6 w-6" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[520px] pb-2">
      {screenHeader("Mix & Match ✨", "Créez vos tenues en combinant vos vêtements et accessoires 💕")}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <button
          type="button"
          aria-current="page"
          className="min-h-11 rounded-full bg-[#34483C] text-xs font-semibold text-white"
        >
          Créer un Look
        </button>
        <button
          type="button"
          onClick={openList}
          className="min-h-11 rounded-full border border-[#E8D3B5] bg-white text-xs font-semibold text-[#59665D]"
        >
          Mes Looks
        </button>
      </div>

      {notice && (
        <div className="mt-3 rounded-2xl border border-[#BBD0BA] bg-[#EEF3EC] px-3 py-3 text-center">
          <p className="text-xs font-semibold text-[#34483C]">{notice}</p>
          <button
            type="button"
            onClick={openList}
            className="mt-2 min-h-9 rounded-full bg-[#34483C] px-4 text-xs font-semibold text-white"
          >
            Accéder à Mes Looks
          </button>
        </div>
      )}

      <section className="mt-3 rounded-[24px] border border-[#E8D3B5]/70 bg-[#FFF9F5]/95 p-3 shadow-sm">
        <div className="grid grid-cols-[1fr_115px] gap-2">
          <label className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8C7558]">
            Nom du Look
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={48}
              placeholder="Ex. Douceur poudrée"
              className="mt-1.5 min-h-12 w-full rounded-xl border border-[#E8D3B5] bg-white px-3 text-sm normal-case tracking-normal text-[#303B34] outline-none focus:border-[#C5A66A]"
            />
          </label>
          <label className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8C7558]">
            Occasion
            <select
              value={occasion}
              onChange={(event) => setOccasion(event.target.value)}
              className="mt-1.5 min-h-12 w-full rounded-xl border border-[#E8D3B5] bg-white px-2 text-xs normal-case tracking-normal text-[#303B34] outline-none"
            >
              {OCCASIONS.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </label>
        </div>

        {selectedItems.length > 0 && (
          <div className="mt-3">
            <div className="mb-2 flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8C7558]">
                Pièces sélectionnées · {selectedItems.length}
              </p>
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="min-h-8 text-[10px] font-semibold text-[#7D927B]"
              >
                Tout retirer
              </button>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1">
              {selectedItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleItem(item.id)}
                  className="relative h-[76px] w-[76px] shrink-0 overflow-hidden rounded-xl border-2 border-[#7D927B] bg-[#F3E7DE]"
                >
                  {itemImage(item) ? (
                    <img
                      src={itemImage(item)}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-full place-items-center text-[#7D927B]">
                      <Shirt className="h-6 w-6" />
                    </div>
                  )}
                  <span className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-[#34483C] text-white">
                    <Check className="h-3 w-3" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="mt-3">
        <div className="flex items-end justify-between px-1">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9A8060]">
              Votre trousseau
            </p>
            <h2 className="font-display text-lg font-semibold text-[#34483C]">
              Choisir les pièces
            </h2>
          </div>
          <span className="text-[10px] text-[#788178]">
            {data.trousseau.length} articles
          </span>
        </div>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setCategoryFilter("all")}
            className={`min-h-10 shrink-0 rounded-full border px-4 text-xs font-semibold ${
              categoryFilter === "all"
                ? "border-[#34483C] bg-[#34483C] text-white"
                : "border-[#E8D3B5] bg-white text-[#59665D]"
            }`}
          >
            Tout
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setCategoryFilter(category.id)}
              className={`min-h-10 max-w-[180px] shrink-0 truncate rounded-full border px-4 text-xs font-semibold ${
                categoryFilter === category.id
                  ? "border-[#34483C] bg-[#34483C] text-white"
                  : "border-[#E8D3B5] bg-white text-[#59665D]"
              }`}
            >
              {category.label}
            </button>
          ))}
        </div>

        {visibleItems.length === 0 ? (
          <div className="mt-3 rounded-[20px] border border-dashed border-[#C5A66A]/70 bg-[#FFF9F5]/80 p-6 text-center">
            <p className="text-sm text-[#59665D]">
              Aucun article dans cette catégorie.
            </p>
            <button
              type="button"
              onClick={() => navigate("trousseau-categories")}
              className="mt-3 min-h-10 rounded-full bg-[#34483C] px-4 text-xs font-semibold text-white"
            >
              Voir mon trousseau
            </button>
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {visibleItems.map((item) => {
              const selected = selectedIds.includes(item.id);
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => toggleItem(item.id)}
                  className={`relative overflow-hidden rounded-[18px] border bg-white text-left shadow-sm ${
                    selected
                      ? "border-[#7D927B] ring-2 ring-[#7D927B]/35"
                      : "border-[#E8D3B5]/75"
                  }`}
                >
                  <div className="aspect-[4/5] overflow-hidden bg-[#F3E7DE]">
                    {itemImage(item) ? (
                      <img
                        src={itemImage(item)}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="grid h-full place-items-center text-[#7D927B]">
                        <Shirt className="h-9 w-9" />
                      </div>
                    )}
                    {selected && (
                      <span className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-[#34483C] text-white shadow-md">
                        <Check className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                  <span className="block truncate px-2.5 py-2 text-xs font-semibold text-[#34483C]">
                    {item.name}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <button
        type="button"
        disabled={!name.trim() || selectedIds.length === 0}
        onClick={saveLook}
        className="mt-4 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#34483C] px-5 text-sm font-semibold text-white shadow-[0_10px_22px_-12px_rgba(52,72,60,.8)] disabled:cursor-not-allowed disabled:opacity-45"
      >
        <Heart className="h-4 w-4" />
        {editingLookId ? "Mettre à jour mon Look" : "Enregistrer mon Look"}
      </button>
      {editingLookId && (
        <button
          type="button"
          onClick={openCreate}
          className="mt-2 min-h-10 w-full text-xs font-semibold text-[#59665D]"
        >
          Annuler la modification
        </button>
      )}
    </div>
  );
}

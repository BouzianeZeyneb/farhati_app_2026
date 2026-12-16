import React, { useMemo, useState } from "react";
import {
  CalendarHeart,
  Check,
  Clock,
  Heart,
  MapPin,
  Pencil,
  Phone,
  Plus,
  Search,
  Sparkles,
  Store,
  Trash2,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import {
  FarhatiBlushHeader,
  FarhatiBlushProgressRing,
  FarhatiBlushSurface,
} from "../components/FarhatiBlushUI";
import { Modal } from "../components/Modal";
import { ProductPhoto } from "../components/ProductPhoto";
import type { RouteScreenProps } from "../routes";
import {
  formatDA,
  useFarhatiStore,
  type StoreBudgetCategory,
} from "../store/farhatiStore";
import type { PhotoCategory } from "../types";

/* ============================================================================
   1. MARKETPLACE FARHATI
   ============================================================================ */

type MarketplaceCategory =
  | "all"
  | "tenues"
  | "salles"
  | "beaute"
  | "decor"
  | "traiteur";

interface MarketplaceVendor {
  id: string;
  name: string;
  category: Exclude<MarketplaceCategory, "all">;
  budgetCategory: StoreBudgetCategory;
  city: string;
  priceFromDA: number;
  photoKey: PhotoCategory;
  highlight: string;
  phone: string;
}

const MARKETPLACE_VENDORS: MarketplaceVendor[] = [
  {
    id: "mk-1",
    name: "Atelier Yasmina Haute Couture",
    category: "tenues",
    budgetCategory: "trousseau",
    city: "Hydra, Alger",
    priceFromDA: 95000,
    photoKey: "robes",
    highlight: "Robes blanches modestes & karakou brodé main",
    phone: "0550 42 18 90",
  },
  {
    id: "mk-2",
    name: "Palais El Bahia Réceptions",
    category: "salles",
    budgetCategory: "salle",
    city: "Chéraga, Alger",
    priceFromDA: 320000,
    photoKey: "decoration",
    highlight: "Salle lumineuse 350 couverts & suite mariée",
    phone: "0552 80 14 22",
  },
  {
    id: "mk-3",
    name: "Maison Zina · Beauté & Hijab Styling",
    category: "beaute",
    budgetCategory: "beaute",
    city: "Sidi Yahia, Alger",
    priceFromDA: 45000,
    photoKey: "maquillage",
    highlight: "Mise en beauté naturelle & drapé hijab cérémonie",
    phone: "0554 19 77 31",
  },
  {
    id: "mk-4",
    name: "Fleurs d'Oranger Scénographie",
    category: "decor",
    budgetCategory: "decoration",
    city: "Oran",
    priceFromDA: 85000,
    photoKey: "decoration",
    highlight: "Arches florales ivoire, sauge & bougeoirs dorés",
    phone: "0556 33 61 05",
  },
  {
    id: "mk-5",
    name: "Saveurs d'Alger · Traiteur & Gâteaux",
    category: "traiteur",
    budgetCategory: "traiteur",
    city: "Ben Aknoun, Alger",
    priceFromDA: 180000,
    photoKey: "menager",
    highlight: "Dîner gastronomique & makrout, baklawa royaux",
    phone: "0551 74 09 62",
  },
  {
    id: "mk-6",
    name: "Maison El Yamama · Linge & Literie",
    category: "tenues",
    budgetCategory: "trousseau",
    city: "Tlemcen",
    priceFromDA: 38000,
    photoKey: "literie",
    highlight: "Parures de lit brodées & coffrets linge de bain",
    phone: "0553 60 28 14",
  },
];

const MARKETPLACE_CATEGORY_LABELS: Record<MarketplaceCategory, string> = {
  all: "Tout",
  tenues: "Tenues & Trousseau",
  salles: "Salles",
  beaute: "Beauté",
  decor: "Décoration",
  traiteur: "Traiteur",
};

export function MarketplaceScreen({ navigate }: RouteScreenProps) {
  const {
    data,
    toggleMarketplaceSaved,
    addBudgetExpense,
    addTask,
  } = useFarhatiStore();

  const [category, setCategory] = useState<MarketplaceCategory>("all");
  const [query, setQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const savedSet = useMemo(
    () => new Set(data.marketplaceSavedIds),
    [data.marketplaceSavedIds]
  );

  const filteredVendors = useMemo(() => {
    const q = query.trim().toLowerCase();
    return MARKETPLACE_VENDORS.filter((v) => {
      if (savedOnly && !savedSet.has(v.id)) return false;
      if (category !== "all" && v.category !== category) return false;
      if (
        q &&
        !v.name.toLowerCase().includes(q) &&
        !v.city.toLowerCase().includes(q) &&
        !v.highlight.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [category, query, savedOnly, savedSet]);

  const showToast = (msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => setFeedback(null), 2600);
  };

  return (
    <div className="space-y-5 pb-4">
      <div className="farhati-card rounded-3xl p-5 flex items-center justify-between gap-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#7A9175]">
            <Store className="w-3.5 h-3.5" />
            <span>Prestataires &amp; ateliers sélectionnés</span>
          </span>
          <h2 className="font-display text-2xl font-semibold text-[#334A34] mt-0.5">
            Marketplace FARHATI
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setSavedOnly((p) => !p)}
          className={`min-h-[40px] px-3.5 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer shrink-0 ${
            savedOnly
              ? "bg-[#334A34] border-[#334A34] text-white"
              : "bg-[#FFFDF9] border-[#E2D6C3] text-[#334A34]"
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${savedOnly ? "fill-current" : ""}`} />
          <span>Favoris ({data.marketplaceSavedIds.length})</span>
        </button>
      </div>

      {feedback && (
        <div className="rounded-2xl bg-[#EEF3EC] border border-[#C6D5C2] px-4 py-2.5 text-xs font-semibold text-[#334A34] flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{feedback}</span>
        </div>
      )}

      <div className="relative">
        <Search className="w-4 h-4 text-[#7A9175] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher un atelier, une ville, un service..."
          className="w-full min-h-[44px] ps-10 pe-4 rounded-full bg-[#FFFDF9] border border-[#E2D6C3] text-sm text-[#2B352C] placeholder:text-[#8E958B] focus:outline-none focus:border-[#334A34]"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {(Object.keys(MARKETPLACE_CATEGORY_LABELS) as MarketplaceCategory[]).map(
          (cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`min-h-[36px] px-3.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                category === cat
                  ? "bg-[#334A34] border-[#334A34] text-white"
                  : "bg-[#FFFDF9] border-[#E2D6C3] text-[#5A6559]"
              }`}
            >
              {MARKETPLACE_CATEGORY_LABELS[cat]}
            </button>
          )
        )}
      </div>

      {filteredVendors.length === 0 ? (
        <div className="farhati-card rounded-3xl p-8 text-center text-sm text-[#6B7468]">
          Aucun prestataire ne correspond à votre recherche.
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredVendors.map((vendor) => {
            const isSaved = savedSet.has(vendor.id);
            return (
              <article
                key={vendor.id}
                className="farhati-card rounded-3xl overflow-hidden"
              >
                <div className="relative h-36">
                  <ProductPhoto
                    category={vendor.photoKey}
                    alt={vendor.name}
                    className="w-full h-full rounded-none border-0"
                  />
                  <button
                    type="button"
                    onClick={() => toggleMarketplaceSaved(vendor.id)}
                    aria-label={isSaved ? "Retirer des favoris" : "Enregistrer"}
                    className={`absolute top-3 end-3 w-10 h-10 rounded-full flex items-center justify-center shadow-sm cursor-pointer transition-colors ${
                      isSaved
                        ? "bg-[#334A34] text-white"
                        : "bg-[#FFFDF9]/92 text-[#5A6559]"
                    }`}
                  >
                    <Heart className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
                  </button>
                  <span className="absolute bottom-3 start-3 px-3 py-1 rounded-full bg-[#FFFDF9]/92 border border-[#E2D6C3] text-[11px] font-semibold text-[#334A34]">
                    {MARKETPLACE_CATEGORY_LABELS[vendor.category]}
                  </span>
                </div>

                <div className="p-4 space-y-3">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-xl font-semibold text-[#222D23] leading-snug">
                        {vendor.name}
                      </h3>
                      <span className="text-xs font-bold text-[#334A34] tabular-nums shrink-0 mt-1">
                        Dès {formatDA(vendor.priceFromDA)}
                      </span>
                    </div>
                    <p className="text-xs text-[#5A6559] mt-1">{vendor.highlight}</p>
                    <div className="flex flex-wrap items-center gap-3 text-[11.5px] text-[#7A9175] mt-2">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {vendor.city}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Phone className="w-3.5 h-3.5" />
                        {vendor.phone}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        addBudgetExpense({
                          title: `Devis · ${vendor.name}`,
                          category: vendor.budgetCategory,
                          amountDA: vendor.priceFromDA,
                          date: new Date().toISOString().slice(0, 10),
                          paid: false,
                        });
                        showToast(`Ajouté au Budget : ${vendor.name}`);
                      }}
                      className="min-h-[40px] px-3 rounded-full border border-[#334A34]/25 text-[#334A34] hover:bg-[#EEF3EC] text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Wallet className="w-3.5 h-3.5" />
                      <span>Estimer au budget</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        addTask({
                          title: `Contacter ${vendor.name}`,
                          dueDate:
                            data.profil.weddingDate ||
                            new Date().toISOString().slice(0, 10),
                          category:
                            vendor.budgetCategory === "salle"
                              ? "salle"
                              : vendor.budgetCategory === "traiteur"
                                ? "traiteur"
                                : vendor.budgetCategory === "decoration"
                                  ? "decoration"
                                  : vendor.budgetCategory === "beaute"
                                    ? "beaute"
                                    : "trousseau",
                          completed: false,
                        });
                        showToast(`Tâche ajoutée pour ${vendor.name}`);
                      }}
                      className="min-h-[40px] px-3 rounded-full bg-[#334A34] hover:bg-[#283C29] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Ajouter aux tâches</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="flex justify-center pt-1">
        <button
          type="button"
          onClick={() => navigate("budget")}
          className="text-xs font-semibold text-[#334A34] hover:underline cursor-pointer"
        >
          Voir mon suivi Budget en DA →
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
   3. MODE JOUR J (WEDDING DAY COMMAND CENTER)
   ============================================================================ */

export function ModeJourJScreen({ navigate }: RouteScreenProps) {
  const {
    data,
    toggleJourJStep,
    addJourJStep,
    deleteJourJStep,
    toggleJourJKitItem,
    addJourJKitItem,
  } = useFarhatiStore();

  const [stepModalOpen, setStepModalOpen] = useState(false);
  const [time, setTime] = useState("15:00");
  const [title, setTitle] = useState("");
  const [responsible, setResponsible] = useState("Mariée & Témoins");
  const [kitInput, setKitInput] = useState("");

  const completedSteps = data.jourJTimeline.filter((s) => s.done).length;
  const totalSteps = data.jourJTimeline.length;
  const progressPercent =
    totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;

  const daysUntilWedding = useMemo(() => {
    const rawDate = data.profil.weddingDate;
    if (!rawDate) return null;
    const target = new Date(`${rawDate}T00:00:00`);
    if (Number.isNaN(target.getTime())) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  }, [data.profil.weddingDate]);

  const handleAddStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addJourJStep({
      time: time || "12:00",
      title: title.trim(),
      responsible: responsible.trim() || "Mariée",
      done: false,
    });
    setTitle("");
    setStepModalOpen(false);
  };

  const handleAddKit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kitInput.trim()) return;
    addJourJKitItem(kitInput);
    setKitInput("");
  };

  return (
    <FarhatiBlushSurface className="pb-4">
      <FarhatiBlushHeader
        title="Mode Jour J"
        subtitle="Sérénité totale pour le grand jour"
        onBack={() => navigate("plus")}
        backAriaLabel="Retour au menu Plus"
        rightSlot={
          <span
            aria-hidden="true"
            className="w-9 h-9 rounded-full bg-[#FADEE1]/80 border border-[#EFBDC4] flex items-center justify-center text-[#C86E7C]"
          >
            <CalendarHeart className="w-[18px] h-[18px]" strokeWidth={1.9} />
          </span>
        }
      />

      {/* Hero Countdown Card aligned with Accueil's Progression globale card */}
      <section
        aria-label="Compte à rebours Jour J"
        className="relative z-10 farhati-blush-card p-4 flex items-center gap-4"
      >
        <FarhatiBlushProgressRing percent={progressPercent} />

        <div className="flex-1 min-w-0">
          <div className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--farhati-forest)]">
            <Sparkles className="w-3.5 h-3.5 text-[var(--farhati-champagne)]" />
            <span>Le Grand Jour</span>
          </div>

          <h2 className="font-display text-[26px] font-bold text-[var(--farhati-ink)] leading-tight mt-0.5 truncate">
            {daysUntilWedding === null
              ? "Jour J"
              : daysUntilWedding > 0
                ? `J - ${daysUntilWedding}`
                : daysUntilWedding === 0
                  ? "C'est aujourd'hui ♡"
                  : "Mariage célébré ♡"}
          </h2>

          <p className="text-[12px] text-[var(--farhati-ink-muted)] truncate mt-0.5">
            {data.profil.weddingDate
              ? `${data.profil.city || "Algérie"} · ${data.profil.weddingDate}`
              : "Configurez votre date dans votre profil"}
          </p>

          <div className="mt-2.5 w-full h-2 rounded-full bg-[#F2D7D0] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#E4B488] transition-all duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <p className="mt-1.5 text-[11.5px] font-medium text-[var(--farhati-ink-muted)] tabular-nums">
            {completedSteps}/{totalSteps} étapes accomplies
          </p>
        </div>
      </section>

      {/* Hour-by-hour Run of Show */}
      <section className="relative z-10 farhati-blush-card overflow-hidden">
        <div className="px-4 py-3.5 border-b border-[var(--farhati-blush-border)]/80 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-[16px] font-bold text-[var(--farhati-ink)] leading-tight">
              Déroulé du Jour J
            </h3>
            <p className="text-[12px] text-[var(--farhati-ink-muted)] mt-0.5">
              Cochez chaque étape en temps réel
            </p>
          </div>
          <button
            type="button"
            onClick={() => setStepModalOpen(true)}
            className="farhati-btn-primary min-h-[36px] px-3.5 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Étape</span>
          </button>
        </div>

        <div className="divide-y divide-[var(--farhati-blush-border)]/70">
          {data.jourJTimeline.map((step) => (
            <div
              key={step.id}
              className="px-4 py-3 flex items-center justify-between gap-3 hover:bg-[#FFFDFD]/70 transition-colors"
            >
              <button
                type="button"
                onClick={() => toggleJourJStep(step.id)}
                className="flex items-start gap-3 flex-1 min-w-0 text-start cursor-pointer"
              >
                <span
                  className={`mt-0.5 w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                    step.done
                      ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)] text-white"
                      : "border-[#DFB7BE] bg-[#FFFDFC]"
                  }`}
                >
                  {step.done && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FAF0E6] border border-[var(--farhati-champagne)]/30 text-[11px] font-bold text-[#8E6A2E] tabular-nums">
                      <Clock className="w-3 h-3" />
                      {step.time}
                    </span>
                    <span className="text-[11.5px] text-[var(--farhati-ink-muted)] truncate">
                      {step.responsible}
                    </span>
                  </div>
                  <div
                    className={`text-[13.5px] font-semibold mt-1 ${
                      step.done
                        ? "line-through text-[var(--farhati-ink-muted)]"
                        : "text-[var(--farhati-ink)]"
                    }`}
                  >
                    {step.title}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => deleteJourJStep(step.id)}
                aria-label="Supprimer cette étape"
                className="min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center text-[#B5546A] hover:bg-[#FADEE1]/60 cursor-pointer shrink-0 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Emergency Kit Checklist */}
      <section className="relative z-10 farhati-blush-card p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-full bg-[#FADEE1] border border-[#EFBDC4] flex items-center justify-center text-[#C86E7C] shrink-0">
              <Heart className="w-4 h-4 fill-[#F4B9C1]" strokeWidth={1.8} />
            </span>
            <h3 className="text-[16px] font-bold text-[var(--farhati-ink)] truncate">
              Trousse d&apos;urgence
            </h3>
          </div>
          <span className="px-2.5 py-0.5 rounded-full bg-[var(--farhati-sage-soft)]/70 border border-[var(--farhati-sage)]/25 text-[11.5px] font-semibold text-[var(--farhati-forest)] tabular-nums shrink-0">
            {data.jourJKit.filter((i) => i.packed).length}/{data.jourJKit.length}
          </span>
        </div>

        <div className="space-y-2">
          {data.jourJKit.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => toggleJourJKitItem(item.id)}
              className="w-full min-h-[42px] px-3.5 py-2 rounded-2xl bg-[#FFFDFD]/85 border border-[var(--farhati-blush-border)] flex items-center gap-3 text-start hover:border-[var(--farhati-champagne)] transition-colors cursor-pointer"
            >
              <span
                className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                  item.packed
                    ? "bg-[var(--farhati-forest)] border-[var(--farhati-forest)] text-white"
                    : "border-[#DFB7BE] bg-white"
                }`}
              >
                {item.packed && <Check className="w-3 h-3" strokeWidth={2.5} />}
              </span>
              <span
                className={`text-[13px] font-medium ${
                  item.packed
                    ? "line-through text-[var(--farhati-ink-muted)]"
                    : "text-[var(--farhati-ink)]"
                }`}
              >
                {item.label}
              </span>
            </button>
          ))}
        </div>

        <form onSubmit={handleAddKit} className="flex gap-2 pt-1">
          <input
            type="text"
            value={kitInput}
            onChange={(e) => setKitInput(e.target.value)}
            placeholder="Ajouter un indispensable..."
            className="flex-1 min-h-[42px] px-4 rounded-full bg-[#FFFDFD]/90 border border-[var(--farhati-blush-border)] text-xs text-[var(--farhati-ink)] placeholder:text-[var(--farhati-ink-muted)] focus:outline-none focus:border-[var(--farhati-forest)]"
          />
          <button
            type="submit"
            className="farhati-btn-primary min-h-[42px] px-4 text-xs font-semibold cursor-pointer"
          >
            Ajouter
          </button>
        </form>
      </section>

      <div className="relative z-10 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => navigate("planning")}
          className="farhati-blush-card px-3 py-3 text-start flex items-center gap-2.5 hover:border-[var(--farhati-champagne)] hover:bg-[#FFFDFD] transition-all cursor-pointer"
        >
          <span className="w-8 h-8 rounded-full bg-[var(--farhati-sage-soft)]/55 border border-[var(--farhati-sage)]/20 flex items-center justify-center text-[var(--farhati-forest)] shrink-0">
            <Clock className="w-4 h-4" strokeWidth={1.9} />
          </span>
          <span className="text-[12.5px] font-semibold text-[var(--farhati-ink)] truncate">
            Planning
          </span>
        </button>
        <button
          type="button"
          onClick={() => navigate("invites")}
          className="farhati-blush-card px-3 py-3 text-start flex items-center gap-2.5 hover:border-[var(--farhati-champagne)] hover:bg-[#FFFDFD] transition-all cursor-pointer"
        >
          <span className="w-8 h-8 rounded-full bg-[var(--farhati-champagne-soft)]/55 border border-[var(--farhati-champagne)]/30 flex items-center justify-center text-[var(--farhati-forest)] shrink-0">
            <UserCheck className="w-4 h-4" strokeWidth={1.9} />
          </span>
          <span className="text-[12.5px] font-semibold text-[var(--farhati-ink)] truncate">
            Invités
          </span>
        </button>
      </div>

      <Modal
        open={stepModalOpen}
        onClose={() => setStepModalOpen(false)}
        title="Ajouter une étape Jour J"
      >
        <form onSubmit={handleAddStep} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[var(--farhati-ink-muted)] mb-1.5">
                Heure
              </label>
              <input
                type="time"
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FFFDFD] border border-[var(--farhati-blush-border)] text-sm text-[var(--farhati-ink)] focus:outline-none focus:border-[var(--farhati-forest)]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[var(--farhati-ink-muted)] mb-1.5">
                Responsable
              </label>
              <input
                type="text"
                value={responsible}
                onChange={(e) => setResponsible(e.target.value)}
                className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FFFDFD] border border-[var(--farhati-blush-border)] text-sm text-[var(--farhati-ink)] focus:outline-none focus:border-[var(--farhati-forest)]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[var(--farhati-ink-muted)] mb-1.5">
              Moment clé
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex : Arrivée du cortège & musique"
              className="w-full min-h-[44px] px-4 rounded-2xl bg-[#FFFDFD] border border-[var(--farhati-blush-border)] text-sm text-[var(--farhati-ink)] focus:outline-none focus:border-[var(--farhati-forest)]"
            />
          </div>
          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={() => setStepModalOpen(false)}
              className="farhati-btn-secondary min-h-[44px] px-5 text-sm font-medium cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              className="farhati-btn-primary min-h-[44px] px-6 text-sm font-medium cursor-pointer"
            >
              Ajouter
            </button>
          </div>
        </form>
      </Modal>
    </FarhatiBlushSurface>
  );
}

import { useMemo } from "react";
import {
  ArrowUpRight,
  Check,
  Lightbulb,
  Palette,
  Shirt,
  Sparkles,
} from "lucide-react";
import { TrousseauFeatureHeader } from "../components/TrousseauFeatureHeader";
import type { RouteScreenProps } from "../routes";
import { useFarhatiStore, type StoreTrousseauItem } from "../store/farhatiStore";
import {
  analyzeTrousseauColors,
  recommendTrousseauColors,
  suggestTrousseauOutfits,
} from "../utils/trousseauColorHarmony";
import { resolveTrousseauItemImage } from "../utils/trousseauItemImages";

const HARMONY_COLOR_OPTIONS = [
  { name: "Rose poudré", hex: "#F6DDE0" },
  { name: "Vert sauge", hex: "#7D927B" },
  { name: "Beige champagne", hex: "#E8D3B5" },
  { name: "Ivoire", hex: "#FFF9F5" },
  { name: "Taupe", hex: "#B9AA9B" },
  { name: "Doré", hex: "#C5A66A" },
  { name: "Lavande", hex: "#B8A1C8" },
  { name: "Bleu nuit", hex: "#344957" },
  { name: "Bordeaux", hex: "#8D4B55" },
  { name: "Noir", hex: "#303B34" },
];

function SectionTitle({ icon, eyebrow, title, count }: {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  count?: string;
}) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#FCEBED] text-[#7D927B]">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#9A8060]">{eyebrow}</p>
        <h2 className="font-display text-lg font-semibold text-[#34483C] sm:text-xl">{title}</h2>
      </div>
      {count && <span className="rounded-full bg-[#F6DDE0] px-2.5 py-1 text-xs font-semibold text-[#34483C]">{count}</span>}
    </div>
  );
}

export function TrousseauColorHarmonyScreen({ navigate }: RouteScreenProps) {
  const { data, updateTrousseauItem } = useFarhatiStore();
  const colors = useMemo(() => analyzeTrousseauColors(data.trousseau), [data.trousseau]);
  const recommendations = useMemo(() => recommendTrousseauColors(colors), [colors]);
  const outfits = useMemo(() => suggestTrousseauOutfits(data.trousseau), [data.trousseau]);
  const categoryLabels = useMemo(() => {
    const labels = new Map<string, string>();
    for (const category of data.trousseauCategories) {
      labels.set(category.id, category.label);
      if (category.legacyCategory) labels.set(category.legacyCategory, category.label);
    }
    return labels;
  }, [data.trousseauCategories]);
  const unresolvedItems = useMemo(
    () => data.trousseau.filter((item) => analyzeTrousseauColors([item]).length === 0),
    [data.trousseau],
  );
  const neutralCount = colors
    .filter((color) => ["ivoire", "taupe", "beige champagne", "noir"].includes(color.name.toLocaleLowerCase()))
    .reduce((sum, color) => sum + color.itemIds.length, 0);
  const dominant = colors[0];
  const missingRecommendation = recommendations.find((color) => !color.currentCount);
  const itemImage = (item: StoreTrousseauItem) =>
    resolveTrousseauItemImage(item, data.trousseauCategories);

  const applyColor = (item: StoreTrousseauItem, colorName: string) => {
    const preset = HARMONY_COLOR_OPTIONS.find((option) => option.name === colorName);
    if (!preset) return;
    updateTrousseauItem(item.id, {
      color: preset.name,
      colorHex: preset.hex,
      ...(item.variants?.length
        ? { variants: item.variants.map((variant) => ({ ...variant, color: preset.name, colorHex: preset.hex })) }
        : {}),
    });
  };

  return (
    <div className="relative mx-auto flex w-full max-w-[1440px] flex-col gap-5 pb-8 sm:gap-7">
      <TrousseauFeatureHeader
        title="Harmonie des couleurs"
        subtitle="Découvrez les couleurs de votre dressing et créez de belles associations."
        onBack={() => navigate("trousseau")}
      />

      <section className="rounded-[28px] border border-[#E8D3B5]/70 bg-[#FFF9F5]/95 p-4 shadow-[0_14px_36px_-28px_rgba(52,72,60,0.38)] sm:p-6 lg:p-8">
        <SectionTitle icon={<Palette className="h-5 w-5" />} eyebrow="Votre dressing" title="Ma palette actuelle" count={`${colors.length} teintes`} />
        {colors.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#D8C4A6] bg-[#FCEBED]/60 p-5 text-sm leading-relaxed text-[#59665D]">
            Aucune couleur n’est encore renseignée. Lorsque vous en indiquez une sur un article, elle apparaîtra ici. Les photos ne sont pas analysées automatiquement.
            {data.trousseau.length === 0 && <button type="button" onClick={() => navigate("trousseau-categories")} className="mt-4 inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#34483C] px-4 text-sm font-semibold text-white">Ajouter un article <ArrowUpRight className="h-4 w-4" /></button>}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
            {colors.map((color, index) => {
              const categories = [...new Set(color.categoryIds.map((id) => categoryLabels.get(id) || id.replaceAll("_", " ")))];
              return (
                <article key={color.key} className="min-w-0 rounded-2xl border border-[#E8D3B5]/75 bg-white/85 p-3.5 transition hover:-translate-y-0.5 hover:shadow-md sm:p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="h-12 w-12 shrink-0 rounded-full border border-black/10 shadow-inner sm:h-14 sm:w-14" style={{ backgroundColor: color.hex }} aria-label={`Échantillon ${color.name}`} />
                    {index === 0 && <span className="rounded-full bg-[#E8D3B5]/55 px-2 py-1 text-[10px] font-semibold text-[#665339]">Dominante</span>}
                  </div>
                  <h3 className="mt-3 truncate text-sm font-semibold text-[#34483C] sm:text-base">{color.name}</h3>
                  <p className="mt-0.5 text-xs text-[#59665D]">{color.itemIds.length} {color.itemIds.length === 1 ? "article" : "articles"}</p>
                  <p className="mt-2 line-clamp-2 min-h-8 text-[11px] leading-4 text-[#788178]">{categories.join(" · ")}</p>
                </article>
              );
            })}
          </div>
        )}
        {unresolvedItems.length > 0 && (
          <details className="mt-5 rounded-2xl border border-[#E8D3B5]/65 bg-[#FCEBED]/45 p-4">
            <summary className="cursor-pointer text-sm font-semibold text-[#34483C]">Renseigner la couleur de {unresolvedItems.length} article{unresolvedItems.length > 1 ? "s" : ""}</summary>
            <p className="mt-2 text-xs leading-relaxed text-[#59665D]">Choisissez une teinte pour l’enregistrer dans l’article. Cela mettra à jour la palette et les recommandations.</p>
            <div className="mt-3 grid gap-2 md:grid-cols-2">
              {unresolvedItems.map((item) => (
                <label key={item.id} className="flex min-w-0 items-center gap-3 rounded-xl border border-[#E8D3B5]/60 bg-white/80 p-2.5">
                  {itemImage(item) ? (
                    <img
                      src={itemImage(item)}
                      alt=""
                      className="h-11 w-11 shrink-0 rounded-lg object-cover"
                    />
                  ) : (
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-[#F8ECE7] text-[#7D927B]">
                      <Shirt className="h-5 w-5" />
                    </span>
                  )}
                  <span className="min-w-0 flex-1 truncate text-xs font-medium text-[#34483C]">{item.name}</span>
                  <select aria-label={`Couleur de ${item.name}`} defaultValue="" onChange={(event) => applyColor(item, event.target.value)} className="min-h-10 max-w-[48%] rounded-lg border border-[#E8D3B5] bg-white px-2 text-xs text-[#34483C]">
                    <option value="" disabled>Choisir une couleur</option>
                    {HARMONY_COLOR_OPTIONS.map((option) => <option key={option.name} value={option.name}>{option.name}</option>)}
                  </select>
                </label>
              ))}
            </div>
          </details>
        )}
      </section>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.75fr)] xl:gap-6">
        <section className="min-w-0 rounded-[28px] border border-[#E8D3B5]/70 bg-[#FFF9F5]/95 p-4 shadow-[0_14px_36px_-28px_rgba(52,72,60,0.38)] sm:p-6 lg:p-7">
          <SectionTitle icon={<Sparkles className="h-5 w-5" />} eyebrow="À porter ensemble" title="Associations recommandées" count={`${outfits.length} idées`} />
          {outfits.length === 0 ? (
            <div className="rounded-2xl bg-[#FCEBED]/60 p-4 text-sm leading-relaxed text-[#59665D]">Ajoutez des couleurs à des vêtements et à des accessoires pour voir apparaître ici des associations harmonieuses à partir de vos articles réels.</div>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 2xl:grid-cols-3">
              {outfits.map((outfit) => (
                <article key={outfit.id} className="overflow-hidden rounded-2xl border border-[#E8D3B5]/70 bg-white/90 shadow-sm">
                  <div className="grid aspect-[1.55/1] grid-cols-2 gap-1 bg-[#F6DDE0]/55 p-1.5">
                    {outfit.items.slice(0, 2).map((item) =>
                      itemImage(item) ? (
                        <img
                          key={item.id}
                          src={itemImage(item)}
                          alt={item.name}
                          title={item.name}
                          className="h-full w-full rounded-xl object-cover"
                        />
                      ) : (
                        <div
                          key={item.id}
                          className="grid h-full place-items-center rounded-xl bg-[#F8ECE7] text-[#7D927B]"
                        >
                          <Shirt className="h-7 w-7" />
                        </div>
                      ),
                    )}
                  </div>
                  <div className="p-3.5">
                    <h3 className="line-clamp-2 min-h-10 text-sm font-semibold leading-5 text-[#34483C]">{outfit.title}</h3>
                    <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9A8060]">Teintes de l’association</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {outfit.sharedColors.map((name) => {
                        const swatch = colors.find((color) => color.name === name)?.hex || HARMONY_COLOR_OPTIONS.find((color) => color.name === name)?.hex || "#E8D3B5";
                        return <span key={name} className="inline-flex items-center gap-1.5 rounded-full bg-[#FCEBED] px-2 py-1 text-[10px] text-[#34483C]"><span className="h-3 w-3 rounded-full border border-black/10" style={{ backgroundColor: swatch }} />{name}</span>;
                      })}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Occasions possibles">
                      {["Quotidien", "Soirée", "Mariage"].map((occasion) => <span key={occasion} className="rounded-md border border-[#E8D3B5]/75 px-2 py-1 text-[10px] text-[#59665D]">{occasion}</span>)}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-1">
          <section className="min-w-0 rounded-[28px] border border-[#E8D3B5]/70 bg-[#FFF9F5]/95 p-4 shadow-[0_14px_36px_-28px_rgba(52,72,60,0.38)] sm:p-6">
            <SectionTitle icon={<Lightbulb className="h-5 w-5" />} eyebrow="Pour compléter" title="Couleurs manquantes" count={`${recommendations.length} pistes`} />
            {recommendations.length === 0 ? (
              <p className="rounded-2xl bg-[#FCEBED]/60 p-4 text-sm leading-relaxed text-[#59665D]">{colors.length === 0 ? "Renseignez une couleur pour recevoir des idées adaptées à votre palette." : "Votre palette est déjà équilibrée parmi les teintes analysées. Elle évoluera avec vos prochains articles."}</p>
            ) : (
              <div className="space-y-2.5">
                {recommendations.map((recommendation) => (
                  <article key={`${recommendation.name}-${recommendation.currentCount || 0}`} className="flex items-start gap-3 rounded-2xl border border-[#E8D3B5]/65 bg-white/85 p-3.5">
                    <span className="mt-0.5 h-10 w-10 shrink-0 rounded-full border border-black/10 shadow-inner" style={{ backgroundColor: recommendation.hex }} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-semibold text-[#34483C]">{recommendation.name}</h3><span className="text-[10px] text-[#788178]">{recommendation.currentCount ? "Peu représentée" : "À découvrir"}</span></div>
                      <p className="mt-1 text-xs leading-relaxed text-[#59665D]">{recommendation.reason}</p>
                      <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#F6DDE0]/75 px-2 py-1 text-[10px] text-[#34483C]"><span className="h-3 w-3 rounded-full border border-black/10" style={{ backgroundColor: recommendation.pairsWith.hex }} />Avec {recommendation.pairsWith.name}</span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-[28px] border border-[#DCE4D9] bg-gradient-to-br from-[#F2F5F0] to-[#FFF9F5] p-4 shadow-[0_14px_36px_-28px_rgba(52,72,60,0.38)] sm:p-6">
            <div className="flex items-start gap-3"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/85 text-[#7D927B]"><Check className="h-5 w-5" /></span><div><p className="text-[10px] font-semibold uppercase tracking-[0.17em] text-[#7D927B]">Conseil personnalisé</p><p className="mt-1 text-sm leading-relaxed text-[#34483C]">{!dominant ? "Ajoutez les couleurs de vos pièces pour obtenir un conseil fondé sur votre dressing." : neutralCount >= 3 && missingRecommendation ? `Votre dressing contient plusieurs tons neutres. ${missingRecommendation.name} peut apporter une touche de couleur qui s’accorde avec votre ${missingRecommendation.pairsWith.name.toLocaleLowerCase()}.` : dominant.itemIds.length >= 3 ? `Le ${dominant.name.toLocaleLowerCase()} est votre teinte dominante avec ${dominant.itemIds.length} articles. Variez les prochaines pièces avec les associations proposées.` : "Votre palette évolue à partir des couleurs déclarées dans vos articles."}</p></div></div>
          </section>
        </div>
      </div>
    </div>
  );
}

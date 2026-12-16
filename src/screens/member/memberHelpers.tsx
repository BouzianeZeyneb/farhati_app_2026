import React from "react";
import { ChevronLeft } from "lucide-react";
import imgBeaute from "../../assets/images/cat_beaute.jpg";
import imgBijoux from "../../assets/images/cat_bijoux.jpg";
import imgChaussures from "../../assets/images/cat_chaussures.jpg";
import imgDecoration from "../../assets/images/cat_decoration.jpg";
import imgLinge from "../../assets/images/cat_linge_maison.jpg";
import imgMaquillage from "../../assets/images/cat_maquillage.jpg";
import imgParfums from "../../assets/images/cat_parfums.jpg";
import imgRobe from "../../assets/images/cat_robe_ceremonie.jpg";
import imgSacs from "../../assets/images/cat_sacs_accessoires.jpg";
import imgVetements from "../../assets/images/cat_vetements_tenues.jpg";
import imgBrideHero from "../../assets/images/farhati_bride_hero_1796331756252.jpg";
import imgBridalJewelry from "../../assets/images/farhati_bridal_jewelry_1796311305833.jpg";
import imgBeautyPerfumes from "../../assets/images/farhati_beauty_perfumes_1796311306975.jpg";
import imgCeremonialDresses from "../../assets/images/farhati_ceremonial_dresses_1796311305236.jpg";
import imgDecorHomeware from "../../assets/images/farhati_decor_homeware_1796311308275.jpg";
import imgShoesHandbags from "../../assets/images/farhati_shoes_handbags_1796311305560.jpg";
import { FarhatiBlushSurface } from "../../components/FarhatiBlushUI";
import type {
  CollabSharedIdea,
  CollabSharedTrousseauItem,
  TrousseauReactionType,
} from "../../types/collaboration";

export const MEMBER_HERO_BRIDE_IMG = imgBrideHero;

export interface MemberTrousseauCategory {
  id: string;
  label: string;
  shortLabel: string;
  image: string;
}

export const MEMBER_TROUSSEAU_CATEGORIES: MemberTrousseauCategory[] = [
  {
    id: "robes",
    label: "Robes et tenues",
    shortLabel: "Robes",
    image: imgRobe,
  },
  {
    id: "abayas",
    label: "Abayas et vêtements",
    shortLabel: "Abayas",
    image: imgVetements,
  },
  {
    id: "hijabs",
    label: "Hijabs",
    shortLabel: "Hijabs",
    image: imgCeremonialDresses,
  },
  {
    id: "chaussures",
    label: "Chaussures",
    shortLabel: "Chaussures",
    image: imgChaussures,
  },
  {
    id: "sacs",
    label: "Sacs",
    shortLabel: "Sacs",
    image: imgShoesHandbags,
  },
  {
    id: "bijoux",
    label: "Bijoux et accessoires",
    shortLabel: "Bijoux",
    image: imgBijoux,
  },
  {
    id: "beaute",
    label: "Beauté et soins",
    shortLabel: "Beauté",
    image: imgBeaute,
  },
  {
    id: "decoration",
    label: "Décoration et articles pour la maison",
    shortLabel: "Déco & Maison",
    image: imgDecoration,
  },
];

export const CURATED_IDEA_PRESETS: Array<{ label: string; category: string; image: string }> = [
  { label: "Robe blanche brodée", category: "Tenues", image: imgRobe },
  { label: "Tenues de cérémonie", category: "Tenues", image: imgCeremonialDresses },
  { label: "Décoration florale", category: "Décoration", image: imgDecorHomeware },
  { label: "Sacs & escarpins", category: "Accessoires", image: imgShoesHandbags },
  { label: "Parure & bijoux", category: "Accessoires", image: imgBridalJewelry },
  { label: "Soins & parfums", category: "Beauté", image: imgBeautyPerfumes },
  { label: "Linge raffiné", category: "Maison", image: imgLinge },
  { label: "Art de vivre", category: "Maison", image: imgDecoration },
];

export function mapItemToMemberCategory(
  item: Pick<CollabSharedTrousseauItem, "categoryLabel" | "name">
): MemberTrousseauCategory {
  const cat = (item.categoryLabel || "").toLowerCase();
  const name = (item.name || "").toLowerCase();
  const text = `${cat} ${name}`;

  if (text.includes("hijab") || text.includes("foulard") || text.includes("voile") || text.includes("khimar")) {
    return MEMBER_TROUSSEAU_CATEGORIES[2];
  }
  if (text.includes("abaya") || text.includes("pyjama") || text.includes("nuisette") || text.includes("tunique") || text.includes("manteau")) {
    return MEMBER_TROUSSEAU_CATEGORIES[1];
  }
  if (text.includes("chaussure") || text.includes("escarpin") || text.includes("sandale") || text.includes("talon") || text.includes("babouche")) {
    return MEMBER_TROUSSEAU_CATEGORIES[3];
  }
  if (text.includes("sac") || text.includes("pochette") || text.includes("valise")) {
    return MEMBER_TROUSSEAU_CATEGORIES[4];
  }
  if (text.includes("bijou") || text.includes("parure") || text.includes("bague") || text.includes("collier") || text.includes("ceinture") || text.includes("couronne")) {
    return MEMBER_TROUSSEAU_CATEGORIES[5];
  }
  if (text.includes("beauté") || text.includes("beaute") || text.includes("soin") || text.includes("parfum") || text.includes("maquillage") || text.includes("crème")) {
    return MEMBER_TROUSSEAU_CATEGORIES[6];
  }
  if (text.includes("déco") || text.includes("deco") || text.includes("maison") || text.includes("literie") || text.includes("linge") || text.includes("drap") || text.includes("bougie") || text.includes("cuisine") || text.includes("table")) {
    return MEMBER_TROUSSEAU_CATEGORIES[7];
  }
  if (text.includes("robe") || text.includes("karakou") || text.includes("caftan") || text.includes("takchita") || text.includes("badroun") || text.includes("tenue") || text.includes("vêtement")) {
    return MEMBER_TROUSSEAU_CATEGORIES[0];
  }
  return MEMBER_TROUSSEAU_CATEGORIES[0];
}

export function getTrousseauItemImage(
  item: Pick<CollabSharedTrousseauItem, "categoryLabel" | "name" | "imageUrl">
): string {
  if (item.imageUrl) return item.imageUrl;
  const text = `${item.categoryLabel} ${item.name}`.toLowerCase();
  if (text.includes("parfum")) return imgParfums;
  if (text.includes("maquillage")) return imgMaquillage;
  if (text.includes("linge") || text.includes("drap")) return imgLinge;
  if (text.includes("sac") && text.includes("accessoire")) return imgSacs;
  return mapItemToMemberCategory(item).image;
}

export function getIdeaImage(
  idea: Pick<CollabSharedIdea, "category" | "title" | "imageUrl">
): string {
  if (idea.imageUrl) return idea.imageUrl;
  const text = `${idea.category} ${idea.title}`.toLowerCase();
  if (text.includes("déco") || text.includes("deco") || text.includes("floral") || text.includes("table")) {
    return imgDecorHomeware;
  }
  if (text.includes("bijou") || text.includes("parure")) {
    return imgBridalJewelry;
  }
  if (text.includes("sac") || text.includes("chaussure") || text.includes("accessoire")) {
    return imgShoesHandbags;
  }
  if (text.includes("beauté") || text.includes("beaute") || text.includes("parfum") || text.includes("soin")) {
    return imgBeautyPerfumes;
  }
  if (text.includes("maison") || text.includes("linge")) {
    return imgLinge;
  }
  return imgCeremonialDresses;
}

export function getCategoryFallbackImage(categoryLabel: string): string {
  return mapItemToMemberCategory({ categoryLabel, name: categoryLabel }).image;
}

export const TROUSSEAU_REACTIONS: Array<{
  id: TrousseauReactionType;
  label: string;
  emoji: string;
  chipBg: string;
  chipText: string;
}> = [
  {
    id: "adore",
    label: "J'adore",
    emoji: "❤️",
    chipBg: "bg-[#FCEEEF] border-[#E7B6BC]",
    chipText: "text-[#9B3B46]",
  },
  {
    id: "like",
    label: "J'aime bien",
    emoji: "⭐",
    chipBg: "bg-[#FBF4E4] border-[#E4CFA1]",
    chipText: "text-[#8B6B24]",
  },
  {
    id: "neutral",
    label: "Moyen",
    emoji: "🙂",
    chipBg: "bg-[#EEF3EC] border-[#C5D5C0]",
    chipText: "text-[#334A34]",
  },
  {
    id: "dislike",
    label: "Je n'aime pas",
    emoji: "❌",
    chipBg: "bg-[#F5F1EE] border-[#DED5CE]",
    chipText: "text-[#6D6364]",
  },
];

export function getReactionMeta(reaction: TrousseauReactionType) {
  return (
    TROUSSEAU_REACTIONS.find((r) => r.id === reaction) || TROUSSEAU_REACTIONS[1]
  );
}

export function formatRelativeFrench(iso?: string): string {
  if (!iso) return "";
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return iso;
  const diffMs = Date.now() - ts;
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "À l'instant";
  if (mins < 60) return `Il y a ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Il y a ${hrs} h`;
  const days = Math.floor(hrs / 24);
  if (days === 1) return "Hier";
  if (days < 7) return `Il y a ${days} j`;
  return new Date(iso).toLocaleDateString("fr-FR");
}

export function readImageFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Lecture de l'image impossible."));
    reader.onload = () => {
      const rawUrl = typeof reader.result === "string" ? reader.result : "";
      if (!rawUrl) {
        reject(new Error("Fichier image invalide."));
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(rawUrl);
      img.onload = () => {
        const maxDim = 900;
        const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(rawUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function MemberSurface({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FarhatiBlushSurface className="pb-4">
      <div className="relative z-10 space-y-4">{children}</div>
    </FarhatiBlushSurface>
  );
}

export function MemberPageHeader({
  title,
  onBack,
  rightSlot,
}: {
  title: string;
  onBack?: () => void;
  rightSlot?: React.ReactNode;
}) {
  return (
    <header className="relative z-10 flex items-center justify-between gap-2 min-h-[44px] pt-0.5">
      <div className="w-10 flex items-center justify-start">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label="Retour"
            className="w-9 h-9 rounded-full bg-[var(--farhati-cream)]/80 border border-[var(--farhati-blush-border)] flex items-center justify-center text-[var(--farhati-forest)] hover:bg-[var(--farhati-cream)] hover:border-[var(--farhati-champagne)] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
      </div>

      <h1 className="font-display text-[23px] font-semibold text-[var(--farhati-ink)] text-center truncate flex-1">
        {title}
      </h1>

      <div className="w-10 flex items-center justify-end">{rightSlot}</div>
    </header>
  );
}

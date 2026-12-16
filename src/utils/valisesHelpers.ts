import catAutresImg from "../assets/images/cat_autres_trousseau_1797365568911.jpg";
import catBeauteImg from "../assets/images/cat_beaute.jpg";
import catBijouxImg from "../assets/images/cat_bijoux.jpg";
import catChaussuresImg from "../assets/images/cat_chaussures.jpg";
import catFoulardsImg from "../assets/images/cat_foulards_silk_1797365568198.jpg";
import catMaquillageImg from "../assets/images/cat_maquillage.jpg";
import catParfumsImg from "../assets/images/cat_parfums.jpg";
import catPyjamasImg from "../assets/images/cat_pyjamas_silk_1797365568993.jpg";
import catRobeImg from "../assets/images/cat_robe_ceremonie.jpg";
import catSacsImg from "../assets/images/cat_sacs_accessoires.jpg";
import type {
  BagContainerStatus,
  BagItemCategory,
  StoreBagContainer,
} from "../store/farhatiStore";
import {
  normalizeBagItemCategory,
  normalizeBagStatus,
  type TwoBagStatus,
} from "./valisesNormalization";

export { normalizeBagItemCategory, normalizeBagStatus };
export type { TwoBagStatus };

export const BAG_STATUS_OPTIONS: {
  id: TwoBagStatus;
  label: string;
  badgeClass: string;
}[] = [
  {
    id: "en_preparation",
    label: "En préparation",
    badgeClass:
      "bg-[var(--farhati-sage-soft)]/80 text-[var(--farhati-ink)] border border-[var(--farhati-sage)]/30",
  },
  {
    id: "prete",
    label: "Prêt(e)",
    badgeClass:
      "bg-[#DCE7D5] text-[var(--farhati-forest)] border border-[#B8CCA9]",
  },
];

export interface BagCategoryOption {
  id: BagItemCategory;
  label: string;
  image: string;
  placeholder: string;
}

export const BAG_ITEM_CATEGORY_OPTIONS: BagCategoryOption[] = [
  {
    id: "robe",
    label: "Robes & Tenues",
    image: catRobeImg,
    placeholder: "Ex : Caftan velours, Robe blanche...",
  },
  {
    id: "pyjama",
    label: "Pyjamas",
    image: catPyjamasImg,
    placeholder: "Ex : Pyjama en satin rose...",
  },
  {
    id: "foulard",
    label: "Foulards",
    image: catFoulardsImg,
    placeholder: "Ex : Foulards en soie, Hijabs...",
  },
  {
    id: "chaussures",
    label: "Chaussures",
    image: catChaussuresImg,
    placeholder: "Ex : Escarpins dorés, Sandales...",
  },
  {
    id: "beaute",
    label: "Produits de beauté",
    image: catBeauteImg,
    placeholder: "Ex : Crème hydratante, Sérum...",
  },
  {
    id: "parfums",
    label: "Parfums",
    image: catParfumsImg,
    placeholder: "Ex : Coffret parfum, Brume...",
  },
  {
    id: "maquillage",
    label: "Maquillage",
    image: catMaquillageImg,
    placeholder: "Ex : Trousse maquillage, Rouge à lèvres...",
  },
  {
    id: "bijoux",
    label: "Bijoux",
    image: catBijouxImg,
    placeholder: "Ex : Parure dorée, Bracelets...",
  },
  {
    id: "sacs_accessoires",
    label: "Sacs & Accessoires",
    image: catSacsImg,
    placeholder: "Ex : Pochette perles, Lunettes...",
  },
  {
    id: "autre",
    label: "Autres",
    image: catAutresImg,
    placeholder: "Ex : Trousse couture, Miroir...",
  },
];

export function getBagCategoryMeta(
  category?: BagItemCategory | string | null
): BagCategoryOption {
  const normalized = normalizeBagItemCategory(category);
  return (
    BAG_ITEM_CATEGORY_OPTIONS.find((item) => item.id === normalized) ||
    BAG_ITEM_CATEGORY_OPTIONS[BAG_ITEM_CATEGORY_OPTIONS.length - 1]
  );
}

export function getBagStatusMeta(status?: BagContainerStatus | string | null) {
  const normalized = normalizeBagStatus(status);
  return (
    BAG_STATUS_OPTIONS.find((item) => item.id === normalized) ||
    BAG_STATUS_OPTIONS[0]
  );
}

export function getBagTotalArticlesCount(container: StoreBagContainer): number {
  return container.articles.reduce(
    (sum, item) => sum + Math.max(1, Math.floor(item.quantity || 1)),
    0
  );
}

export function resizeBagImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Impossible de lire l'image."));
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : "";
      if (!dataUrl) {
        reject(new Error("Image vide."));
        return;
      }
      const img = new Image();
      img.onerror = () => reject(new Error("Format d'image invalide."));
      img.onload = () => {
        const maxDim = 600;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width >= height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", 0.84));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

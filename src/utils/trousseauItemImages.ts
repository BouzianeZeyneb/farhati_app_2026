import { Capacitor } from "@capacitor/core";
import type {
  StoreTrousseauItem,
  TrousseauCategoryDef,
} from "../store/farhatiStore";

const CATEGORY_IMAGE_URLS: Record<string, string> = {
  vetements_robes: new URL("../assets/images/cat_robe_ceremonie.jpg", import.meta.url).href,
  tenues_traditionnelles: new URL("../assets/images/cat_vetements_tenues.jpg", import.meta.url).href,
  hijabs_accessoires: new URL("../assets/images/trousseau_cat_hijabs.jpg", import.meta.url).href,
  chaussures_sacs: new URL("../assets/images/cat_chaussures.jpg", import.meta.url).href,
  ma_literie: new URL("../assets/images/cat_literie.jpg", import.meta.url).href,
  bain_linge: new URL("../assets/images/cat_linge_maison.jpg", import.meta.url).href,
  beaute_soins: new URL("../assets/images/cat_beaute.jpg", import.meta.url).href,
  vaisselle_cuisine: new URL("../assets/images/trousseau_cat_vaisselle.jpg", import.meta.url).href,
  maison_decoration: new URL("../assets/images/trousseau_cat_maison.jpg", import.meta.url).href,
  organisation_rangement: new URL("../assets/images/trousseau_cat_organisation.jpg", import.meta.url).href,
  maison: new URL("../assets/images/cat_linge_maison.jpg", import.meta.url).href,
  decoration: new URL("../assets/images/trousseau_cat_maison.jpg", import.meta.url).href,
};

function normalizeStoredImageUrl(value?: string) {
  const imageUrl = value?.trim();
  if (!imageUrl) return undefined;
  if (/^(data:image\/|https?:\/\/|blob:|capacitor:\/\/)/i.test(imageUrl)) {
    return imageUrl;
  }
  if (/^(file|content):\/\//i.test(imageUrl)) {
    return Capacitor.isNativePlatform()
      ? Capacitor.convertFileSrc(imageUrl)
      : undefined;
  }
  if (/^[a-z]:[\\/]/i.test(imageUrl)) {
    const nativePath = `file:///${imageUrl.replace(/\\/g, "/")}`;
    return Capacitor.isNativePlatform()
      ? Capacitor.convertFileSrc(nativePath)
      : undefined;
  }

  const publicPath = imageUrl
    .replace(/\\/g, "/")
    .replace(/^\.?\//, "")
    .replace(/^public\//i, "");
  return `/${publicPath.replace(/^\/+/, "")}`;
}

export function getTrousseauCategoryImage(imageKey?: string) {
  return imageKey ? CATEGORY_IMAGE_URLS[imageKey] : undefined;
}

export function resolveTrousseauItemImage(
  item: StoreTrousseauItem,
  categories: TrousseauCategoryDef[],
) {
  const storedImage = normalizeStoredImageUrl(item.imageUrl);
  if (storedImage) return storedImage;

  const category =
    categories.find((candidate) => candidate.id === item.categoryId) ||
    categories.find((candidate) => candidate.legacyCategory === item.category);
  return getTrousseauCategoryImage(category?.imageKey);
}

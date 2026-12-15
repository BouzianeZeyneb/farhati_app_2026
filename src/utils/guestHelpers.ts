import type { GuestCategory, GuestStatus } from "../store/farhatiStore";

export const GUEST_CATEGORY_OPTIONS: { id: GuestCategory; label: string }[] = [
  { id: "famille", label: "Famille" },
  { id: "amis", label: "Amis" },
  { id: "collegues", label: "Collègues" },
  { id: "belle_famille", label: "Belle-famille" },
];

export const GUEST_STATUS_OPTIONS: {
  id: GuestStatus;
  label: string;
  badgeClass: string;
}[] = [
  {
    id: "confirme",
    label: "Confirmé",
    badgeClass:
      "bg-[#DDE8D8] text-[#2F4D31] border border-[#C4D6BE]",
  },
  {
    id: "en_attente",
    label: "En attente",
    badgeClass:
      "bg-[#FCE9C8] text-[#8A5A19] border border-[#EED3A3]",
  },
  {
    id: "refuse",
    label: "Refusé",
    badgeClass:
      "bg-[#FADCE1] text-[#B5546A] border border-[#EFC0C8]",
  },
];

export function getGuestCategoryLabel(category: GuestCategory): string {
  return (
    GUEST_CATEGORY_OPTIONS.find((item) => item.id === category)?.label ||
    "Famille"
  );
}

export function getGuestStatusMeta(status: GuestStatus) {
  return (
    GUEST_STATUS_OPTIONS.find((item) => item.id === status) ||
    GUEST_STATUS_OPTIONS[1]
  );
}

export function getGuestInitials(firstName: string, lastName: string): string {
  const f = firstName.trim().charAt(0).toUpperCase();
  const l = lastName.trim().charAt(0).toUpperCase();
  return `${f}${l}` || "?";
}

export function resizeGuestImageFile(file: File): Promise<string> {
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

export interface MonEspaceProfile {
  firstName: string;
  lastName: string;
  weddingDate: string;
  welcomeMessage: string;
  avatarPhoto?: string;
}

export interface MonEspaceJournalEntry {
  id: string;
  title: string;
  content: string;
  date: string; // YYYY-MM-DD
  photoUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export type MonEspaceInspirationCategory =
  | "decoration"
  | "robes"
  | "fleurs"
  | "beaute"
  | "autre";

export interface MonEspaceInspirationItem {
  id: string;
  title: string;
  category: MonEspaceInspirationCategory;
  imageUrl: string;
  description: string;
  notes: string;
  favorite: boolean;
  createdAt: string;
}

export interface MonEspacePreferences {
  favoriteColors: string[];
  style: string;
  approximateSize: "XS" | "S" | "M" | "L" | "XL" | "XXL";
  shoeSize: string;
  dressNotes: string;
  clothingPreferences: string[];
  additionalNotes: string;
}

export interface MonEspacePrivateNote {
  id: string;
  title: string;
  content: string;
  tag: string;
  createdAt: string;
  updatedAt: string;
}

export type MonEspaceMemoryType = "photo" | "moment";

export interface MonEspaceMemoryItem {
  id: string;
  title: string;
  type: MonEspaceMemoryType;
  imageUrl?: string;
  description: string;
  date: string; // YYYY-MM-DD
  favorite: boolean;
  createdAt: string;
}

export interface MonEspaceVaultData {
  profile: MonEspaceProfile;
  journal: MonEspaceJournalEntry[];
  inspirations: MonEspaceInspirationItem[];
  preferences: MonEspacePreferences;
  privateNotes: MonEspacePrivateNote[];
  memories: MonEspaceMemoryItem[];
}

export type AutoLockMinutes = 0 | 1 | 5 | 15;

export interface MonEspaceSecurityMeta {
  version: 1;
  saltB64: string;
  pinVerifierB64: string;
  pinWrappedDekB64: string;
  pinWrappedDekIvB64: string;
  biometricEnabled: boolean;
  biometricCredentialIdB64?: string;
  bioWrappedDekB64?: string;
  bioWrappedDekIvB64?: string;
  bioSaltB64?: string;
  autoLockMinutes: AutoLockMinutes;
  lockOnExit: boolean;
  failedAttempts: number;
  lockoutUntil: number | null;
  updatedAt: string;
}

export type BiometricAvailabilityMode = "capacitor" | "webauthn" | "none";

export interface BiometricCapability {
  available: boolean;
  mode: BiometricAvailabilityMode;
  label: string;
  reason?: string;
}

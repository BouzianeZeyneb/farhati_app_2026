import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { MonEspaceReactContext } from "./monEspaceReactContext";
import type {
  AutoLockMinutes,
  BiometricCapability,
  MonEspaceInspirationItem,
  MonEspaceJournalEntry,
  MonEspaceMemoryItem,
  MonEspacePreferences,
  MonEspacePrivateNote,
  MonEspaceProfile,
  MonEspaceSecurityMeta,
  MonEspaceVaultData,
} from "../types/monEspace";
import {
  changeVaultPin,
  createVaultWithPin,
  detectBiometricCapabilities,
  disableBiometricUnlock,
  enableBiometricUnlock,
  loadSecurityMeta,
  saveEncryptedVault,
  unlockVaultWithBiometrics,
  unlockVaultWithPin,
  updateSecurityMetaSettings,
  wipeMonEspaceVault,
} from "../utils/monEspaceSecurity";
import imgBeaute from "../assets/images/cat_beaute.jpg";
import imgDecoration from "../assets/images/cat_decoration.jpg";
import imgRobes from "../assets/images/cat_robe_ceremonie.jpg";
import imgBouquet from "../assets/images/farhati_decor_homeware_1796311308275.jpg";
import imgRings from "../assets/images/farhati_wedding_rings_1796687922708.jpg";

// Mon Espace context is kept stable across provider refreshes.
export function buildDefaultMonEspaceData(
  brideName = "",
  weddingDate = ""
): MonEspaceVaultData {
  const parts = brideName.trim().split(/\s+/).filter(Boolean);
  const firstName = parts[0] || "Sara";
  const lastName = parts.slice(1).join(" ") || "Ahmed";

  return {
    profile: {
      firstName,
      lastName,
      weddingDate: weddingDate || "2027-06-15",
      welcomeMessage:
        "Un endroit rien qu'à vous pour rêver, planifier et vous souvenir...",
    },
    journal: [
      {
        id: "jr-1",
        title: "Une belle journée ♡",
        content:
          "Aujourd'hui, j'ai essayé ma première robe et j'ai ressenti une émotion immense. Chaque détail prend doucement vie.",
        date: "2026-11-12",
        photoUrl: imgRobes,
        createdAt: "2026-11-12T10:00:00Z",
        updatedAt: "2026-11-12T10:00:00Z",
      },
      {
        id: "jr-2",
        title: "Mes rêves de cérémonie",
        content:
          "Je rêve d'une atmosphère douce, lumineuse et raffinée, entourée de ma famille et de fleurs ivoire et poudrées.",
        date: "2026-11-05",
        photoUrl: imgBouquet,
        createdAt: "2026-11-05T18:30:00Z",
        updatedAt: "2026-11-05T18:30:00Z",
      },
    ],
    inspirations: [
      {
        id: "ins-1",
        title: "Bouquet de roses poudrées",
        category: "fleurs",
        imageUrl: imgBouquet,
        description: "Roses crème et poudrées liées d'un ruban en satin ivoire.",
        notes: "À montrer au fleuriste pour le bouquet de cérémonie.",
        favorite: true,
        createdAt: "2026-11-02",
      },
      {
        id: "ins-2",
        title: "Table d'honneur dorée & bougies",
        category: "decoration",
        imageUrl: imgDecoration,
        description: "Vaisselle ivoire, photophores dorés et fleurs fraîches.",
        notes: "Ambiance chaleureuse pour le dîner familial.",
        favorite: true,
        createdAt: "2026-11-04",
      },
      {
        id: "ins-3",
        title: "Robe blanche modeste dentelle",
        category: "robes",
        imageUrl: imgRobes,
        description: "Manches longues fluide et broderies perles délicates.",
        notes: "Vérifier les retouches au niveau des poignets.",
        favorite: false,
        createdAt: "2026-11-07",
      },
      {
        id: "ins-4",
        title: "Mise en beauté douce & naturelle",
        category: "beaute",
        imageUrl: imgBeaute,
        description: "Teint lumineux, rose poudré et parfum floral.",
        notes: "Essai maquillage prévu un mois avant le jour J.",
        favorite: false,
        createdAt: "2026-11-09",
      },
    ],
    preferences: {
      favoriteColors: ["#334A34", "#E8B4B8", "#7A9175", "#F5ECE0", "#C9A35A"],
      style: "Romantique",
      approximateSize: "M",
      shoeSize: "38",
      dressNotes: "Manches longues, coupe fluide et taille marquée.",
      clothingPreferences: ["Élégance", "Simplicité", "Féminité"],
      additionalNotes:
        "Privilégier la soie, le satin mat et les broderies fines dorées.",
    },
    privateNotes: [
      {
        id: "pnote-1",
        title: "Idées de vœux & mots doux",
        content:
          "Penser à écrire quelques lignes sincères pour remercier mes parents avant le départ.",
        tag: "Personnel",
        createdAt: "2026-11-10",
        updatedAt: "2026-11-10",
      },
      {
        id: "pnote-2",
        title: "Essayage privé atelier",
        content:
          "Apporter les escarpins ivoire et le voile de soie pour valider la longueur exacte.",
        tag: "Tenues",
        createdAt: "2026-11-08",
        updatedAt: "2026-11-08",
      },
    ],
    memories: [
      {
        id: "mem-1",
        title: "Nos alliances ♡",
        type: "photo",
        imageUrl: imgRings,
        description: "Le jour où nous avons choisi nos alliances ensemble.",
        date: "2026-10-28",
        favorite: true,
        createdAt: "2026-10-28",
      },
      {
        id: "mem-2",
        title: "Fiançailles en famille",
        type: "moment",
        imageUrl: imgDecoration,
        description:
          "Un moment rempli de joie, de rires et de bénédictions avec nos proches.",
        date: "2026-10-15",
        favorite: true,
        createdAt: "2026-10-15",
      },
    ],
  };
}

export interface MonEspaceContextValue {
  loadingMeta: boolean;
  hasPinConfigured: boolean;
  isLocked: boolean;
  meta: MonEspaceSecurityMeta | null;
  vaultData: MonEspaceVaultData | null;
  biometricCapability: BiometricCapability;
  refreshSecurityState: () => Promise<void>;
  setupPin: (
    pin: string,
    brideName?: string,
    weddingDate?: string
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  unlockWithPin: (
    pin: string
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  unlockWithBiometrics: () => Promise<{ ok: true } | { ok: false; error: string }>;
  lockNow: () => void;
  recordActivity: () => void;
  changePin: (
    currentPin: string,
    newPin: string
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  toggleBiometrics: (
    enable: boolean
  ) => Promise<{ ok: true } | { ok: false; error: string }>;
  updateLockSettings: (patch: {
    autoLockMinutes?: AutoLockMinutes;
    lockOnExit?: boolean;
  }) => Promise<void>;
  wipeAllData: () => Promise<void>;
  // Vault CRUD (only works when unlocked with valid DEK)
  updateProfile: (patch: Partial<MonEspaceProfile>) => Promise<void>;
  addJournalEntry: (
    entry: Omit<MonEspaceJournalEntry, "id" | "createdAt" | "updatedAt">
  ) => Promise<void>;
  updateJournalEntry: (
    id: string,
    patch: Partial<Omit<MonEspaceJournalEntry, "id" | "createdAt">>
  ) => Promise<void>;
  deleteJournalEntry: (id: string) => Promise<void>;
  addInspiration: (
    item: Omit<MonEspaceInspirationItem, "id" | "createdAt">
  ) => Promise<void>;
  updateInspiration: (
    id: string,
    patch: Partial<Omit<MonEspaceInspirationItem, "id" | "createdAt">>
  ) => Promise<void>;
  toggleInspirationFavorite: (id: string) => Promise<void>;
  deleteInspiration: (id: string) => Promise<void>;
  updatePreferences: (patch: Partial<MonEspacePreferences>) => Promise<void>;
  addPrivateNote: (
    note: Omit<MonEspacePrivateNote, "id" | "createdAt" | "updatedAt">
  ) => Promise<void>;
  updatePrivateNote: (
    id: string,
    patch: Partial<Omit<MonEspacePrivateNote, "id" | "createdAt">>
  ) => Promise<void>;
  deletePrivateNote: (id: string) => Promise<void>;
  addMemory: (
    item: Omit<MonEspaceMemoryItem, "id" | "createdAt">
  ) => Promise<void>;
  updateMemory: (
    id: string,
    patch: Partial<Omit<MonEspaceMemoryItem, "id" | "createdAt">>
  ) => Promise<void>;
  toggleMemoryFavorite: (id: string) => Promise<void>;
  deleteMemory: (id: string) => Promise<void>;
}

export function MonEspaceProvider({ children }: { children: React.ReactNode }) {
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [meta, setMeta] = useState<MonEspaceSecurityMeta | null>(null);
  const [dek, setDek] = useState<CryptoKey | null>(null);
  const [vaultData, setVaultData] = useState<MonEspaceVaultData | null>(null);
  const [biometricCapability, setBiometricCapability] =
    useState<BiometricCapability>({
      available: false,
      mode: "none",
      label: "Vérification...",
    });

  const lastActivityRef = useRef<number>(Date.now());
  const dekRef = useRef<CryptoKey | null>(null);
  const vaultDataRef = useRef<MonEspaceVaultData | null>(null);

  useEffect(() => {
    dekRef.current = dek;
  }, [dek]);

  useEffect(() => {
    vaultDataRef.current = vaultData;
  }, [vaultData]);

  const isLocked = !dek || !vaultData;
  const hasPinConfigured = Boolean(meta);

  const lockNow = useCallback(() => {
    dekRef.current = null;
    vaultDataRef.current = null;
    setDek(null);
    setVaultData(null);
  }, []);

  const refreshSecurityState = useCallback(async () => {
    setLoadingMeta(true);
    try {
      const [loadedMeta, bioCap] = await Promise.all([
        loadSecurityMeta(),
        detectBiometricCapabilities(),
      ]);
      setMeta(loadedMeta);
      setBiometricCapability(bioCap);
    } finally {
      setLoadingMeta(false);
    }
  }, []);

  useEffect(() => {
    void refreshSecurityState();
  }, [refreshSecurityState]);

  const recordActivity = useCallback(() => {
    lastActivityRef.current = Date.now();
  }, []);

  // Real inactivity auto-lock timer + Android background visibility check
  useEffect(() => {
    if (isLocked) return;

    const autoLockMinutes = meta?.autoLockMinutes ?? 5;
    const handleActivity = () => {
      lastActivityRef.current = Date.now();
    };

    window.addEventListener("pointerdown", handleActivity, { passive: true });
    window.addEventListener("keydown", handleActivity, { passive: true });
    window.addEventListener("touchstart", handleActivity, { passive: true });

    const interval =
      autoLockMinutes > 0
        ? window.setInterval(() => {
            const elapsed = Date.now() - lastActivityRef.current;
            if (elapsed >= autoLockMinutes * 60_000) {
              lockNow();
            }
          }, 5_000)
        : undefined;

    const handleVisibility = () => {
      if (document.visibilityState === "hidden" && meta?.lockOnExit) {
        lockNow();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.removeEventListener("pointerdown", handleActivity);
      window.removeEventListener("keydown", handleActivity);
      window.removeEventListener("touchstart", handleActivity);
      if (interval !== undefined) window.clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [isLocked, lockNow, meta?.autoLockMinutes, meta?.lockOnExit]);

  const commitVaultUpdate = useCallback(
    async (updater: (prev: MonEspaceVaultData) => MonEspaceVaultData) => {
      const currentDek = dekRef.current;
      const currentData = vaultDataRef.current;
      if (!currentDek || !currentData) {
        throw new Error("Mon Espace est verrouillé.");
      }
      const next = updater(currentData);
      vaultDataRef.current = next;
      setVaultData(next);
      await saveEncryptedVault(currentDek, next);
    },
    []
  );

  const setupPin = useCallback(
    async (pin: string, brideName = "", weddingDate = "") => {
      try {
        const initial = buildDefaultMonEspaceData(brideName, weddingDate);
        const created = await createVaultWithPin(pin, initial);
        lastActivityRef.current = Date.now();
        setMeta(created.meta);
        setDek(created.dek);
        setVaultData(created.data);
        return { ok: true as const };
      } catch (err) {
        return {
          ok: false as const,
          error:
            err instanceof Error
              ? err.message
              : "Impossible d'initialiser votre coffre privé.",
        };
      }
    },
    []
  );

  const unlockWithPin = useCallback(async (pin: string) => {
    const res = await unlockVaultWithPin(pin);
    if (!res.ok) {
      if (res.meta) setMeta(res.meta);
      return { ok: false as const, error: res.error };
    }
    lastActivityRef.current = Date.now();
    setMeta(res.meta);
    setDek(res.dek);
    setVaultData(res.data);
    return { ok: true as const };
  }, []);

  const unlockWithBiometrics = useCallback(async () => {
    const res = await unlockVaultWithBiometrics();
    if (!res.ok) {
      return { ok: false as const, error: res.error };
    }
    lastActivityRef.current = Date.now();
    setMeta(res.meta);
    setDek(res.dek);
    setVaultData(res.data);
    return { ok: true as const };
  }, []);

  const changePin = useCallback(async (currentPin: string, newPin: string) => {
    const res = await changeVaultPin(currentPin, newPin);
    if (!res.ok) return res;
    setMeta(res.meta);
    return { ok: true as const };
  }, []);

  const toggleBiometrics = useCallback(async (enable: boolean) => {
    if (!enable) {
      const updated = await disableBiometricUnlock();
      if (updated) setMeta(updated);
      return { ok: true as const };
    }
    const currentDek = dekRef.current;
    if (!currentDek) {
      return { ok: false as const, error: "Veuillez déverrouiller Mon Espace d'abord." };
    }
    const res = await enableBiometricUnlock(currentDek);
    if (!res.ok) return res;
    setMeta(res.meta);
    return { ok: true as const };
  }, []);

  const updateLockSettings = useCallback(
    async (patch: { autoLockMinutes?: AutoLockMinutes; lockOnExit?: boolean }) => {
      const updated = await updateSecurityMetaSettings(patch);
      if (updated) setMeta(updated);
    },
    []
  );

  const wipeAllData = useCallback(async () => {
    await wipeMonEspaceVault();
    lockNow();
    setMeta(null);
  }, [lockNow]);

  const value = useMemo<MonEspaceContextValue>(
    () => ({
      loadingMeta,
      hasPinConfigured,
      isLocked,
      meta,
      vaultData,
      biometricCapability,
      refreshSecurityState,
      setupPin,
      unlockWithPin,
      unlockWithBiometrics,
      lockNow,
      recordActivity,
      changePin,
      toggleBiometrics,
      updateLockSettings,
      wipeAllData,
      updateProfile: (patch) =>
        commitVaultUpdate((prev) => ({
          ...prev,
          profile: { ...prev.profile, ...patch },
        })),
      addJournalEntry: (entry) =>
        commitVaultUpdate((prev) => {
          const now = new Date().toISOString();
          return {
            ...prev,
            journal: [
              {
                ...entry,
                id: `jr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                createdAt: now,
                updatedAt: now,
              },
              ...prev.journal,
            ],
          };
        }),
      updateJournalEntry: (id, patch) =>
        commitVaultUpdate((prev) => ({
          ...prev,
          journal: prev.journal.map((item) =>
            item.id === id
              ? { ...item, ...patch, updatedAt: new Date().toISOString() }
              : item
          ),
        })),
      deleteJournalEntry: (id) =>
        commitVaultUpdate((prev) => ({
          ...prev,
          journal: prev.journal.filter((item) => item.id !== id),
        })),
      addInspiration: (item) =>
        commitVaultUpdate((prev) => ({
          ...prev,
          inspirations: [
            {
              ...item,
              id: `ins-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              createdAt: new Date().toISOString().slice(0, 10),
            },
            ...prev.inspirations,
          ],
        })),
      updateInspiration: (id, patch) =>
        commitVaultUpdate((prev) => ({
          ...prev,
          inspirations: prev.inspirations.map((item) =>
            item.id === id ? { ...item, ...patch } : item
          ),
        })),
      toggleInspirationFavorite: (id) =>
        commitVaultUpdate((prev) => ({
          ...prev,
          inspirations: prev.inspirations.map((item) =>
            item.id === id ? { ...item, favorite: !item.favorite } : item
          ),
        })),
      deleteInspiration: (id) =>
        commitVaultUpdate((prev) => ({
          ...prev,
          inspirations: prev.inspirations.filter((item) => item.id !== id),
        })),
      updatePreferences: (patch) =>
        commitVaultUpdate((prev) => ({
          ...prev,
          preferences: { ...prev.preferences, ...patch },
        })),
      addPrivateNote: (note) =>
        commitVaultUpdate((prev) => {
          const today = new Date().toISOString().slice(0, 10);
          return {
            ...prev,
            privateNotes: [
              {
                ...note,
                id: `pn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                createdAt: today,
                updatedAt: today,
              },
              ...prev.privateNotes,
            ],
          };
        }),
      updatePrivateNote: (id, patch) =>
        commitVaultUpdate((prev) => ({
          ...prev,
          privateNotes: prev.privateNotes.map((item) =>
            item.id === id
              ? {
                  ...item,
                  ...patch,
                  updatedAt: new Date().toISOString().slice(0, 10),
                }
              : item
          ),
        })),
      deletePrivateNote: (id) =>
        commitVaultUpdate((prev) => ({
          ...prev,
          privateNotes: prev.privateNotes.filter((item) => item.id !== id),
        })),
      addMemory: (item) =>
        commitVaultUpdate((prev) => ({
          ...prev,
          memories: [
            {
              ...item,
              id: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              createdAt: new Date().toISOString().slice(0, 10),
            },
            ...prev.memories,
          ],
        })),
      updateMemory: (id, patch) =>
        commitVaultUpdate((prev) => ({
          ...prev,
          memories: prev.memories.map((item) =>
            item.id === id ? { ...item, ...patch } : item
          ),
        })),
      toggleMemoryFavorite: (id) =>
        commitVaultUpdate((prev) => ({
          ...prev,
          memories: prev.memories.map((item) =>
            item.id === id ? { ...item, favorite: !item.favorite } : item
          ),
        })),
      deleteMemory: (id) =>
        commitVaultUpdate((prev) => ({
          ...prev,
          memories: prev.memories.filter((item) => item.id !== id),
        })),
    }),
    [
      loadingMeta,
      hasPinConfigured,
      isLocked,
      meta,
      vaultData,
      biometricCapability,
      refreshSecurityState,
      setupPin,
      unlockWithPin,
      unlockWithBiometrics,
      lockNow,
      recordActivity,
      changePin,
      toggleBiometrics,
      updateLockSettings,
      wipeAllData,
      commitVaultUpdate,
    ]
  );

  return (
    <MonEspaceReactContext.Provider value={value}>
      {children}
    </MonEspaceReactContext.Provider>
  );
}

export function useMonEspace(): MonEspaceContextValue {
  const ctx = React.useContext(MonEspaceReactContext);
  if (!ctx) {
    throw new Error(
      "useMonEspace doit être utilisé à l'intérieur de MonEspaceProvider"
    );
  }
  return ctx;
}

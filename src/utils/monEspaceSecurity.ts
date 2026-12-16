import type {
  AutoLockMinutes,
  BiometricCapability,
  MonEspaceSecurityMeta,
  MonEspaceVaultData,
} from "../types/monEspace";

const META_STORAGE_KEY = "farhati_mon_espace_meta_v1";
const VAULT_STORAGE_KEY = "farhati_mon_espace_vault_v1";
const PBKDF2_ITERATIONS = 120_000;
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_DURATION_MS = 30_000;

interface EncryptedVaultEnvelope {
  version: 1;
  ivB64: string;
  ciphertextB64: string;
}

interface CapacitorLike {
  isNativePlatform?: () => boolean;
  getPlatform?: () => string;
  Plugins?: {
    Preferences?: {
      get: (opts: { key: string }) => Promise<{ value: string | null }>;
      set: (opts: { key: string; value: string }) => Promise<void>;
      remove: (opts: { key: string }) => Promise<void>;
    };
    NativeBiometric?: {
      isAvailable: () => Promise<{ isAvailable: boolean; biometryType?: number }>;
      verifyIdentity: (opts: {
        reason: string;
        title?: string;
        subtitle?: string;
        description?: string;
      }) => Promise<void>;
    };
    BiometricAuth?: {
      checkBiometry: () => Promise<{ isAvailable: boolean }>;
      authenticate: (opts: { reason: string }) => Promise<void>;
    };
  };
}

function getCapacitor(): CapacitorLike | undefined {
  return (window as unknown as { Capacitor?: CapacitorLike }).Capacitor;
}

function bytesToB64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

function b64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

function requireCryptoSubtle(): SubtleCrypto {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error(
      "Le chiffrement WebCrypto n'est pas disponible dans cet environnement."
    );
  }
  return window.crypto.subtle;
}

async function persistPair(key: string, value: string): Promise<void> {
  try {
    localStorage.setItem(key, value);
  } catch {
    throw new Error(
      "Espace de stockage local insuffisant pour enregistrer vos données."
    );
  }

  const capPrefs = getCapacitor()?.Plugins?.Preferences;
  if (capPrefs) {
    try {
      await capPrefs.set({ key, value });
    } catch {
      // Ignore native Preferences sync errors if localStorage succeeded
    }
  }
}

async function readStoredValue(key: string): Promise<string | null> {
  try {
    const localVal = localStorage.getItem(key);
    if (localVal) return localVal;
  } catch {
    // Ignore localStorage read errors
  }

  const capPrefs = getCapacitor()?.Plugins?.Preferences;
  if (capPrefs) {
    try {
      const res = await capPrefs.get({ key });
      if (res?.value) {
        try {
          localStorage.setItem(key, res.value);
        } catch {
          // Ignore cache write errors
        }
        return res.value;
      }
    } catch {
      // Ignore native Preferences read errors
    }
  }
  return null;
}

async function removeStoredKey(key: string): Promise<void> {
  try {
    localStorage.removeItem(key);
  } catch {
    // Ignore
  }
  const capPrefs = getCapacitor()?.Plugins?.Preferences;
  if (capPrefs) {
    try {
      await capPrefs.remove({ key });
    } catch {
      // Ignore
    }
  }
}

async function derivePinBits(
  pin: string,
  salt: Uint8Array,
  purpose: "verify" | "wrap"
): Promise<Uint8Array> {
  const subtle = requireCryptoSubtle();
  const encoder = new TextEncoder();
  const baseKey = await subtle.importKey(
    "raw",
    encoder.encode(`farhati-mon-espace:${purpose}:${pin}`),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: toArrayBuffer(salt),
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    baseKey,
    256
  );
  return new Uint8Array(bits);
}

async function importAesGcmKey(rawBytes: Uint8Array): Promise<CryptoKey> {
  const subtle = requireCryptoSubtle();
  return subtle.importKey(
    "raw",
    toArrayBuffer(rawBytes),
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
}

async function wrapDekWithSecretBytes(
  dek: CryptoKey,
  wrappingSecretBytes: Uint8Array
): Promise<{ wrappedB64: string; ivB64: string }> {
  const subtle = requireCryptoSubtle();
  const wrappingKey = await importAesGcmKey(wrappingSecretBytes);
  const rawDek = new Uint8Array(await subtle.exportKey("raw", dek));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const wrapped = await subtle.encrypt(
    { name: "AES-GCM", iv: toArrayBuffer(iv) },
    wrappingKey,
    toArrayBuffer(rawDek)
  );
  rawDek.fill(0);
  return {
    wrappedB64: bytesToB64(new Uint8Array(wrapped)),
    ivB64: bytesToB64(iv),
  };
}

async function unwrapDekWithSecretBytes(
  wrappedB64: string,
  ivB64: string,
  wrappingSecretBytes: Uint8Array
): Promise<CryptoKey> {
  const subtle = requireCryptoSubtle();
  const wrappingKey = await importAesGcmKey(wrappingSecretBytes);
  const rawDekBuf = await subtle.decrypt(
    { name: "AES-GCM", iv: toArrayBuffer(b64ToBytes(ivB64)) },
    wrappingKey,
    toArrayBuffer(b64ToBytes(wrappedB64))
  );
  return subtle.importKey(
    "raw",
    rawDekBuf,
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
}

async function deriveBioWrappingBytes(
  credentialIdB64: string,
  bioSaltB64: string
): Promise<Uint8Array> {
  const subtle = requireCryptoSubtle();
  const encoder = new TextEncoder();
  const baseKey = await subtle.importKey(
    "raw",
    encoder.encode(`farhati-bio-wrap:${credentialIdB64}`),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: toArrayBuffer(b64ToBytes(bioSaltB64)),
      iterations: 60_000,
      hash: "SHA-256",
    },
    baseKey,
    256
  );
  return new Uint8Array(bits);
}

export async function loadSecurityMeta(): Promise<MonEspaceSecurityMeta | null> {
  const raw = await readStoredValue(META_STORAGE_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as MonEspaceSecurityMeta;
    if (
      parsed &&
      parsed.version === 1 &&
      parsed.saltB64 &&
      parsed.pinVerifierB64 &&
      parsed.pinWrappedDekB64
    ) {
      return parsed;
    }
  } catch {
    // Ignore corrupted metadata
  }
  return null;
}

async function saveSecurityMeta(meta: MonEspaceSecurityMeta): Promise<void> {
  await persistPair(META_STORAGE_KEY, JSON.stringify(meta));
}

export async function saveEncryptedVault(
  dek: CryptoKey,
  data: MonEspaceVaultData
): Promise<void> {
  const subtle = requireCryptoSubtle();
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(JSON.stringify(data));
  const ciphertext = await subtle.encrypt(
    { name: "AES-GCM", iv: toArrayBuffer(iv) },
    dek,
    toArrayBuffer(encoded)
  );
  const envelope: EncryptedVaultEnvelope = {
    version: 1,
    ivB64: bytesToB64(iv),
    ciphertextB64: bytesToB64(new Uint8Array(ciphertext)),
  };
  await persistPair(VAULT_STORAGE_KEY, JSON.stringify(envelope));
}

async function readAndDecryptVault(
  dek: CryptoKey
): Promise<MonEspaceVaultData> {
  const subtle = requireCryptoSubtle();
  const raw = await readStoredValue(VAULT_STORAGE_KEY);
  if (!raw) {
    throw new Error("Coffre chiffré introuvable.");
  }
  const envelope = JSON.parse(raw) as EncryptedVaultEnvelope;
  const plaintext = await subtle.decrypt(
    { name: "AES-GCM", iv: toArrayBuffer(b64ToBytes(envelope.ivB64)) },
    dek,
    toArrayBuffer(b64ToBytes(envelope.ciphertextB64))
  );
  const json = new TextDecoder().decode(plaintext);
  return JSON.parse(json) as MonEspaceVaultData;
}

export async function createVaultWithPin(
  pin: string,
  initialData: MonEspaceVaultData
): Promise<{ meta: MonEspaceSecurityMeta; dek: CryptoKey; data: MonEspaceVaultData }> {
  if (!/^\d{4}$/.test(pin)) {
    throw new Error("Le code PIN doit contenir exactement 4 chiffres.");
  }

  const subtle = requireCryptoSubtle();
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const verifier = await derivePinBits(pin, salt, "verify");
  const wrapSecret = await derivePinBits(pin, salt, "wrap");

  const dek = await subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
  const wrapped = await wrapDekWithSecretBytes(dek, wrapSecret);
  wrapSecret.fill(0);

  const meta: MonEspaceSecurityMeta = {
    version: 1,
    saltB64: bytesToB64(salt),
    pinVerifierB64: bytesToB64(verifier),
    pinWrappedDekB64: wrapped.wrappedB64,
    pinWrappedDekIvB64: wrapped.ivB64,
    biometricEnabled: false,
    autoLockMinutes: 5,
    lockOnExit: true,
    failedAttempts: 0,
    lockoutUntil: null,
    updatedAt: new Date().toISOString(),
  };

  await saveEncryptedVault(dek, initialData);
  await saveSecurityMeta(meta);

  return { meta, dek, data: initialData };
}

export async function unlockVaultWithPin(pin: string): Promise<
  | { ok: true; meta: MonEspaceSecurityMeta; dek: CryptoKey; data: MonEspaceVaultData }
  | { ok: false; error: string; meta: MonEspaceSecurityMeta | null }
> {
  const meta = await loadSecurityMeta();
  if (!meta) {
    return {
      ok: false,
      error: "Aucun code PIN configuré.",
      meta: null,
    };
  }

  const now = Date.now();
  if (meta.lockoutUntil && now < meta.lockoutUntil) {
    const seconds = Math.ceil((meta.lockoutUntil - now) / 1000);
    return {
      ok: false,
      error: `Trop de tentatives. Réessayez dans ${seconds} s.`,
      meta,
    };
  }

  const salt = b64ToBytes(meta.saltB64);
  const candidateVerifier = await derivePinBits(pin, salt, "verify");
  const expectedVerifier = b64ToBytes(meta.pinVerifierB64);

  if (!timingSafeEqual(candidateVerifier, expectedVerifier)) {
    const nextFailed = (meta.failedAttempts || 0) + 1;
    const hitLimit = nextFailed >= MAX_FAILED_ATTEMPTS;
    const updatedMeta: MonEspaceSecurityMeta = {
      ...meta,
      failedAttempts: hitLimit ? 0 : nextFailed,
      lockoutUntil: hitLimit ? Date.now() + LOCKOUT_DURATION_MS : null,
      updatedAt: new Date().toISOString(),
    };
    await saveSecurityMeta(updatedMeta);
    return {
      ok: false,
      error: hitLimit
        ? "Trop de codes erronés. Espace bloqué pendant 30 secondes."
        : `Code PIN incorrect (${MAX_FAILED_ATTEMPTS - nextFailed} essai(s) restant(s)).`,
      meta: updatedMeta,
    };
  }

  const wrapSecret = await derivePinBits(pin, salt, "wrap");
  try {
    const dek = await unwrapDekWithSecretBytes(
      meta.pinWrappedDekB64,
      meta.pinWrappedDekIvB64,
      wrapSecret
    );
    wrapSecret.fill(0);
    const data = await readAndDecryptVault(dek);
    const cleanMeta: MonEspaceSecurityMeta = {
      ...meta,
      failedAttempts: 0,
      lockoutUntil: null,
      updatedAt: new Date().toISOString(),
    };
    await saveSecurityMeta(cleanMeta);
    return { ok: true, meta: cleanMeta, dek, data };
  } catch {
    wrapSecret.fill(0);
    return {
      ok: false,
      error: "Impossible de déchiffrer vos données privées.",
      meta,
    };
  }
}

export async function changeVaultPin(
  currentPin: string,
  newPin: string
): Promise<{ ok: true; meta: MonEspaceSecurityMeta } | { ok: false; error: string }> {
  if (!/^\d{4}$/.test(newPin)) {
    return {
      ok: false,
      error: "Le nouveau code PIN doit contenir exactement 4 chiffres.",
    };
  }
  const verifyRes = await unlockVaultWithPin(currentPin);
  if (!verifyRes.ok) {
    return { ok: false, error: verifyRes.error };
  }

  const newSalt = window.crypto.getRandomValues(new Uint8Array(16));
  const newVerifier = await derivePinBits(newPin, newSalt, "verify");
  const newWrapSecret = await derivePinBits(newPin, newSalt, "wrap");
  const wrapped = await wrapDekWithSecretBytes(verifyRes.dek, newWrapSecret);
  newWrapSecret.fill(0);

  const nextMeta: MonEspaceSecurityMeta = {
    ...verifyRes.meta,
    saltB64: bytesToB64(newSalt),
    pinVerifierB64: bytesToB64(newVerifier),
    pinWrappedDekB64: wrapped.wrappedB64,
    pinWrappedDekIvB64: wrapped.ivB64,
    failedAttempts: 0,
    lockoutUntil: null,
    updatedAt: new Date().toISOString(),
  };

  await saveSecurityMeta(nextMeta);
  return { ok: true, meta: nextMeta };
}

export async function updateSecurityMetaSettings(
  patch: Partial<Pick<MonEspaceSecurityMeta, "autoLockMinutes" | "lockOnExit">>
): Promise<MonEspaceSecurityMeta | null> {
  const meta = await loadSecurityMeta();
  if (!meta) return null;
  const nextMeta: MonEspaceSecurityMeta = {
    ...meta,
    autoLockMinutes: (patch.autoLockMinutes ?? meta.autoLockMinutes) as AutoLockMinutes,
    lockOnExit: patch.lockOnExit ?? meta.lockOnExit,
    updatedAt: new Date().toISOString(),
  };
  await saveSecurityMeta(nextMeta);
  return nextMeta;
}

export async function detectBiometricCapabilities(): Promise<BiometricCapability> {
  const cap = getCapacitor();
  const nativeBio = cap?.Plugins?.NativeBiometric;
  const bioAuth = cap?.Plugins?.BiometricAuth;

  if (nativeBio) {
    try {
      const res = await nativeBio.isAvailable();
      if (res?.isAvailable) {
        return {
          available: true,
          mode: "capacitor",
          label: "Empreinte digitale Android",
        };
      }
    } catch {
      // Fall through to WebAuthn check
    }
  }

  if (bioAuth) {
    try {
      const res = await bioAuth.checkBiometry();
      if (res?.isAvailable) {
        return {
          available: true,
          mode: "capacitor",
          label: "Biométrie de l'appareil",
        };
      }
    } catch {
      // Fall through
    }
  }

  if (
    typeof window !== "undefined" &&
    window.isSecureContext &&
    typeof window.PublicKeyCredential !== "undefined" &&
    typeof window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable ===
      "function"
  ) {
    try {
      const available =
        await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      if (available) {
        return {
          available: true,
          mode: "webauthn",
          label: "Empreinte digitale / Biométrie",
        };
      }
    } catch {
      return {
        available: false,
        mode: "none",
        label: "Non disponible",
        reason:
          "La biométrie n'est pas autorisée dans cet environnement. Utilisez votre code PIN.",
      };
    }
  }

  return {
    available: false,
    mode: "none",
    label: "Non disponible",
    reason:
      "Aucun capteur biométrique compatible détecté sur cet appareil ou navigateur. Le code PIN reste actif.",
  };
}

export async function enableBiometricUnlock(
  dek: CryptoKey
): Promise<{ ok: true; meta: MonEspaceSecurityMeta } | { ok: false; error: string }> {
  const meta = await loadSecurityMeta();
  if (!meta) {
    return { ok: false, error: "Configuration Mon Espace introuvable." };
  }

  const capability = await detectBiometricCapabilities();
  if (!capability.available) {
    return {
      ok: false,
      error:
        capability.reason ||
        "L'authentification biométrique n'est pas disponible sur cet appareil.",
    };
  }

  let credentialIdB64 = "capacitor-native-biometry";

  if (capability.mode === "webauthn") {
    try {
      const challenge = window.crypto.getRandomValues(new Uint8Array(32));
      const userId = window.crypto.getRandomValues(new Uint8Array(16));
      const cred = (await navigator.credentials.create({
        publicKey: {
          challenge,
          rp: {
            name: "FARHATI — Mon Espace",
            id: window.location.hostname || undefined,
          },
          user: {
            id: userId,
            name: "farhati-mon-espace",
            displayName: "Mon Espace FARHATI",
          },
          pubKeyCredParams: [
            { type: "public-key", alg: -7 },
            { type: "public-key", alg: -257 },
          ],
          authenticatorSelection: {
            authenticatorAttachment: "platform",
            userVerification: "required",
            residentKey: "preferred",
          },
          timeout: 45_000,
        },
      })) as PublicKeyCredential | null;

      if (!cred) {
        return {
          ok: false,
          error: "Enregistrement biométrique annulé.",
        };
      }
      credentialIdB64 = bytesToB64(new Uint8Array(cred.rawId));
    } catch {
      return {
        ok: false,
        error:
          "L'authentification biométrique est bloquée ou indisponible ici. Le code PIN reste votre protection.",
      };
    }
  } else if (capability.mode === "capacitor") {
    try {
      const cap = getCapacitor();
      if (cap?.Plugins?.NativeBiometric) {
        await cap.Plugins.NativeBiometric.verifyIdentity({
          reason: "Activer l'empreinte digitale pour Mon Espace FARHATI",
          title: "Empreinte digitale",
        });
      } else if (cap?.Plugins?.BiometricAuth) {
        await cap.Plugins.BiometricAuth.authenticate({
          reason: "Activer l'empreinte digitale pour Mon Espace FARHATI",
        });
      }
      const randomToken = window.crypto.getRandomValues(new Uint8Array(24));
      credentialIdB64 = `cap:${bytesToB64(randomToken)}`;
    } catch {
      return {
        ok: false,
        error: "Vérification d'empreinte annulée.",
      };
    }
  }

  const bioSaltB64 = bytesToB64(window.crypto.getRandomValues(new Uint8Array(16)));
  const bioWrapBytes = await deriveBioWrappingBytes(credentialIdB64, bioSaltB64);
  const wrapped = await wrapDekWithSecretBytes(dek, bioWrapBytes);
  bioWrapBytes.fill(0);

  const nextMeta: MonEspaceSecurityMeta = {
    ...meta,
    biometricEnabled: true,
    biometricCredentialIdB64: credentialIdB64,
    bioWrappedDekB64: wrapped.wrappedB64,
    bioWrappedDekIvB64: wrapped.ivB64,
    bioSaltB64,
    updatedAt: new Date().toISOString(),
  };

  await saveSecurityMeta(nextMeta);
  return { ok: true, meta: nextMeta };
}

export async function disableBiometricUnlock(): Promise<MonEspaceSecurityMeta | null> {
  const meta = await loadSecurityMeta();
  if (!meta) return null;
  const nextMeta: MonEspaceSecurityMeta = {
    ...meta,
    biometricEnabled: false,
    biometricCredentialIdB64: undefined,
    bioWrappedDekB64: undefined,
    bioWrappedDekIvB64: undefined,
    bioSaltB64: undefined,
    updatedAt: new Date().toISOString(),
  };
  await saveSecurityMeta(nextMeta);
  return nextMeta;
}

export async function unlockVaultWithBiometrics(): Promise<
  | { ok: true; meta: MonEspaceSecurityMeta; dek: CryptoKey; data: MonEspaceVaultData }
  | { ok: false; error: string }
> {
  const meta = await loadSecurityMeta();
  if (
    !meta ||
    !meta.biometricEnabled ||
    !meta.biometricCredentialIdB64 ||
    !meta.bioWrappedDekB64 ||
    !meta.bioWrappedDekIvB64 ||
    !meta.bioSaltB64
  ) {
    return {
      ok: false,
      error: "L'empreinte digitale n'est pas configurée. Utilisez votre code PIN.",
    };
  }

  const capability = await detectBiometricCapabilities();
  if (!capability.available) {
    return {
      ok: false,
      error: "Capteur biométrique indisponible. Saisissez votre code PIN.",
    };
  }

  try {
    if (capability.mode === "capacitor") {
      const cap = getCapacitor();
      if (cap?.Plugins?.NativeBiometric) {
        await cap.Plugins.NativeBiometric.verifyIdentity({
          reason: "Déverrouiller Mon Espace FARHATI",
          title: "Mon Espace",
          subtitle: "Authentification privée",
        });
      } else if (cap?.Plugins?.BiometricAuth) {
        await cap.Plugins.BiometricAuth.authenticate({
          reason: "Déverrouiller Mon Espace FARHATI",
        });
      }
    } else {
      const challenge = window.crypto.getRandomValues(new Uint8Array(32));
      const assertion = await navigator.credentials.get({
        publicKey: {
          challenge,
          allowCredentials: [
            {
              type: "public-key",
              id: toArrayBuffer(b64ToBytes(meta.biometricCredentialIdB64)),
            },
          ],
          userVerification: "required",
          timeout: 45_000,
        },
      });
      if (!assertion) {
        return {
          ok: false,
          error: "Authentification biométrique annulée. Utilisez le code PIN.",
        };
      }
    }

    const bioWrapBytes = await deriveBioWrappingBytes(
      meta.biometricCredentialIdB64,
      meta.bioSaltB64
    );
    const dek = await unwrapDekWithSecretBytes(
      meta.bioWrappedDekB64,
      meta.bioWrappedDekIvB64,
      bioWrapBytes
    );
    bioWrapBytes.fill(0);
    const data = await readAndDecryptVault(dek);
    return { ok: true, meta, dek, data };
  } catch {
    return {
      ok: false,
      error:
        "Vérification biométrique non aboutie. Veuillez entrer votre code PIN.",
    };
  }
}

export async function wipeMonEspaceVault(): Promise<void> {
  await removeStoredKey(META_STORAGE_KEY);
  await removeStoredKey(VAULT_STORAGE_KEY);
}

export function compressImageFile(
  file: File,
  maxDimension = 900,
  quality = 0.78
): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > 8 * 1024 * 1024) {
      reject(new Error("Image trop lourde (maximum 8 Mo)."));
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Lecture de l'image impossible."));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== "string") {
        reject(new Error("Format d'image invalide."));
        return;
      }

      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = Math.min(
          1,
          maxDimension / Math.max(img.width || 1, img.height || 1)
        );
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        try {
          resolve(canvas.toDataURL("image/jpeg", quality));
        } catch {
          resolve(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

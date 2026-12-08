/**
 * Keystore BYOK: API key dienkripsi AES-GCM 256 dengan kunci non-extractable
 * yang disimpan di IndexedDB. Ciphertext di localStorage.
 *
 * Konsekuensi yang disengaja: kunci hanya bisa didekripsi di origin dan profil
 * browser yang sama, dan kunci mentah tidak pernah bisa diekspor.
 */

const DB_NAME = "snbt-prep-keystore";
const STORE = "keys";
const KEY_ID = "ai-key";
const STORAGE_PREFIX = "snbt:ai:";

export interface StoredAiConfig {
  readonly baseUrl: string;
  readonly model: string;
  readonly temperature: number;
  readonly maxTokens: number;
  readonly hasKey: boolean;
  readonly lastVerifiedAt: number | null;
}

interface EncryptedBlob {
  readonly iv: string;
  readonly ct: string;
}

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof indexedDB !== "undefined";
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB gagal dibuka."));
  });
}

async function readKey(): Promise<CryptoKey | null> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).get(KEY_ID);
    req.onsuccess = () => {
      const value = req.result as CryptoKey | undefined;
      resolve(value ?? null);
    };
    req.onerror = () => reject(req.error);
  });
}

async function writeKey(key: CryptoKey): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE, "readwrite");
    tx.objectStore(STORE).put(key, KEY_ID);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

async function getOrCreateKey(): Promise<CryptoKey> {
  const existing = await readKey();
  if (existing) return existing;
  const key = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
  await writeKey(key);
  return key;
}

function toBase64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function fromBase64(value: string): Uint8Array<ArrayBuffer> {
  const binary = atob(value);
  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function encrypt(plain: string): Promise<EncryptedBlob> {
  const key = await getOrCreateKey();
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const encoded = new TextEncoder().encode(plain);
  const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoded);
  return { iv: toBase64(iv), ct: toBase64(new Uint8Array(cipher)) };
}

async function decrypt(blob: EncryptedBlob): Promise<string> {
  const key = await getOrCreateKey();
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: fromBase64(blob.iv) },
    key,
    fromBase64(blob.ct),
  );
  return new TextDecoder().decode(plain);
}

function readRaw(name: string): string | null {
  if (!isBrowser()) return null;
  try {
    return window.localStorage.getItem(STORAGE_PREFIX + name);
  } catch {
    return null;
  }
}

function writeRaw(name: string, value: string | null): void {
  if (!isBrowser()) return;
  try {
    if (value === null) window.localStorage.removeItem(STORAGE_PREFIX + name);
    else window.localStorage.setItem(STORAGE_PREFIX + name, value);
  } catch {
    // Mode privat dengan storage penuh: fitur AI tetap jalan selama sesi ini.
  }
}

export function readConfig(): StoredAiConfig {
  const baseUrl = readRaw("baseUrl") ?? "";
  const model = readRaw("model") ?? "";
  const temperature = Number.parseFloat(readRaw("temperature") ?? "0.6");
  const maxTokens = Number.parseInt(readRaw("maxTokens") ?? "2048", 10);
  const verified = Number.parseInt(readRaw("verifiedAt") ?? "", 10);
  return {
    baseUrl,
    model,
    temperature: Number.isFinite(temperature) ? temperature : 0.6,
    maxTokens: Number.isFinite(maxTokens) ? maxTokens : 2048,
    hasKey: Boolean(readRaw("key")),
    lastVerifiedAt: Number.isFinite(verified) ? verified : null,
  };
}

export function saveConfig(
  config: Omit<StoredAiConfig, "hasKey" | "lastVerifiedAt">,
): void {
  writeRaw("baseUrl", config.baseUrl.trim());
  writeRaw("model", config.model.trim());
  writeRaw("temperature", String(config.temperature));
  writeRaw("maxTokens", String(config.maxTokens));
  writeRaw("verifiedAt", null);
}

export async function saveApiKey(plain: string): Promise<void> {
  if (!isBrowser()) throw new Error("Penyimpanan kunci hanya tersedia di browser.");
  if (!plain.trim()) {
    writeRaw("key", null);
    return;
  }
  const blob = await encrypt(plain.trim());
  writeRaw("key", JSON.stringify(blob));
  writeRaw("verifiedAt", null);
}

export async function loadApiKey(): Promise<string | null> {
  const raw = readRaw("key");
  if (!raw) return null;
  try {
    return await decrypt(JSON.parse(raw) as EncryptedBlob);
  } catch {
    return null;
  }
}

export function markVerified(): void {
  writeRaw("verifiedAt", String(Date.now()));
}

export function forgetAll(): void {
  for (const name of ["baseUrl", "model", "temperature", "maxTokens", "key", "verifiedAt"]) {
    writeRaw(name, null);
  }
}

export function hasStoredKey(): boolean {
  return Boolean(readRaw("key"));
}

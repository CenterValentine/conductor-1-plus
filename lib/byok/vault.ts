export type VaultEntry = {
  id: string;
  label: string;
  providerId: string;
  last4: string;
  createdAt: string;
  updatedAt: string;
};

export type EncryptedVaultEntry = VaultEntry & {
  ciphertext: string;
  iv: string;
  salt: string;
};

const STORAGE_KEY = 'studio:byok:v1';

function bufferToBase64(buffer: ArrayBuffer) {
  return btoa(String.fromCharCode(...new Uint8Array(buffer)));
}

function base64ToBuffer(base64: string) {
  return Uint8Array.from(atob(base64), c => c.charCodeAt(0)).buffer;
}

async function deriveKey(passphrase: string, salt: Uint8Array) {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey'],
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations: 100_000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

export async function encryptSecret(passphrase: string, secret: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const key = await deriveKey(passphrase, salt);
  const enc = new TextEncoder();
  const ciphertext = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    enc.encode(secret),
  );

  return {
    ciphertext: bufferToBase64(ciphertext),
    iv: bufferToBase64(iv.buffer),
    salt: bufferToBase64(salt.buffer),
  };
}

export async function decryptSecret(
  passphrase: string,
  entry: EncryptedVaultEntry,
) {
  const key = await deriveKey(
    passphrase,
    new Uint8Array(base64ToBuffer(entry.salt)),
  );
  const decrypted = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: new Uint8Array(base64ToBuffer(entry.iv)) },
    key,
    base64ToBuffer(entry.ciphertext),
  );
  return new TextDecoder().decode(decrypted);
}

export function loadVault(): EncryptedVaultEntry[] {
  if (typeof window === 'undefined') return [];
  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as EncryptedVaultEntry[];
  } catch {
    return [];
  }
}

export function saveVault(entries: EncryptedVaultEntry[]) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export async function addVaultEntry(params: {
  passphrase: string;
  providerId: string;
  label: string;
  secret: string;
}) {
  const { ciphertext, iv, salt } = await encryptSecret(
    params.passphrase,
    params.secret,
  );
  const last4 = params.secret.slice(-4);
  const entry: EncryptedVaultEntry = {
    id: crypto.randomUUID(),
    label: params.label,
    providerId: params.providerId,
    last4,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ciphertext,
    iv,
    salt,
  };
  const entries = loadVault();
  saveVault([...entries, entry]);
  return entry;
}

export function deleteVaultEntry(id: string) {
  const entries = loadVault().filter(entry => entry.id !== id);
  saveVault(entries);
}

export async function updateVaultEntry(params: {
  id: string;
  passphrase: string;
  secret: string;
}) {
  const entries = loadVault();
  const index = entries.findIndex(entry => entry.id === params.id);
  if (index === -1) return null;
  const { ciphertext, iv, salt } = await encryptSecret(
    params.passphrase,
    params.secret,
  );
  entries[index] = {
    ...entries[index],
    ciphertext,
    iv,
    salt,
    last4: params.secret.slice(-4),
    updatedAt: new Date().toISOString(),
  };
  saveVault(entries);
  return entries[index];
}

/**
 * One-time adoption of data written by builds that still carried the old brand
 * ("natively...") in stored file, field and value names.
 *
 * The 3.4.0 rename changed every identifier at once: the database file, the
 * donation store file, the keys of settings.json and the encrypted credentials
 * object, the provider/model ids stored inside them, the safeStorage key canary
 * and the renderer's localStorage keys. An install that upgrades must keep all
 * of it, so each reader adopts the old name when the new one is absent. Nothing
 * is ever overwritten: a value already stored under the new name wins, and the
 * old entry is left where it was (a downgrade still finds it).
 *
 * Pure helpers over injected fs / plain objects so both platforms are testable
 * from either host (no `process.platform` branch lives here).
 */
import fs from 'node:fs';
import path from 'node:path';

/** Old profile file name → the name 3.4.0 reads. */
export const LEGACY_PROFILE_FILES: ReadonlyArray<readonly [string, string]> = [
  ['natively.db', 'mococue.db'],
  ['natively.db-wal', 'mococue.db-wal'],
  ['natively.db-shm', 'mococue.db-shm'],
  ['natively-preferences-secure.json', 'mococue-preferences-secure.json'],
];

/** Prefix the renamed keys/values carried before 3.4.0. */
export const LEGACY_BRAND_PREFIX = 'natively';
/** Prefixes 3.4.0 writes. All seven characters, so the remainder is unchanged. */
export const BRAND_PREFIXES = ['mocoCue', 'mococue', 'MOCOCUE'] as const;
/** 3.4.0's safeStorage key canary (CredentialsManager). */
export const KEY_CANARY_PLAINTEXT = 'mococue.safe-storage.key-canary.v1';
/** What builds before 3.4.0 wrote there — a provably identical key decrypts it. */
export const LEGACY_KEY_CANARY_PLAINTEXT = 'natively.safe-storage.key-canary.v1';

export interface ProfileFileFs {
  existsSync(p: string): boolean;
  renameSync(oldPath: string, newPath: string): void;
}

/**
 * Renames the old-brand profile files in `dir` to the names this build opens.
 * A file is moved only when the old name exists and the new name does not, so
 * running it on every launch is a no-op after the first. Returns the pairs it
 * moved (`old → new`) for the caller to log.
 */
export function migrateLegacyProfileFiles(
  dir: string,
  fileFs: ProfileFileFs = fs,
  join: (a: string, b: string) => string = path.join,
): string[] {
  const moved: string[] = [];
  for (const [oldName, newName] of LEGACY_PROFILE_FILES) {
    const from = join(dir, oldName);
    const to = join(dir, newName);
    try {
      if (!fileFs.existsSync(from) || fileFs.existsSync(to)) continue;
      fileFs.renameSync(from, to);
      moved.push(`${oldName} → ${newName}`);
    } catch {
      // A locked or missing file must never stop the app from starting; the
      // new name is simply created fresh by whoever owns it.
    }
  }
  return moved;
}

/**
 * The 3.4.0 name of a key stored under the old brand, or null when the key is
 * not one of them. `'nativelyApiKey'` → `'mocoCueApiKey'`, `'natively_api'` →
 * `'mococue_api'`, `'natively.safe-storage.key-canary.v1'` →
 * `'mococue.safe-storage.key-canary.v1'`. A capitalised remainder is the
 * camelCase spelling the rename used; anything else is lower-case.
 */
export function newBrandKey(legacyKey: string): string | null {
  if (legacyKey.length <= LEGACY_BRAND_PREFIX.length || !legacyKey.startsWith(LEGACY_BRAND_PREFIX)) return null;
  const rest = legacyKey.slice(LEGACY_BRAND_PREFIX.length);
  return (/^[A-Z]/.test(rest) ? 'mocoCue' : 'mococue') + rest;
}

/**
 * The new spelling of a short stored value: `'natively'` (the provider/model
 * id), `'natively_api'`, `'natively_api_new'` … Long strings are left alone
 * because they can only be keys the server issued (`natively_sk_…`,
 * `natively_trial_…`), and rewriting those would invalidate them.
 */
export function newBrandValue(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  if (value === LEGACY_BRAND_PREFIX) return 'mococue';
  if (/^natively_[a-z0-9_]+$/.test(value) && value.length <= 24) {
    return 'mococue' + value.slice(LEGACY_BRAND_PREFIX.length);
  }
  return null;
}

/**
 * Adopts old-brand keys and values on a loaded settings/credentials object.
 * Returns true when anything was copied, so the caller can persist it once.
 * Only top-level keys, top-level string values and top-level string arrays
 * are considered — that is every place these stores put a brand name.
 */
export function adoptLegacyBrandKeys(obj: Record<string, unknown>): boolean {
  let changed = false;
  for (const key of Object.keys(obj)) {
    const adopted = newBrandKey(key);
    if (adopted && obj[adopted] === undefined) {
      obj[adopted] = obj[key];
      changed = true;
    }
  }
  for (const key of Object.keys(obj)) {
    const value = obj[key];
    if (typeof value === 'string') {
      const mapped = newBrandValue(value);
      if (mapped && mapped !== value) { obj[key] = mapped; changed = true; }
    } else if (Array.isArray(value)) {
      const mappedArr = value.map((v) => newBrandValue(v) ?? v);
      if (mappedArr.some((v, i) => v !== value[i])) {
        obj[key] = mappedArr;
        changed = true;
      }
    }
  }
  return changed;
}

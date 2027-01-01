// Legacy brand adoption (utils/legacyBrandMigration): data written by builds
// before the 3.4.0 rename — profile file names, settings/credentials keys and
// stored provider ids, all prefixed "natively" — is adopted when the new name
// is absent, and never overwritten. Pure helpers over a fake fs / plain
// objects, so both platforms run on either host. Imports COMPILED output from
// dist-electron (npm run build:electron first), like the other utils suites.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const dist = (p) => path.join(here, '../../../dist-electron/electron/utils', p);
const {
  LEGACY_PROFILE_FILES,
  KEY_CANARY_PLAINTEXT,
  LEGACY_KEY_CANARY_PLAINTEXT,
  newBrandKey,
  newBrandValue,
  adoptLegacyBrandKeys,
  migrateLegacyProfileFiles,
} = require(dist('legacyBrandMigration.js'));

// --- profile files ---------------------------------------------------------

function fakeFs(initial) {
  const files = new Set(initial);
  return {
    files,
    existsSync: (p) => files.has(p),
    renameSync: (from, to) => {
      if (!files.has(from)) throw new Error('ENOENT ' + from);
      files.delete(from);
      files.add(to);
    },
  };
}

test('every legacy profile file has a new-brand name', () => {
  const names = LEGACY_PROFILE_FILES.map(([o, n]) => [o, n]);
  assert.deepEqual(names, [
    ['natively.db', 'mococue.db'],
    ['natively.db-wal', 'mococue.db-wal'],
    ['natively.db-shm', 'mococue.db-shm'],
    ['natively-preferences-secure.json', 'mococue-preferences-secure.json'],
  ]);
});

test('an upgrade renames the database, its sidecars and the donation store', () => {
  const fs = fakeFs([
    '/u/natively.db', '/u/natively.db-wal', '/u/natively.db-shm',
    '/u/natively-preferences-secure.json', '/u/settings.json',
  ]);
  const moved = migrateLegacyProfileFiles('/u', fs, (a, b) => `${a}/${b}`);
  assert.equal(moved.length, 4);
  assert.deepEqual([...fs.files].sort(), [
    '/u/mococue-preferences-secure.json', '/u/mococue.db', '/u/mococue.db-shm', '/u/mococue.db-wal', '/u/settings.json',
  ]);
});

test('a new-name file that already exists wins; the old file is left alone', () => {
  const fs = fakeFs(['/u/natively.db', '/u/mococue.db']);
  assert.deepEqual(migrateLegacyProfileFiles('/u', fs, (a, b) => `${a}/${b}`), []);
  assert.deepEqual([...fs.files].sort(), ['/u/mococue.db', '/u/natively.db']);
});

test('a fresh install is a no-op, and a failed rename never throws', () => {
  const fs = fakeFs(['/u/mococue.db']);
  assert.deepEqual(migrateLegacyProfileFiles('/u', fs, (a, b) => `${a}/${b}`), []);
  const throwing = { files: ['/u/natively.db'], existsSync: () => true, renameSync: () => { throw new Error('EBUSY'); } };
  assert.deepEqual(migrateLegacyProfileFiles('/u', throwing, (a, b) => `${a}/${b}`), []);
});

test('the newBrandValue guard never rewrites a server-issued key or trial token', () => {
  assert.equal(newBrandValue('natively_sk_abcdefghijklmnopqrstuvwxyz'), null);
  assert.equal(newBrandValue('natively_trial_abcdefghijklmnop'), null);
});

test('the safeStorage canary: the new name plus the one older builds wrote', () => {
  assert.equal(KEY_CANARY_PLAINTEXT, 'mococue.safe-storage.key-canary.v1');
  assert.equal(LEGACY_KEY_CANARY_PLAINTEXT, 'natively.safe-storage.key-canary.v1');
  assert.equal(newBrandKey(LEGACY_KEY_CANARY_PLAINTEXT), KEY_CANARY_PLAINTEXT);
});

// --- settings / credentials keys and values ----------------------------------

test('new-brand keys adopt the old-brand twin only when the new key is unset', () => {
  const obj = {
    nativelyApiKey: 'k-old',
    nativelyModel: 'natively',
    natively_api: 'natively_api',
    sttProvider: 'natively',
    disabledProviders: ['natively', 'gemini'],
  };
  assert.equal(adoptLegacyBrandKeys(obj), true);
  assert.equal(obj.mocoCueApiKey, 'k-old');
  assert.equal(obj.mocoCueModel, 'mococue');
  assert.equal(obj.mococue_api, 'mococue_api');
  assert.equal(obj.sttProvider, 'mococue');
  assert.deepEqual(obj.disabledProviders, ['mococue', 'gemini']);
  assert.equal(obj.nativelyApiKey, 'k-old', 'the old entry stays for a downgrade');
});

test('a value already stored under the new name is not replaced', () => {
  const obj = { nativelyModel: 'natively', mocoCueModel: 'gemini' };
  assert.equal(adoptLegacyBrandKeys(obj), true);
  assert.equal(obj.mocoCueModel, 'gemini');
});

test('long server-issued strings pass through untouched', () => {
  const key = 'natively_sk_abcdefghijklmnopqrstuvwxyz';
  const obj = { nativelyApiKey: key };
  assert.equal(adoptLegacyBrandKeys(obj), true);
  assert.equal(obj.mocoCueApiKey, key);
});

test('nothing to adopt → false, so nothing is written back', () => {
  assert.equal(adoptLegacyBrandKeys({ mocoCueApiKey: 'x', sttProvider: 'groq', theme: 'dark' }), false);
  assert.equal(adoptLegacyBrandKeys({}), false);
});

test('key mapping is exact and never touches unrelated names', () => {
  assert.equal(newBrandKey('nativelyApiKey'), 'mocoCueApiKey');
  assert.equal(newBrandKey('natively_api'), 'mococue_api');
  assert.equal(newBrandKey('natively_API_KEY'), 'mococue_API_KEY');
  assert.equal(newBrandKey('natively'), null);
  assert.equal(newBrandKey('supports_nativelyMode'), null);
});

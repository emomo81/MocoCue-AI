// MocoCue account sign-in and sync (electron/services/mococue/account.ts).
//
// No platform branches: HTTPS, files under userData, and Electron's safeStorage
// (Keychain on macOS, DPAPI on Windows), which is stood in for here. Firebase is
// stood in for too, unless MOCOCUE_AUTH_EMULATOR points at a running emulator.
//
// Run: npm run build:electron && node --test electron/services/__tests__/MocoAccountSync2026_12_27.test.mjs
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const load = (p) => import(pathToFileURL(path.join(root, 'dist-electron/electron/services/mococue', p)).href);
const { MocoAccount, registerAccountIpc } = await load('account.js');
const { FirebaseClient } = await load('firebaseClient.js');
const { firebaseConfig } = await load('firebaseConfig.js');
const { AssistantStore } = await load('assistantStore.js');
const { merge, decode, encode } = await load('syncMerge.js');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'moco account é-'));
let n = 0;
const json = (status, body) => new Response(JSON.stringify(body), { status });
const config = { apiKey: 'k', projectId: 'p', authBase: 'https://auth/v1', tokenBase: 'https://token/v1', firestoreBase: 'https://db/v1' };

/** Just enough of Firebase: accounts, expiring tokens, one versioned document each. */
function cloud() {
  const c = { users: new Map(), docs: new Map(), offline: false, valid: new Set(), rev: 0, calls: [], beforeWrite: null, refreshError: null };
  const token = (uid) => { const t = `id:${uid}:${++c.rev}`; c.valid.add(t); return t; };
  c.fetch = async (url, init = {}) => {
    if (c.offline) throw new TypeError('fetch failed');
    const u = new URL(url);
    c.calls.push(`${init.method ?? 'GET'} ${u.host}`);
    if (u.host === 'token') {
      if (c.refreshError) return json(400, { error: { message: c.refreshError } });
      const uid = new URLSearchParams(init.body).get('refresh_token').split(':')[1];
      return json(200, { id_token: token(uid), refresh_token: `r:${uid}`, expires_in: '3600' });
    }
    if (u.host === 'auth') {
      const b = JSON.parse(init.body);
      const action = u.pathname.split(':')[1];
      const err = (message) => json(400, { error: { message } });
      if (action === 'signUp') {
        if (c.users.has(b.email)) return err('EMAIL_EXISTS');
        if (b.password.length < 6) return err('WEAK_PASSWORD : Password should be at least 6 characters');
        c.users.set(b.email, { uid: `u${c.users.size + 1}`, password: b.password });
      }
      if (action === 'sendOobCode') return c.users.has(b.email) ? json(200, {}) : err('EMAIL_NOT_FOUND');
      if (action === 'delete') {
        const uid = b.idToken.split(':')[1];
        for (const [e, v] of c.users) if (v.uid === uid) c.users.delete(e);
        return json(200, {});
      }
      const user = c.users.get(b.email);
      if (!user || user.password !== b.password) return err('INVALID_LOGIN_CREDENTIALS');
      return json(200, { localId: user.uid, email: b.email, idToken: token(user.uid), refreshToken: `r:${user.uid}`, expiresIn: '3600' });
    }
    const auth = init.headers.Authorization.slice(7);
    if (!c.valid.has(auth)) return json(401, { error: { status: 'UNAUTHENTICATED' } });
    const uid = decodeURIComponent(u.pathname.split('/users/')[1].split('/')[0]);
    if (auth.split(':')[1] !== uid) return json(403, { error: { status: 'PERMISSION_DENIED' } });
    if (init.method === 'DELETE') { c.docs.delete(uid); return json(200, {}); }
    if (init.method === 'PATCH') {
      const hook = c.beforeWrite; c.beforeWrite = null; hook?.(uid);
      const doc = c.docs.get(uid), q = u.searchParams;
      if (q.get('currentDocument.exists') === 'false' && doc) return json(409, { error: { status: 'ALREADY_EXISTS' } });
      if (q.has('currentDocument.updateTime') && q.get('currentDocument.updateTime') !== doc?.updateTime) return json(400, { error: { status: 'FAILED_PRECONDITION' } });
      c.docs.set(uid, { ...JSON.parse(init.body), updateTime: `t${++c.rev}` });
      return json(200, c.docs.get(uid));
    }
    return c.docs.has(uid) ? json(200, c.docs.get(uid)) : json(404, { error: { status: 'NOT_FOUND' } });
  };
  c.data = (uid = 'u1') => JSON.parse(c.docs.get(uid).fields.data.stringValue);
  c.put = (uid, state) => c.docs.set(uid, { fields: { data: { stringValue: JSON.stringify(state) } }, updateTime: `t${++c.rev}` });
  return c;
}

const vault = { isEncryptionAvailable: () => true, encryptString: (s) => Buffer.from(s).map((b) => b ^ 90), decryptString: (b) => Buffer.from(b).map((x) => x ^ 90).toString() };
function pc(c, { dir = path.join(tmp, `pc ${++n}`), safeStorage = vault, now, client } = {}) {
  fs.mkdirSync(dir, { recursive: true });
  const store = new AssistantStore(path.join(dir, 'assistant.json'));
  const account = new MocoAccount({ dir, store, safeStorage, now, client: client === undefined ? new FirebaseClient(config, c.fetch, now) : client });
  return { dir, store, account, names: () => store.get().customModes.map((m) => m.name).sort() };
}
const add = (p, name, instructions = 'Be brief.') => p.store.saveMode({ name, instructions }).state.customModes.at(-1).id;
const PW = 'test-pass-1';

describe('sign-in', () => {
  test('says plainly what went wrong, and keeps nothing on failure', async () => {
    const a = pc(cloud()).account;
    assert.equal((await a.signIn('nope', PW)).error, 'invalid_email');
    assert.equal((await a.signIn('a@example.test', PW)).error, 'wrong_login');
    assert.equal((await a.signUp('a@example.test', '123')).error, 'weak_password');
    assert.equal(a.view().email, null);
    assert.equal((await a.signUp(' a@example.test ', PW)).account.email, 'a@example.test');
    assert.equal((await a.signUp('a@example.test', PW)).error, 'email_exists');
  });
  test('password reset never reveals whether an account exists', async () => {
    assert.equal((await pc(cloud()).account.resetPassword('ghost@example.test')).success, true);
  });
  test('stays signed in after a restart; nothing readable on disk; sign-out removes it', async () => {
    const c = cloud(), p = pc(c);
    await p.account.signUp('a@example.test', PW);
    const raw = fs.readFileSync(path.join(p.dir, 'account.enc'), 'latin1');
    assert.ok(!raw.includes('example') && !raw.includes('r:u1'));
    const again = pc(c, { dir: p.dir });
    assert.equal(again.account.view().email, 'a@example.test');
    assert.equal((await again.account.syncNow()).success, true);
    again.account.signOut();
    assert.equal(pc(c, { dir: p.dir }).account.view().email, null);
  });
  test('without OS encryption the sign-in is never written to disk', async () => {
    const p = pc(cloud(), { safeStorage: { ...vault, isEncryptionAvailable: () => false } });
    assert.equal((await p.account.signUp('a@example.test', PW)).success, true);
    assert.ok(!fs.existsSync(path.join(p.dir, 'account.enc')));
  });
  test('a revoked session signs out and keeps the modes', async () => {
    const c = cloud(); let t = 1e12;
    const p = pc(c, { now: () => t });
    await p.account.signUp('a@example.test', PW);
    add(p, 'Mine');
    t += 2 * 3600_000; c.refreshError = 'TOKEN_EXPIRED';
    assert.equal((await p.account.syncNow()).error, 'signed_out');
    assert.equal(p.account.view().email, null);
    assert.deepEqual(p.names(), ['Mine']);
  });
});

describe('sync', () => {
  async function pair() {
    const c = cloud(), a = pc(c), b = pc(c);
    await a.account.signUp('a@example.test', PW);
    await b.account.signIn('a@example.test', PW);
    return { c, a, b, both: async () => { for (const p of [a, b, a]) assert.equal((await p.account.syncNow()).error, undefined); } };
  }
  test('modes and the chosen mode reach the other computer; private text and Auto Answer do not', async () => {
    const { c, a, b, both } = await pair();
    a.store.setProfile({ resume: 'SECRET-RESUME', job: 'SECRET-JOB', enabled: false });
    a.store.setAutoAnswer(true);
    a.store.setActiveMode(add(a, 'Bakery'));
    await both();
    assert.deepEqual(b.names(), ['Bakery']);
    assert.equal(b.store.activeMode().name, 'Bakery');
    assert.equal(b.store.get().profile.enabled, false);
    assert.equal(b.store.get().autoAnswer, false);
    assert.ok(!JSON.stringify([...c.docs]).includes('SECRET'));
  });
  test('edits on both sides combine; a deletion travels; an edit beats a deletion', async () => {
    const { a, b, both } = await pair();
    const one = add(a, 'One'), two = add(a, 'Two');
    await both();
    a.store.saveMode({ id: one, name: 'One A', instructions: 'x' });
    b.store.saveMode({ id: two, name: 'Two B', instructions: 'x' });
    add(b, 'Three');
    await both();
    assert.deepEqual(a.names(), ['One A', 'Three', 'Two B']);
    assert.deepEqual(b.names(), a.names());
    a.store.deleteMode(one); a.store.deleteMode(two);
    b.store.saveMode({ id: two, name: 'Two kept', instructions: 'x' });
    await both();
    assert.deepEqual(a.names(), ['Three', 'Two kept']);
    assert.deepEqual(b.names(), a.names());
  });
  test('another computer saving at the same moment loses nothing', async () => {
    const { c, a } = await pair();
    add(a, 'Mine');
    c.beforeWrite = (uid) => c.put(uid, { version: 1, customModes: [{ id: 'custom-x', name: 'Theirs', instructions: 'y' }], activeModeId: null, useProfile: true });
    assert.equal((await a.account.syncNow()).error, undefined);
    assert.deepEqual(a.names(), ['Mine', 'Theirs']);
    assert.equal(c.data().customModes.length, 2);
  });
  test('offline: edits are kept and go up later', async () => {
    const { c, a, b, both } = await pair();
    c.offline = true;
    add(a, 'Written offline');
    assert.equal((await a.account.syncNow()).error, 'offline');
    assert.equal(a.account.view().email, 'a@example.test');
    c.offline = false;
    await both();
    assert.deepEqual(b.names(), ['Written offline']);
  });
  test('a lost or damaged local file never deletes the account copy', async () => {
    for (const harm of [(f) => fs.rmSync(f), (f) => fs.writeFileSync(f, '{"cust')]) {
      const { c, a, both } = await pair();
      add(a, 'Precious');
      await both();
      harm(path.join(a.dir, 'assistant.json'));
      const again = pc(c, { dir: a.dir });
      assert.equal((await again.account.syncNow()).error, undefined);
      assert.deepEqual(again.names(), ['Precious']);
      assert.equal(c.data().customModes.length, 1);
    }
  });
  test('a locked local file stops the sync instead of deleting', async () => {
    const { c, a, both } = await pair();
    add(a, 'Precious');
    await both();
    const file = path.join(a.dir, 'assistant.json');
    fs.rmSync(file); fs.mkdirSync(file); // reading a folder fails with EISDIR, as a lock fails with EBUSY
    const again = pc(c, { dir: a.dir });
    assert.equal((await again.account.syncNow()).error, 'settings_unreadable');
    assert.equal(c.data().customModes.length, 1);
  });
  test('a second person on the same computer does not receive the first one\'s modes', async () => {
    const c = cloud(), p = pc(c);
    await p.account.signUp('a@example.test', PW);
    add(p, 'Private to A');
    await p.account.syncNow();
    p.account.signOut();
    assert.deepEqual(p.names(), ['Private to A']);
    add(p, 'Added signed out');
    await p.account.signUp('b@example.test', PW);
    assert.deepEqual(c.data('u2').customModes.map((m) => m.name), ['Added signed out']);
    assert.equal(c.data('u1').customModes.length, 1);
  });
  test('too many modes, a newer app and unreadable data all stop without changing anything', async () => {
    const { c, a } = await pair();
    const many = (k) => Array.from({ length: 15 }, (_, i) => ({ id: `custom-${k}${i}`, name: `${k}${i}`, instructions: 'x' }));
    for (const m of many('a')) add(a, m.name);
    c.put('u1', { version: 1, customModes: many('b'), activeModeId: null, useProfile: true });
    assert.equal((await a.account.syncNow()).error, 'too_many_modes');
    c.put('u1', { version: 9 });
    assert.equal((await a.account.syncNow()).error, 'newer_version');
    c.docs.get('u1').fields.data.stringValue = '{';
    assert.equal((await a.account.syncNow()).error, 'bad_data');
    assert.equal(a.names().length, 15);
    assert.equal(c.docs.get('u1').fields.data.stringValue, '{');
  });
  test('nothing changed: one read, no write', async () => {
    const { c, a, both } = await pair();
    await both();
    c.calls.length = 0;
    await a.account.syncNow();
    assert.deepEqual(c.calls, ['GET db']);
  });
  test('signing out during a sync leaves this computer signed out', async () => {
    const { c, a } = await pair();
    add(a, 'M');
    c.beforeWrite = () => a.account.signOut();
    await a.account.syncNow();
    assert.equal(a.account.view().email, null);
    assert.ok(!fs.existsSync(path.join(a.dir, 'account.enc')));
  });
  test('delete account needs the password, and removes the cloud copy only', async () => {
    const { c, a } = await pair();
    add(a, 'Kept');
    await a.account.syncNow();
    assert.equal((await a.account.deleteAccount('wrong')).error, 'wrong_login');
    assert.equal(c.docs.size, 1);
    assert.equal((await a.account.deleteAccount(PW)).success, true);
    assert.equal(c.docs.size + c.users.size, 0);
    assert.deepEqual(a.names(), ['Kept']);
  });
});

describe('setup', () => {
  test('with no Firebase project everything is off', async () => {
    const p = pc(null, { client: null });
    assert.deepEqual(p.account.view(), { available: false, email: null, syncedAt: null, syncError: null });
    assert.equal((await p.account.signIn('a@example.test', PW)).error, 'unavailable');
  });
  test('a packaged app ignores the emulator setting', () => {
    const env = { MOCOCUE_AUTH_EMULATOR: '127.0.0.1:9099' };
    assert.match(firebaseConfig(false, env).authBase, /^http:\/\/127/);
    assert.ok(!/^http:/.test(firebaseConfig(true, env)?.authBase ?? ''));
  });
  test('merge with no history deletes nothing; the stored form round-trips', () => {
    const s = (...ids) => ({ customModes: ids.map((id) => ({ id, name: id, instructions: 'x' })), activeModeId: null, useProfile: true });
    assert.equal(merge(null, s('custom-a'), s('custom-b')).customModes.length, 2);
    assert.deepEqual(decode(encode(s('custom-a'))), s('custom-a'));
  });
  test('preload and main agree on the channels', () => {
    const h = [];
    registerAccountIpc((c) => h.push(c), () => null);
    const used = [...fs.readFileSync(path.join(root, 'electron/preload.ts'), 'utf8').matchAll(/'(mococue-account:[a-z-]+)'/g)].map((m) => m[1]);
    assert.deepEqual(used.sort(), h.sort());
  });
});

test('the real Auth emulator: sign up, sign in, refresh, reset, delete', { skip: !process.env.MOCOCUE_AUTH_EMULATOR }, async () => {
  const client = new FirebaseClient(firebaseConfig(false), fetch);
  const code = (p) => p.then(() => 'ok', (e) => e.code);
  const email = `t${Date.now()}@example.test`;
  assert.equal(await code(client.signUp(email, '123')), 'weak_password');
  const made = await client.signUp(email, PW);
  assert.equal(await code(client.signUp(email, PW)), 'email_exists');
  assert.equal(await code(client.signIn(email, 'wrong-pass')), 'wrong_login');
  assert.equal(await code(client.signIn('ghost@example.test', PW)), 'wrong_login');
  const s = await client.refresh(await client.signIn(email, PW));
  assert.equal(s.uid, made.uid);
  assert.ok(s.expiresAt > Date.now() + 3000_000);
  await client.sendPasswordReset(email);
  await client.sendPasswordReset('ghost@example.test');
  await client.deleteAccount(s);
  assert.equal(await code(client.signIn(email, PW)), 'wrong_login');
  assert.equal(await code(client.refresh({ ...s, refreshToken: 'junk' })), 'signed_out');
});

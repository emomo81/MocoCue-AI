// The MocoCue account: who is signed in, and keeping their modes in step.
//
//   <userData>/mococue/account.enc   session, encrypted by the OS (Keychain on
//                                    macOS, DPAPI on Windows); without that it
//                                    is kept in memory for this run only
//   <userData>/mococue/sync.json     what was last synced, and for which account
//
// The app works the same signed out, offline, or with no Firebase project set.

import * as fs from 'fs';
import * as path from 'path';
import { writeFileAtomicSync } from '../outputs/atomicFile';
import { FirebaseClient, FirebaseError, type Session } from './firebaseClient';
import { assistantStore, type AssistantStore } from './assistantStore';
import { firebaseConfig } from './firebaseConfig';
import { decode, encode, merge, toSynced, withoutSynced, type SyncedState } from './syncMerge';

const REFRESH_EARLY_MS = 5 * 60_000;
const AFTER_CHANGE_MS = 3_000;
const EVERY_MS = 30 * 60_000;
const TRIES = 4;

export interface AccountView {
  available: boolean;
  email: string | null;
  /** Epoch ms of the last sync that worked. */
  syncedAt: number | null;
  /** Why the last sync did not work. */
  syncError: string | null;
}
export type AccountReply = { success: boolean; error?: string; account: AccountView };

interface SafeStorageLike { isEncryptionAvailable(): boolean; encryptString(s: string): Buffer; decryptString(b: Buffer): string }
export interface AccountDeps {
  dir: string;
  store: AssistantStore;
  safeStorage: SafeStorageLike;
  /** null: no Firebase project in this build. */
  client: FirebaseClient | null;
  now?: () => number;
}
interface LastSync { uid: string; at: number | null; state: SyncedState | null }

export class MocoAccount {
  private session: Session | null = null;
  private last: LastSync | null = null;
  private syncError: string | null = null;
  private running: Promise<void> | null = null;
  private again = false;
  private applying = false;
  private timer: NodeJS.Timeout | null = null;
  private interval: NodeJS.Timeout | null = null;
  private readonly now: () => number;

  constructor(private readonly deps: AccountDeps) {
    this.now = deps.now ?? Date.now;
    if (!deps.client) return;
    this.session = this.readSession();
    this.last = this.readLast();
    deps.store.onChange(() => { if (!this.applying) this.syncSoon(); });
  }

  view(): AccountView {
    const mine = this.session && this.last?.uid === this.session.uid ? this.last : null;
    return { available: !!this.deps.client, email: this.session?.email ?? null, syncedAt: mine?.at ?? null, syncError: this.session ? this.syncError : null };
  }

  start(): void {
    if (!this.deps.client || this.interval) return;
    void this.sync();
    this.interval = setInterval(() => { void this.sync(); }, EVERY_MS);
    this.interval.unref?.();
  }
  stop(): void {
    if (this.timer) clearTimeout(this.timer);
    if (this.interval) clearInterval(this.interval);
    this.timer = this.interval = null;
  }

  signIn(email: unknown, password: unknown): Promise<AccountReply> { return this.enter('signIn', email, password); }
  signUp(email: unknown, password: unknown): Promise<AccountReply> { return this.enter('signUp', email, password); }

  /** Modes stay on this computer. */
  signOut(): AccountReply {
    this.forgetSession();
    return this.reply();
  }

  resetPassword(email: unknown): Promise<AccountReply> {
    return this.attempt(async (c) => { await c.sendPasswordReset(cleanEmail(email)); });
  }

  /** Asks for the password again, then removes the synced copy and the account. */
  deleteAccount(password: unknown): Promise<AccountReply> {
    return this.attempt(async (c) => {
      if (!this.session) throw new FirebaseError('signed_out');
      const fresh = await c.signIn(this.session.email, String(password ?? ''));
      // Signed out first, so a sync cannot put the data back.
      this.forgetSession();
      await this.running;
      try {
        await c.deleteData(fresh);
        await c.deleteAccount(fresh);
      } catch (e) {
        this.saveSession(fresh);
        throw e;
      }
      this.last = null;
      try { fs.rmSync(this.lastFile, { force: true }); } catch { /* holds only modes that are on this computer anyway */ }
    });
  }

  async syncNow(): Promise<AccountReply> {
    await this.sync();
    return this.reply(this.syncError ?? undefined);
  }

  /** One sync at a time; asking during one runs one more after it. */
  private sync(): Promise<void> {
    if (!this.deps.client || !this.session) return Promise.resolve();
    if (this.running) { this.again = true; return this.running; }
    this.running = (async () => {
      do {
        this.again = false;
        const session = this.session;
        if (!session) return;
        try {
          await this.syncOnce(session.uid);
          this.syncError = null;
        } catch (e) {
          if (this.session?.uid !== session.uid) return;
          const code = codeOf(e);
          if (code === 'signed_out' || code === 'account_disabled') this.forgetSession();
          this.syncError = code;
          if (code !== 'offline') console.warn('[Account] sync failed:', code);
        }
      } while (this.again);
    })().finally(() => { this.running = null; });
    return this.running;
  }

  private async syncOnce(uid: string): Promise<void> {
    const { client, store } = this.deps;
    this.adoptAccount(uid);
    for (let i = 0; i < TRIES; i++) {
      const doc = await this.authed(uid, (s) => client!.read(s));
      const remote = doc ? decode(doc.data) : null;
      if (remote === 'newer') throw new FirebaseError('newer_version');
      if (doc && !remote) throw new FirebaseError('bad_data');

      // Read after the wait: the user may have edited a mode meanwhile.
      const local = this.localState();
      const base = this.last?.uid === uid ? this.last.state : null;
      const next = remote ? merge(base, local, remote as SyncedState) : local;
      if (!next) throw new FirebaseError('too_many_modes');
      this.apply(next);
      const settled = toSynced(store.get());
      if (!remote || encode(settled) !== encode(remote as SyncedState)) {
        try {
          await this.authed(uid, (s) => client!.write(s, encode(settled), doc?.updateTime ?? null));
        } catch (e) {
          // Another computer saved first: read theirs and combine again.
          if (codeOf(e) === 'conflict') continue;
          throw e;
        }
      }
      this.saveLast({ uid, at: this.now(), state: settled });
      return;
    }
    throw new FirebaseError('busy');
  }

  /** Before the first sync for this account, or after the local file was lost. */
  private adoptAccount(uid: string): void {
    const { store } = this.deps;
    const local = this.localState();
    if (this.last && this.last.uid !== uid) {
      // The last person's modes are in their account, not this one's to copy.
      if (this.last.state) this.apply(withoutSynced(local, this.last.state));
      this.saveLast({ uid, at: null, state: null });
    } else if (store.startedEmpty && this.last?.state) {
      // An empty list here is a lost file, not modes the user deleted.
      this.saveLast({ ...this.last, state: null });
    }
    store.startedEmpty = false;
  }

  private localState(): SyncedState {
    const s = this.deps.store.get();
    // Reads as empty while the file is locked; syncing that would delete modes.
    if (!this.deps.store.readable) throw new FirebaseError('settings_unreadable');
    return toSynced(s);
  }

  private apply(next: SyncedState): void {
    if (encode(next) === encode(this.localState())) return;
    this.applying = true;
    try {
      const r = this.deps.store.applySynced(next);
      if (!r.success) throw new FirebaseError(r.error);
    } finally { this.applying = false; }
  }

  /** Runs a call with a valid token, renewing it when it is old or refused. */
  private async authed<T>(uid: string, call: (s: Session) => Promise<T>): Promise<T> {
    const current = () => {
      if (this.session?.uid !== uid) throw new FirebaseError('signed_out_now');
      return this.session;
    };
    const renew = async () => {
      const next = await this.deps.client!.refresh(current());
      current();
      this.saveSession(next);
    };
    if (current().expiresAt - this.now() < REFRESH_EARLY_MS) await renew();
    let result: T;
    try { result = await call(current()); } catch (e) {
      if (codeOf(e) !== 'token_rejected') throw e;
      await renew();
      result = await call(current());
    }
    current();
    return result;
  }

  private enter(how: 'signIn' | 'signUp', email: unknown, password: unknown): Promise<AccountReply> {
    return this.attempt(async (c) => {
      const session = await c[how](cleanEmail(email), String(password ?? ''));
      this.syncError = null;
      this.saveSession(session);
      await this.sync();
    });
  }

  private async attempt(work: (c: FirebaseClient) => Promise<void>): Promise<AccountReply> {
    if (!this.deps.client) return this.reply('unavailable');
    try { await work(this.deps.client); return this.reply(); } catch (e) {
      return this.reply(codeOf(e));
    }
  }
  private reply(error?: string): AccountReply { return { success: !error, ...(error ? { error } : {}), account: this.view() }; }

  private syncSoon(): void {
    if (!this.session) return;
    if (this.timer) clearTimeout(this.timer);
    this.timer = setTimeout(() => { this.timer = null; void this.sync(); }, AFTER_CHANGE_MS);
    this.timer.unref?.();
  }

  private get sessionFile() { return path.join(this.deps.dir, 'account.enc'); }
  private get lastFile() { return path.join(this.deps.dir, 'sync.json'); }

  private forgetSession(): void {
    this.session = null;
    this.syncError = null;
    if (this.timer) { clearTimeout(this.timer); this.timer = null; }
    try { fs.rmSync(this.sessionFile, { force: true, maxRetries: 3 }); } catch {
      // Held open (Windows): empty it instead, which reads as signed out.
      try { fs.writeFileSync(this.sessionFile, ''); } catch { console.warn('[Account] saved sign-in could not be removed'); }
    }
  }
  private saveSession(s: Session): void {
    this.session = s;
    try {
      if (!this.deps.safeStorage.isEncryptionAvailable()) return;
      const { uid, email, refreshToken } = s;
      writeFileAtomicSync(this.sessionFile, this.deps.safeStorage.encryptString(JSON.stringify({ uid, email, refreshToken })));
    } catch { console.warn('[Account] sign-in could not be saved; it lasts until MocoCue closes'); }
  }
  private readSession(): Session | null {
    try {
      const file = fs.readFileSync(this.sessionFile);
      if (!file.length || !this.deps.safeStorage.isEncryptionAvailable()) return null;
      const r = JSON.parse(this.deps.safeStorage.decryptString(file));
      if (!r?.uid || !r.email || !r.refreshToken) return null;
      return { uid: String(r.uid), email: String(r.email), refreshToken: String(r.refreshToken), idToken: '', expiresAt: 0 };
    } catch { return null; }
  }
  private saveLast(next: LastSync): void {
    this.last = next;
    try { writeFileAtomicSync(this.lastFile, JSON.stringify(next)); } catch {
      // An old record could later look like deletions; none only means "combine".
      try { fs.rmSync(this.lastFile, { force: true }); } catch { /* same lock */ }
    }
  }
  private readLast(): LastSync | null {
    try {
      const r = JSON.parse(fs.readFileSync(this.lastFile, 'utf8'));
      if (typeof r?.uid !== 'string') return null;
      const state = r.state ? decode(JSON.stringify(r.state)) : null;
      return { uid: r.uid, at: Number(r.at) || null, state: state === 'newer' ? null : state };
    } catch { return null; }
  }
}

// By name, not instanceof: the build can bundle the class more than once.
const codeOf = (e: unknown): string => ((e as Error)?.name === 'FirebaseError' ? (e as FirebaseError).code : 'failed');

function cleanEmail(v: unknown): string {
  const email = String(v ?? '').trim();
  if (!/^[^\s@]+@[^\s@]+$/.test(email)) throw new FirebaseError('invalid_email');
  return email;
}

let shared: MocoAccount | null = null;
export function mocoAccount(): MocoAccount {
  if (!shared) {
    const { app, net, safeStorage } = require('electron') as typeof import('electron');
    const config = firebaseConfig(app.isPackaged);
    shared = new MocoAccount({
      dir: path.join(app.getPath('userData'), 'mococue'),
      store: assistantStore(),
      safeStorage,
      // Electron's fetch follows the system proxy on both systems.
      client: config ? new FirebaseClient(config, (url, init) => net.fetch(url, init)) : null,
    });
  }
  return shared;
}

type Handle = (channel: string, listener: (event: any, ...args: any[]) => any) => void;
export function registerAccountIpc(handle: Handle, account: () => MocoAccount = mocoAccount): void {
  handle('mococue-account:get', () => account().view());
  handle('mococue-account:sign-in', (_e, email: unknown, password: unknown) => account().signIn(email, password));
  handle('mococue-account:sign-up', (_e, email: unknown, password: unknown) => account().signUp(email, password));
  handle('mococue-account:sign-out', () => account().signOut());
  handle('mococue-account:reset-password', (_e, email: unknown) => account().resetPassword(email));
  handle('mococue-account:delete', (_e, password: unknown) => account().deleteAccount(password));
  handle('mococue-account:sync', () => account().syncNow());
}

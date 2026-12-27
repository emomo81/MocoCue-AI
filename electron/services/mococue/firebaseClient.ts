// Firebase over plain HTTPS: email sign-in (Identity Toolkit) and one Firestore
// document per user. No SDK, so nothing native to package on macOS or Windows.
//
// Errors carry a short code only. Emails, passwords and tokens are never logged.

import type { FirebaseConfig } from './firebaseConfig';

export type Fetch = (url: string, init?: any) => Promise<Response>;

export interface Session { uid: string; email: string; idToken: string; refreshToken: string; expiresAt: number }
export interface RemoteDoc { data: string; updateTime: string }

export class FirebaseError extends Error {
  constructor(readonly code: string) { super(code); this.name = 'FirebaseError'; }
}

const TIMEOUT_MS = 15_000;

/** Firebase's own codes to the ones Settings has words for. */
const AUTH_CODES: Record<string, string> = {
  EMAIL_EXISTS: 'email_exists',
  INVALID_EMAIL: 'invalid_email',
  MISSING_EMAIL: 'invalid_email',
  WEAK_PASSWORD: 'weak_password',
  MISSING_PASSWORD: 'wrong_login',
  // With or without Firebase's email enumeration protection.
  EMAIL_NOT_FOUND: 'wrong_login',
  INVALID_PASSWORD: 'wrong_login',
  INVALID_LOGIN_CREDENTIALS: 'wrong_login',
  USER_DISABLED: 'account_disabled',
  TOO_MANY_ATTEMPTS_TRY_LATER: 'too_many_attempts',
  OPERATION_NOT_ALLOWED: 'sign_in_off',
  PASSWORD_LOGIN_DISABLED: 'sign_in_off',
  CONFIGURATION_NOT_FOUND: 'sign_in_off',
  TOKEN_EXPIRED: 'signed_out',
  USER_NOT_FOUND: 'signed_out',
  INVALID_REFRESH_TOKEN: 'signed_out',
  INVALID_ID_TOKEN: 'signed_out',
};

export class FirebaseClient {
  constructor(private readonly config: FirebaseConfig, private readonly fetch: Fetch, private readonly now: () => number = Date.now) {}

  signUp(email: string, password: string): Promise<Session> { return this.passwordCall('signUp', email, password); }
  signIn(email: string, password: string): Promise<Session> { return this.passwordCall('signInWithPassword', email, password); }

  async refresh(s: Session): Promise<Session> {
    const r = await this.auth(`${this.config.tokenBase}/token`, 'application/x-www-form-urlencoded',
      new URLSearchParams({ grant_type: 'refresh_token', refresh_token: s.refreshToken }).toString());
    return this.session({ ...s, idToken: r.id_token, refreshToken: r.refresh_token }, r.expires_in);
  }

  /** Says nothing about whether the address has an account. */
  async sendPasswordReset(email: string): Promise<void> {
    try { await this.account('sendOobCode', { requestType: 'PASSWORD_RESET', email }); } catch (e) {
      if (!(e instanceof FirebaseError && e.code === 'wrong_login')) throw e;
    }
  }

  async deleteAccount(s: Session): Promise<void> { await this.account('delete', { idToken: s.idToken }); }

  async read(s: Session): Promise<RemoteDoc | null> {
    const res = await this.send(this.docUrl(s), { headers: this.bearer(s) });
    if (res.status === 404) return null;
    const body = await this.firestoreBody(res);
    const data = body?.fields?.data?.stringValue;
    if (typeof data !== 'string' || typeof body.updateTime !== 'string') throw new FirebaseError('bad_data');
    return { data, updateTime: body.updateTime };
  }

  /** `seen` is what was last read: null when there was nothing. Throws `conflict` if that is no longer so. */
  async write(s: Session, data: string, seen: string | null): Promise<void> {
    const q = new URLSearchParams(seen === null ? { 'currentDocument.exists': 'false' } : { 'currentDocument.updateTime': seen });
    await this.firestoreBody(await this.send(`${this.docUrl(s)}?${q}`, {
      method: 'PATCH',
      headers: { ...this.bearer(s), 'Content-Type': 'application/json' },
      body: JSON.stringify({ fields: { data: { stringValue: data } } }),
    }));
  }

  async deleteData(s: Session): Promise<void> {
    await this.firestoreBody(await this.send(this.docUrl(s), { method: 'DELETE', headers: this.bearer(s) }));
  }

  private docUrl(s: Session): string {
    return `${this.config.firestoreBase}/projects/${encodeURIComponent(this.config.projectId)}/databases/(default)/documents/users/${encodeURIComponent(s.uid)}/sync/assistant`;
  }
  private bearer(s: Session) { return { Authorization: `Bearer ${s.idToken}` }; }

  private async passwordCall(action: string, email: string, password: string): Promise<Session> {
    const r = await this.account(action, { email, password, returnSecureToken: true });
    return this.session({ uid: r.localId, email: r.email || email, idToken: r.idToken, refreshToken: r.refreshToken }, r.expiresIn);
  }
  private session(s: Omit<Session, 'expiresAt'>, seconds: unknown): Session {
    if (!s.uid || !s.idToken || !s.refreshToken) throw new FirebaseError('failed');
    return { uid: s.uid, email: s.email, idToken: s.idToken, refreshToken: s.refreshToken, expiresAt: this.now() + (Number(seconds) || 3600) * 1000 };
  }
  private account(action: string, body: object): Promise<any> {
    return this.auth(`${this.config.authBase}/accounts:${action}`, 'application/json', JSON.stringify(body));
  }
  private async auth(url: string, type: string, body: string): Promise<any> {
    const res = await this.send(`${url}?key=${encodeURIComponent(this.config.apiKey)}`, { method: 'POST', headers: { 'Content-Type': type }, body });
    const json: any = await res.json().catch(() => null);
    if (res.ok && json) return json;
    // "WEAK_PASSWORD : Password should be at least 6 characters"
    const code = String(json?.error?.message ?? '').split(/[\s:]/)[0];
    throw new FirebaseError(AUTH_CODES[code] ?? 'failed');
  }
  private async firestoreBody(res: Response): Promise<any> {
    const json: any = await res.json().catch(() => null);
    if (res.ok) return json;
    const status = json?.error?.status;
    if (status === 'FAILED_PRECONDITION' || status === 'ALREADY_EXISTS' || status === 'ABORTED' || status === 'NOT_FOUND') throw new FirebaseError('conflict');
    if (res.status === 401) throw new FirebaseError('token_rejected');
    if (res.status === 403) throw new FirebaseError('not_allowed');
    if (res.status === 429) throw new FirebaseError('quota');
    throw new FirebaseError('failed');
  }
  private async send(url: string, init: any): Promise<Response> {
    try { return await this.fetch(url, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) }); } catch { throw new FirebaseError('offline'); }
  }
}

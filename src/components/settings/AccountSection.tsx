// Settings > Assistant > Account: sign in to keep modes in step between
// computers. Shows nothing in a build with no Firebase project.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Cloud, Loader2, LogOut, RefreshCw, Trash2 } from 'lucide-react';
import { useT } from '../../i18n';
import type { AccountReply, AccountView } from '../../types/electron';
import { SETTINGS_BTN, SETTINGS_CARD, SETTINGS_FIELD_LABEL, SETTINGS_INPUT, SettingsRow, SettingsSectionHeading } from './SettingsRow';

const ERRORS: Record<string, string> = {
  wrong_login: 'That email and password do not match.',
  email_exists: 'There is already an account with that email. Sign in instead.',
  invalid_email: 'Enter a valid email address.',
  weak_password: 'Choose a longer password, with at least 6 characters.',
  too_many_attempts: 'Too many tries. Wait a few minutes, then try again.',
  account_disabled: 'This account has been turned off.',
  sign_in_off: 'Sign-in is not available right now.',
  signed_out: 'You have been signed out. Sign in again.',
  offline: 'No connection. Your changes are saved here and will sync later.',
  quota: 'Sync is busy today. Your changes are saved here and will sync later.',
  too_many_modes: 'You have too many modes across your computers. Delete some, then sync again.',
  newer_version: 'Your account was used with a newer MocoCue. Update this one to sync.',
};
const errorText = (code?: string | null) => ERRORS[code ?? ''] ?? 'Something went wrong. Try again.';

export const AccountSection: React.FC<{ onSynced: () => void }> = ({ onSynced }) => {
  const t = useT();
  const [account, setAccount] = useState<AccountView | null>(null);
  const [creating, setCreating] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [deleting, setDeleting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; bad: boolean } | null>(null);
  const alive = useRef(true);
  const api = window.electronAPI;

  const run = useCallback(async (call: Promise<AccountReply> | undefined, done?: string): Promise<boolean> => {
    if (!call) return false;
    setBusy(true);
    setMessage(null);
    try {
      const r = await call;
      if (!alive.current) return false;
      setAccount(r.account);
      if (r.account.email) setCreating(false);
      // A sync problem is shown on the signed-in row.
      if (!r.success && r.error !== r.account.syncError) setMessage({ text: errorText(r.error), bad: true });
      else if (r.success && done) setMessage({ text: done, bad: false });
      onSynced();
      return r.success;
    } catch {
      if (alive.current) setMessage({ text: errorText(), bad: true });
      return false;
    } finally {
      if (alive.current) { setBusy(false); setPassword(''); }
    }
  }, [onSynced]);

  useEffect(() => {
    alive.current = true;
    window.electronAPI?.accountGet?.().then((a) => {
      if (!alive.current) return;
      setAccount(a);
      if (a.email) void run(window.electronAPI?.accountSync?.());
    }).catch(() => { /* the rest of the screen works without an account */ });
    return () => { alive.current = false; };
  }, [run]);

  if (!account?.available) return null;

  const status = busy ? t('Syncing')
    : account.syncError ? t(errorText(account.syncError))
    : account.syncedAt ? `${t('Last synced')} ${new Date(account.syncedAt).toLocaleString()}`
    : t('Not synced yet');

  return (
    <section>
      <SettingsSectionHeading
        title={t('Account')}
        subtitle={t('Your modes and chosen mode follow you to other computers. Your résumé, job description and meetings are not uploaded to your account.')}
      />
      {account.email ? (
        <div className={SETTINGS_CARD}>
          <SettingsRow
            icon={busy ? <Loader2 size={18} className="animate-spin" /> : <Cloud size={18} />}
            title={account.email}
            description={status}
            control={(
              <div className="flex gap-2">
                <button type="button" className={SETTINGS_BTN} disabled={busy} onClick={() => { void run(api?.accountSync?.()); }}>
                  <RefreshCw size={13} /> {t('Sync now')}
                </button>
                <button type="button" className={SETTINGS_BTN} disabled={busy} onClick={() => { setDeleting(false); void run(api?.accountSignOut?.(), 'Signed out. Your modes are still on this computer.'); }}>
                  <LogOut size={13} /> {t('Sign out')}
                </button>
              </div>
            )}
          />
          <div className="px-4 pb-4">
            {deleting ? (
              <form
                className="space-y-3"
                onSubmit={(e) => {
                  e.preventDefault();
                  void run(api?.accountDelete?.(password), 'Account deleted. Your modes are still on this computer.').then((ok) => { if (ok && alive.current) setDeleting(false); });
                }}
              >
                <label className={SETTINGS_FIELD_LABEL} htmlFor="account-delete-password">{t('Enter your password to delete your account for good')}</label>
                <input
                  id="account-delete-password" type="password" autoComplete="current-password" required autoFocus
                  value={password} onChange={(e) => setPassword(e.target.value)} className={SETTINGS_INPUT}
                />
                <div className="flex justify-end gap-2">
                  <button type="button" className={SETTINGS_BTN} onClick={() => { setDeleting(false); setPassword(''); }}>{t('Cancel')}</button>
                  <button type="submit" className={SETTINGS_BTN} disabled={busy || !password}><Trash2 size={13} /> {t('Delete account')}</button>
                </div>
              </form>
            ) : (
              <button type="button" className="text-xs text-text-secondary hover:text-text-primary underline" disabled={busy} onClick={() => setDeleting(true)}>
                {t('Delete account')}
              </button>
            )}
          </div>
        </div>
      ) : (
        <form
          className={`${SETTINGS_CARD} p-4 space-y-3`}
          onSubmit={(e) => { e.preventDefault(); void run(creating ? api?.accountSignUp?.(email, password) : api?.accountSignIn?.(email, password)); }}
        >
          <label className={SETTINGS_FIELD_LABEL} htmlFor="account-email">{t('Email')}</label>
          <input
            id="account-email" type="email" autoComplete="email" required value={email}
            onChange={(e) => setEmail(e.target.value)} className={SETTINGS_INPUT}
          />
          <label className={SETTINGS_FIELD_LABEL} htmlFor="account-password">{t('Password')}</label>
          <input
            id="account-password" type="password" autoComplete={creating ? 'new-password' : 'current-password'} required
            minLength={creating ? 6 : undefined} value={password} onChange={(e) => setPassword(e.target.value)} className={SETTINGS_INPUT}
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex gap-4 text-xs text-text-secondary">
              <button type="button" className="hover:text-text-primary underline" onClick={() => { setCreating(!creating); setMessage(null); }}>
                {t(creating ? 'I already have an account' : 'Create an account')}
              </button>
              {!creating && (
                <button
                  type="button" className="hover:text-text-primary underline" disabled={busy}
                  onClick={() => { void run(api?.accountResetPassword?.(email), 'If that email has an account, a reset link is on its way.'); }}
                >{t('Forgot password?')}</button>
              )}
            </div>
            <button type="submit" className={SETTINGS_BTN} disabled={busy}>
              {busy && <Loader2 size={13} className="animate-spin" />} {t(creating ? 'Create account' : 'Sign in')}
            </button>
          </div>
        </form>
      )}
      <p role={message?.bad ? 'alert' : 'status'} className={message ? `mt-2 text-xs ${message.bad ? 'text-red-500' : 'text-text-secondary'}` : 'sr-only'}>
        {message ? t(message.text) : ''}
      </p>
    </section>
  );
};

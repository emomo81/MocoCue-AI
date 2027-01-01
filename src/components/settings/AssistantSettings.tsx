// Settings > Assistant: MocoCue's own Modes, Profile and Auto Answer
// (electron/services/mococue). Saved on this computer; modes also sync to a signed-in account.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, FileText, Loader2, MessageSquare, Pencil, Plus, Trash2, UserRound, Zap } from 'lucide-react';
import { useT } from '../../i18n';
import { AccountSection } from './AccountSection';
import { useConfirmDialog } from '../ui/ConfirmDialog';
import type { AssistantReply, AssistantView } from '../../types/electron';
import {
  SETTINGS_BTN, SETTINGS_CARD, SETTINGS_FIELD_LABEL, SETTINGS_INPUT, SettingsRow, SettingsSectionHeading, SettingsSwitch,
} from './SettingsRow';

const ERRORS: Record<string, string> = {
  name_required: 'Give the mode a name.',
  instructions_required: 'Write how answers should sound in this mode.',
  too_many_modes: 'You have the most modes you can add. Delete one first.',
  file_unreadable: 'That file could not be read. Try a PDF, Word (.docx) or text file.',
  file_empty: 'No text was found in that file. If it is a scan, paste the text instead.',
};
const errorText = (code?: string) => ERRORS[code ?? ''] ?? 'That could not be saved. Try again.';

type Draft = { id?: string; name: string; instructions: string };
type Doc = 'resume' | 'job';

/** Text the user edits here, with Save shown once it differs from what is stored. */
const DocumentField: React.FC<{
  kind: Doc; label: string; placeholder: string; saved: string; max: number; busy: boolean;
  onSave: (text: string) => void; onImport: () => void;
}> = ({ kind, label, placeholder, saved, max, busy, onSave, onImport }) => {
  const t = useT();
  const [text, setText] = useState(saved);
  useEffect(() => { setText(saved); }, [saved]);
  const id = `assistant-${kind}`;
  return (
    <div className="space-y-2">
      <label htmlFor={id} className={SETTINGS_FIELD_LABEL}>{t(label)}</label>
      <textarea
        id={id} rows={6} maxLength={max} value={text} placeholder={t(placeholder)}
        onChange={(e) => setText(e.target.value)} className={`${SETTINGS_INPUT} resize-y leading-relaxed`}
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs text-text-secondary tabular-nums">{text.length.toLocaleString()} / {max.toLocaleString()}</span>
        <div className="flex gap-2">
          <button type="button" className={SETTINGS_BTN} disabled={busy} onClick={onImport}>
            <FileText size={13} /> {t('Import file')}
          </button>
          <button type="button" className={SETTINGS_BTN} disabled={busy || text.trim() === saved} onClick={() => onSave(text)}>
            <Check size={13} /> {t('Save')}
          </button>
        </div>
      </div>
    </div>
  );
};

export const AssistantSettings: React.FC = () => {
  const t = useT();
  const { confirm: askConfirm, dialog: confirmDialog } = useConfirmDialog();
  const [view, setView] = useState<AssistantView | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ text: string; bad: boolean } | null>(null);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    window.electronAPI?.assistantGet?.()
      .then((v) => { if (alive.current) setView(v); })
      .catch(() => { if (alive.current) setMessage({ text: 'Assistant settings could not be loaded.', bad: true }); });
    return () => { alive.current = false; };
  }, []);

  const reload = useCallback(() => {
    window.electronAPI?.assistantGet?.().then((v) => { if (alive.current) setView(v); }).catch(() => { /* what is shown stays */ });
  }, []);

  /** Runs one change; true when it was saved. */
  const run = useCallback(async (call: Promise<AssistantReply> | undefined, done?: string): Promise<boolean> => {
    if (!call) return false;
    setBusy(true);
    setMessage(null);
    try {
      const r = await call;
      if (!alive.current || r.cancelled) return false;
      if (r.success && r.state) setView(r.state);
      const text = !r.success ? errorText(r.error) : r.cut ? 'Imported. The file was long, so only the first part was kept.' : done;
      if (text) setMessage({ text, bad: !r.success });
      return r.success;
    } catch {
      if (alive.current) setMessage({ text: errorText(), bad: true });
      return false;
    } finally {
      if (alive.current) setBusy(false);
    }
  }, []);

  const api = window.electronAPI;
  if (!view) {
    return message
      ? <p role="alert" className="text-xs text-red-500">{t(message.text)}</p>
      : <p className="flex items-center gap-2 text-xs text-text-secondary"><Loader2 size={13} className="animate-spin" /> {t('Loading')}</p>;
  }
  const customCount = view.modes.filter((m) => !m.builtIn).length;

  const saveDraft = async () => {
    if (draft && await run(api?.assistantSaveMode?.(draft), 'Mode saved.')) setDraft(null);
  };

  return (
    <div className="space-y-7">
      <p role={message?.bad ? 'alert' : 'status'} className={message ? `sticky top-0 z-10 px-4 py-2.5 text-xs rounded-xl bg-bg-elevated border border-border-muted shadow-lg ${message.bad ? 'text-red-500' : 'text-text-primary'}` : 'sr-only'}>
        {message ? t(message.text) : ''}
      </p>

      <AccountSection onSynced={reload} />

      <section>
        <SettingsSectionHeading title={t('Auto Answer')} />
        <div className={SETTINGS_CARD}>
          <SettingsRow
            icon={<Zap size={18} />}
            title={t('Answer questions automatically')}
            description={t('Answers when the other person finishes a question. Uses your AI provider.')}
            control={(
              <SettingsSwitch
                label={t('Answer questions automatically')} checked={view.autoAnswer} disabled={busy}
                onChange={() => { void run(api?.assistantSetAutoAnswer?.(!view.autoAnswer)); }}
              />
            )}
          />
        </div>
      </section>

      <section>
        <SettingsSectionHeading title={t('Mode')} subtitle={t('Choose the kind of conversation, and answers will fit it.')} />
        <div role="radiogroup" aria-label={t('Mode')} className={`${SETTINGS_CARD} divide-y divide-border-subtle overflow-hidden`}>
          {[{ id: null, name: 'No mode', summary: 'Answers in the usual way.', builtIn: true, instructions: '' }, ...view.modes].map((m) => {
            const on = view.activeModeId === m.id;
            return (
              <div key={m.id ?? 'none'} className={`flex items-center gap-2 pr-3 ${on ? 'bg-bg-elevated' : ''}`}>
                <button
                  type="button" role="radio" aria-checked={on} disabled={busy}
                  onClick={() => { if (!on) void run(api?.assistantSetMode?.(m.id)); }}
                  className="flex-1 min-w-0 flex items-center gap-3 px-4 py-3 text-left hover:bg-bg-elevated transition-colors"
                >
                  <MessageSquare size={15} className="shrink-0 text-text-secondary" />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm text-text-primary truncate">{m.builtIn ? t(m.name) : m.name}</span>
                    <span className="block text-xs text-text-secondary truncate">{m.builtIn ? t(m.summary) : m.summary}</span>
                  </span>
                  {on && <Check size={15} className="shrink-0 text-accent-primary" />}
                </button>
                {!m.builtIn && m.id && (
                  <>
                    <button
                      type="button" className={SETTINGS_BTN} disabled={busy} aria-label={`${t('Edit')} ${m.name}`}
                      onClick={() => setDraft({ id: m.id as string, name: m.name, instructions: m.instructions })}
                    ><Pencil size={13} /></button>
                    <button
                      type="button" className={SETTINGS_BTN} disabled={busy} aria-label={`${t('Delete')} ${m.name}`}
                      onClick={async () => {
                        if (!(await askConfirm({ title: `${t('Delete')} "${m.name}"?`, confirmLabel: t('Delete'), destructive: true }))) return;
                        if (draft?.id === m.id) setDraft(null);
                        void run(api?.assistantDeleteMode?.(m.id as string), 'Mode deleted.');
                      }}
                    ><Trash2 size={13} /></button>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {draft ? (
          <form className={`${SETTINGS_CARD} mt-3 p-4 space-y-3`} onSubmit={(e) => { e.preventDefault(); void saveDraft(); }}>
            <label className={SETTINGS_FIELD_LABEL} htmlFor="assistant-mode-name">{t('Mode name')}</label>
            <input
              id="assistant-mode-name" autoFocus maxLength={view.limits.name} value={draft.name} className={SETTINGS_INPUT}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
            <label className={SETTINGS_FIELD_LABEL} htmlFor="assistant-mode-text">{t('How should answers sound?')}</label>
            <textarea
              id="assistant-mode-text" rows={5} maxLength={view.limits.instructions} value={draft.instructions}
              placeholder={t('Example: I run a bakery. Keep answers friendly and under three sentences.')}
              className={`${SETTINGS_INPUT} resize-y leading-relaxed`}
              onChange={(e) => setDraft({ ...draft, instructions: e.target.value })}
            />
            <div className="flex justify-end gap-2">
              <button type="button" className={SETTINGS_BTN} onClick={() => setDraft(null)}>{t('Cancel')}</button>
              <button type="submit" className={SETTINGS_BTN} disabled={busy}><Check size={13} /> {t('Save')}</button>
            </div>
          </form>
        ) : (
          <button
            type="button" className={`${SETTINGS_BTN} mt-3`} disabled={busy || customCount >= view.limits.modes}
            onClick={() => setDraft({ name: '', instructions: '' })}
          ><Plus size={13} /> {t('New mode')}</button>
        )}
      </section>

      <section>
        <SettingsSectionHeading
          title={t('Profile')}
          subtitle={t('Stored on this computer. Sent to your AI provider when it writes an answer.')}
        />
        <div className={SETTINGS_CARD}>
          <SettingsRow
            icon={<UserRound size={18} />}
            title={t('Use my profile in answers')}
            description={t('Left out of coding and system design answers.')}
            control={(
              <SettingsSwitch
                label={t('Use my profile in answers')} checked={view.profile.enabled} disabled={busy}
                onChange={() => { void run(api?.assistantSetProfile?.({ enabled: !view.profile.enabled })); }}
              />
            )}
          />
          <div className="px-4 pb-4 pt-1 space-y-5">
            <DocumentField
              kind="resume" label="Your résumé" placeholder="Paste your résumé, or import a file."
              saved={view.profile.resume} max={view.limits.resume} busy={busy}
              onSave={(resume) => { void run(api?.assistantSetProfile?.({ resume }), 'Résumé saved.'); }}
              onImport={() => { void run(api?.assistantImportFile?.('resume'), 'Résumé imported.'); }}
            />
            <DocumentField
              kind="job" label="Job description" placeholder="Paste the job you are applying for, or import a file."
              saved={view.profile.job} max={view.limits.job} busy={busy}
              onSave={(job) => { void run(api?.assistantSetProfile?.({ job }), 'Job description saved.'); }}
              onImport={() => { void run(api?.assistantImportFile?.('job'), 'Job description imported.'); }}
            />
          </div>
        </div>
      </section>
      {confirmDialog}
    </div>
  );
};

// IPC for Settings > Assistant. The renderer never sends a file path: the main
// process opens the picker and reads the chosen file itself.

import { BUILT_IN_MODES, CUSTOM_MODES_MAX, MODE_INSTRUCTIONS_MAX, MODE_NAME_MAX } from './modes';
import { JOB_MAX, RESUME_MAX, assistantStore, type AssistantState, type AssistantStore, type SaveResult } from './assistantStore';

type Handle = (channel: string, listener: (event: any, ...args: any[]) => any) => void;

export interface AssistantIpcDeps {
  store?: AssistantStore;
  /** Opens the file picker; null when the user cancels. */
  pickFile(): Promise<string | null>;
  readText(file: string): Promise<string>;
  onAutoAnswerOff(): void;
}

const view = (s: AssistantState) => ({
  activeModeId: s.activeModeId,
  modes: [...BUILT_IN_MODES, ...s.customModes],
  profile: s.profile,
  autoAnswer: s.autoAnswer,
  limits: { name: MODE_NAME_MAX, instructions: MODE_INSTRUCTIONS_MAX, modes: CUSTOM_MODES_MAX, resume: RESUME_MAX, job: JOB_MAX },
});

export function registerAssistantIpc(handle: Handle, deps: AssistantIpcDeps): void {
  const store = () => deps.store ?? assistantStore();
  const reply = (r: SaveResult) => (r.success ? { success: true, state: view(r.state) } : r);

  handle('mococue-assistant:get', () => view(store().get()));
  handle('mococue-assistant:set-mode', (_e, id: unknown) =>
    reply(store().setActiveMode(typeof id === 'string' && id ? id : null)));
  handle('mococue-assistant:save-mode', (_e, mode: unknown) =>
    reply(store().saveMode((mode && typeof mode === 'object' ? mode : {}) as Record<string, unknown>)));
  handle('mococue-assistant:delete-mode', (_e, id: unknown) => reply(store().deleteMode(String(id ?? ''))));
  handle('mococue-assistant:set-profile', (_e, patch: unknown) =>
    reply(store().setProfile((patch && typeof patch === 'object' ? patch : {}) as Record<string, unknown>)));
  handle('mococue-assistant:set-auto-answer', (_e, on: unknown) => {
    const result = store().setAutoAnswer(on === true);
    if (result.success && !result.state.autoAnswer) deps.onAutoAnswerOff();
    return reply(result);
  });
  handle('mococue-assistant:import-file', async (_e, kind: unknown) => {
    if (kind !== 'resume' && kind !== 'job') return { success: false, error: 'invalid' };
    const file = await deps.pickFile();
    if (!file) return { success: false, cancelled: true };
    let text = '';
    try { text = (await deps.readText(file)).trim(); } catch { return { success: false, error: 'file_unreadable' }; }
    // A scanned PDF has pages but no text in it.
    if (!text) return { success: false, error: 'file_empty' };
    const cut = text.length > (kind === 'resume' ? RESUME_MAX : JOB_MAX);
    const saved = reply(store().setProfile({ [kind]: text }));
    return saved.success ? { ...saved, cut } : saved;
  });
}

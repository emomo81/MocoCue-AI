// What the user set up on Settings > Assistant: the chosen mode, their own
// modes, their résumé and job description, and the Auto Answer switch.
//
//   <userData>/mococue/assistant.json
//
// Stays on this computer; the text leaves it only inside an answer request to
// the AI provider the user picked. Written through writeFileAtomicSync, which
// also rides out the short file locks Windows antivirus and OneDrive take.

import * as fs from 'fs';
import * as path from 'path';
import { randomUUID } from 'crypto';
import { writeFileAtomicSync } from '../outputs/atomicFile';
import { BUILT_IN_MODES, CUSTOM_MODES_MAX, cleanBlock, cleanCustomMode, type MocoMode } from './modes';

export const RESUME_MAX = 12_000;
export const JOB_MAX = 8_000;

export interface AssistantProfile {
  resume: string;
  job: string;
  /** Off keeps the text here but out of every answer. */
  enabled: boolean;
}

export interface AssistantState {
  activeModeId: string | null;
  customModes: MocoMode[];
  profile: AssistantProfile;
  autoAnswer: boolean;
}

export type SaveResult = { success: true; state: AssistantState } | { success: false; error: string };

const EMPTY: AssistantState = {
  activeModeId: null, customModes: [], profile: { resume: '', job: '', enabled: true }, autoAnswer: false,
};

/** Anything a damaged or hand-edited file can hold becomes a valid state. */
export function normaliseState(raw: unknown): AssistantState {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, any>;
  const customModes: MocoMode[] = [];
  for (const m of Array.isArray(r.customModes) ? r.customModes : []) {
    if (!m || typeof m.id !== 'string' || !m.id || customModes.length >= CUSTOM_MODES_MAX) continue;
    if (BUILT_IN_MODES.some((b) => b.id === m.id) || customModes.some((c) => c.id === m.id)) continue;
    const clean = cleanCustomMode(m);
    if (!('error' in clean)) customModes.push(clean);
  }
  const p = (r.profile && typeof r.profile === 'object' ? r.profile : {}) as Record<string, any>;
  const known = [...BUILT_IN_MODES, ...customModes].some((m) => m.id === r.activeModeId);
  return {
    activeModeId: known ? r.activeModeId : null,
    customModes,
    profile: { resume: cleanBlock(p.resume, RESUME_MAX), job: cleanBlock(p.job, JOB_MAX), enabled: p.enabled !== false },
    autoAnswer: r.autoAnswer === true,
  };
}

export class AssistantStore {
  private state: AssistantState | null = null;
  /** The file exists but could not be read: do not replace it with an empty one. */
  private unreadable = false;
  /** The file was missing or damaged this run: nothing here means "unknown", not "deleted". */
  startedEmpty = false;
  private readonly listeners: Array<() => void> = [];

  constructor(private readonly file: string) {}

  get(): AssistantState {
    if (this.state) return this.state;
    try {
      this.state = normaliseState(JSON.parse(fs.readFileSync(this.file, 'utf8')));
      this.unreadable = false;
    } catch (error) {
      const code = (error as NodeJS.ErrnoException)?.code;
      if (code === 'ENOENT') {
        this.unreadable = false;
        this.startedEmpty = true;
        return (this.state = normaliseState(EMPTY));
      }
      if (error instanceof SyntaxError) {
        // Damaged: keep a copy the user can recover from, then start clean.
        try { fs.copyFileSync(this.file, `${this.file}.damaged`); } catch { /* best effort */ }
        this.unreadable = false;
        this.startedEmpty = true;
        return (this.state = normaliseState(EMPTY));
      }
      // A lock (Windows) may clear: not cached, so the next read tries again.
      this.unreadable = true;
      console.warn('[Assistant] settings could not be read:', code ?? 'unknown');
      return normaliseState(EMPTY);
    }
    return this.state;
  }

  activeMode(): MocoMode | null {
    const s = this.get();
    return [...BUILT_IN_MODES, ...s.customModes].find((m) => m.id === s.activeModeId) ?? null;
  }

  setActiveMode(id: string | null): SaveResult {
    const s = this.get();
    if (id !== null && ![...BUILT_IN_MODES, ...s.customModes].some((m) => m.id === id)) return { success: false, error: 'mode_not_found' };
    return this.save({ ...s, activeModeId: id });
  }

  saveMode(input: { id?: unknown; name?: unknown; instructions?: unknown }): SaveResult {
    const s = this.get();
    const existing = typeof input.id === 'string' ? s.customModes.find((m) => m.id === input.id) : undefined;
    if (input.id && !existing) return { success: false, error: 'mode_not_found' };
    if (!existing && s.customModes.length >= CUSTOM_MODES_MAX) return { success: false, error: 'too_many_modes' };
    const mode = cleanCustomMode({ ...input, id: existing?.id ?? `custom-${randomUUID()}` });
    if ('error' in mode) return { success: false, error: mode.error };
    return this.save({
      ...s,
      customModes: existing ? s.customModes.map((m) => (m.id === mode.id ? mode : m)) : [...s.customModes, mode],
    });
  }

  deleteMode(id: string): SaveResult {
    const s = this.get();
    if (!s.customModes.some((m) => m.id === id)) return { success: false, error: 'mode_not_found' };
    return this.save({ ...s, customModes: s.customModes.filter((m) => m.id !== id), activeModeId: s.activeModeId === id ? null : s.activeModeId });
  }

  setProfile(patch: { resume?: unknown; job?: unknown; enabled?: unknown }): SaveResult {
    const s = this.get();
    return this.save({
      ...s,
      profile: {
        resume: patch.resume === undefined ? s.profile.resume : cleanBlock(patch.resume, RESUME_MAX),
        job: patch.job === undefined ? s.profile.job : cleanBlock(patch.job, JOB_MAX),
        enabled: patch.enabled === undefined ? s.profile.enabled : patch.enabled === true,
      },
    });
  }

  setAutoAnswer(on: boolean): SaveResult {
    return this.save({ ...this.get(), autoAnswer: on === true });
  }

  /** False while the file is there but cannot be read. */
  get readable(): boolean { return !this.unreadable; }

  onChange(listener: () => void): void { this.listeners.push(listener); }

  /** What account sync brought in. The résumé, job and Auto Answer are this computer's own. */
  applySynced(next: { customModes: unknown; activeModeId: string | null; useProfile: boolean }): SaveResult {
    const s = this.get();
    const clean = normaliseState({ customModes: next.customModes, activeModeId: next.activeModeId });
    return this.save({
      ...s, customModes: clean.customModes, activeModeId: clean.activeModeId, profile: { ...s.profile, enabled: next.useProfile },
    });
  }

  private save(next: AssistantState): SaveResult {
    if (this.unreadable) return { success: false, error: 'settings_unreadable' };
    try {
      fs.mkdirSync(path.dirname(this.file), { recursive: true });
      writeFileAtomicSync(this.file, JSON.stringify({ version: 1, ...next }, null, 2), { mode: 0o600 });
    } catch (error) {
      console.warn('[Assistant] settings could not be saved:', (error as NodeJS.ErrnoException)?.code ?? 'unknown');
      return { success: false, error: 'save_failed' };
    }
    this.state = next;
    for (const l of this.listeners) l();
    return { success: true, state: next };
  }
}

let shared: AssistantStore | null = null;
export function assistantStore(): AssistantStore {
  if (!shared) {
    const { app } = require('electron') as typeof import('electron');
    shared = new AssistantStore(path.join(app.getPath('userData'), 'mococue', 'assistant.json'));
  }
  return shared;
}

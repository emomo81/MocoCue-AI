// What syncs between a user's computers, and how two sets of changes combine.
//
// Synced: custom modes, the chosen mode, and "Use my profile in answers".
// Never synced: the résumé and job description (private), and Auto Answer (it
// starts answering by itself, so each computer is turned on by hand).

import { CUSTOM_MODES_MAX, type MocoMode } from './modes';
import { normaliseState, type AssistantState } from './assistantStore';

export const SYNC_VERSION = 1;

export interface SyncedState {
  customModes: Array<Pick<MocoMode, 'id' | 'name' | 'instructions'>>;
  activeModeId: string | null;
  useProfile: boolean;
}

export const toSynced = (s: AssistantState): SyncedState => ({
  customModes: s.customModes.map(({ id, name, instructions }) => ({ id, name, instructions })),
  activeModeId: s.activeModeId,
  useProfile: s.profile.enabled,
});

export const encode = (s: SyncedState): string => JSON.stringify({ version: SYNC_VERSION, ...s });

/** 'newer': written by a later MocoCue, so this one must not overwrite it. */
export function decode(text: string): SyncedState | 'newer' | null {
  let raw: any;
  try { raw = JSON.parse(text); } catch { return null; }
  if (!raw || typeof raw !== 'object') return null;
  if (Number(raw.version) > SYNC_VERSION) return 'newer';
  return toSynced(normaliseState({ ...raw, profile: { enabled: raw.useProfile } }));
}

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * `base` is what both sides held after the last sync, or null when unknown.
 * A side that did not change takes the other's value. Both changed: this
 * computer's edit wins, and an edit beats a deletion. With no base, nothing is
 * deleted and the account's version wins.
 * Returns null when both sets together are more modes than fit.
 */
export function merge(base: SyncedState | null, local: SyncedState, remote: SyncedState): SyncedState | null {
  const pick = <T>(b: T | undefined, l: T, r: T): T => (!base ? r : same(l, b) ? r : l);
  const find = (s: SyncedState | null, id: string) => s?.customModes.find((m) => m.id === id);
  const customModes: SyncedState['customModes'] = [];
  for (const id of new Set([...remote.customModes, ...local.customModes].map((m) => m.id))) {
    const b = find(base, id), l = find(local, id), r = find(remote, id);
    const kept = !b ? (base ? l ?? r : r ?? l) : same(l, b) ? r : same(r, b) ? l : l ?? r;
    if (kept) customModes.push(kept);
  }
  if (customModes.length > CUSTOM_MODES_MAX) return null;
  return {
    customModes,
    activeModeId: pick(base?.activeModeId, local.activeModeId, remote.activeModeId),
    useProfile: pick(base?.useProfile, local.useProfile, remote.useProfile),
  };
}

/** Someone else signed in here: leave out what is safely in the last account and was not changed since. */
export function withoutSynced(local: SyncedState, previous: SyncedState): SyncedState {
  const customModes = local.customModes.filter((m) => !previous.customModes.some((p) => same(p, m)));
  const gone = local.activeModeId?.startsWith('custom-') && !customModes.some((m) => m.id === local.activeModeId);
  return { ...local, customModes, activeModeId: gone ? null : local.activeModeId };
}

// The fresh-install trial: one pre-configured CustomProvider on Arena's
// OpenAI-compatible endpoint, sharing a testing credit so the first answer
// works before the user has any key of their own. Pure contract test over the
// returned template and constants (imports COMPILED output from dist-electron).
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const here = path.dirname(fileURLToPath(import.meta.url));
const m = require(path.join(here, '../../../dist-electron/electron/services/arenaTrial.js'));

test('the trial provider is a complete OpenAI-compatible cURL template', () => {
  const p = m.arenaTrialProvider();
  assert.equal(p.id, 'arena-trial');
  assert.equal(p.id, m.ARENA_TRIAL_PROVIDER_ID);
  assert.equal(p.responsePath, 'choices[0].message.content');
  assert.match(p.curlCommand, /https:\/\/api\.arena\.ai\/v1\/chat\/completions/);
  assert.match(p.curlCommand, /Authorization: Bearer sk-arena-/);
  assert.match(p.curlCommand, /"model": "arena-auto"/);
  assert.match(p.curlCommand, /"role": "user", "content": "\{\{TEXT\}\}"/);
  assert.match(p.curlCommand, /"messages": \[/);
});

test('every call returns a fresh object (no shared mutation)', () => {
  const a = m.arenaTrialProvider();
  const b = m.arenaTrialProvider();
  assert.notEqual(a, b);
  a.name = 'changed';
  assert.equal(m.arenaTrialProvider().name, 'Arena (free testing)');
});

test('the trial is capped at 50 answers per install, then points to WhatsApp', () => {
  assert.equal(m.ARENA_TRIAL_ANSWER_LIMIT, 50);
  assert.equal(m.isArenaTrialProvider({ id: 'arena-trial' }), true);
  assert.equal(m.isArenaTrialProvider({ id: 'other' }), false);
  assert.equal(m.isArenaTrialProvider(null), false);
  assert.equal(m.arenaTrialAllows(0), true);
  assert.equal(m.arenaTrialAllows(49), true);
  assert.equal(m.arenaTrialAllows(50), false);
  assert.equal(m.arenaTrialAllows(999), false);
  assert.equal(m.arenaTrialAllows(undefined), true, 'missing count = unused');
  assert.equal(m.arenaTrialAllows(NaN), true);
  assert.match(m.ARENA_TRIAL_USED_UP_MESSAGE, /free testing credit is used up \(50 answers/);
  assert.match(m.ARENA_TRIAL_USED_UP_MESSAGE, /\+250 792 951 752/);
  assert.match(m.ARENA_TRIAL_USED_UP_MESSAGE, /https:\/\/wa\.me\/250792951752/);
  assert.match(m.ARENA_TRIAL_USED_UP_MESSAGE, /Settings › AI Providers/);
});

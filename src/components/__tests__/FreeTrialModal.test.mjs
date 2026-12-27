/**
 * FreeTrialModal.test.mjs
 *
 * Source-level tests for the end-of-trial card (`node --test`, no JSX renderer,
 * so the component is read as text): the BYOK path and the non-purchase
 * License & Usage route still work, and it follows the toaster family's design
 * contract.
 *
 * Run: node --test src/components/__tests__/FreeTrialModal.test.mjs
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(resolve(__dirname, '../trial/FreeTrialModal.tsx'), 'utf8');
const rendered = source
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/^[^\n]*?\/\/[^\n]*$/gm, '');

test('the card has no pricing or checkout path; it opens License & Usage instead', () => {
  assert.doesNotMatch(rendered, /CHECKOUT_URLS|convertTrial|pdt_0N|BillingCycleSwitch|PRO_PACKS/);
  assert.ok(rendered.includes("window.electronAPI?.openSettingsTab?.('plans')"));
  assert.ok(rendered.includes('Activate Pro'));
  assert.ok(rendered.includes('License & Usage'));
});

test('BYOK wipes, then shows done; a failure returns to the choice with an error', () => {
  const byok = source.slice(source.indexOf('const handleByok'), source.indexOf('const sttMin'));
  assert.ok(byok.indexOf("setStep('wiping')") < byok.indexOf('await onByok(opts)'));
  assert.ok(byok.indexOf('await onByok(opts)') < byok.indexOf("setStep('done')"));
  assert.ok(byok.includes('setError(') && byok.includes("setStep('choose')"));
  assert.ok(rendered.includes('role="alert"'));
});

test('dialog semantics point at elements that exist', () => {
  assert.ok(rendered.includes("role: 'dialog'") && rendered.includes("'aria-modal': true"));
  assert.ok(rendered.includes("'aria-labelledby': 'trial-end-title'") && rendered.includes('id="trial-end-title"'));
  assert.ok(rendered.includes("'aria-describedby': 'trial-end-desc'") && rendered.includes('id="trial-end-desc"'));
});

test('opens and closes through GenieModal; the done step closes before reporting', () => {
  assert.ok(rendered.includes('<GenieModal') && rendered.includes('open={open}'));
  assert.ok(rendered.includes('keepPictures={false}'), 'usage figures are per-trial, never a kept picture');
  assert.ok(
    rendered.includes("onClosed={() => onDone?.(endedRef.current ? 'byok' : 'dismissed')}"),
    'the close must report whether the trial was actually ended',
  );
  assert.ok(rendered.includes('onClick={() => setOpen(false)}'));
});

test('toaster family: flat ground, hourglass panel, neutral outlined CTA, no glow or blur', () => {
  assert.ok(rendered.includes("background: isLight ? '#F7F8FC' : '#1C1C1E'"));
  assert.ok(source.includes("import timerArt from '../../assets/cards/timer.jpg'"));
  assert.ok(!/#8B5CF6|#7C3AED|#A78BFA|#6D28D9/i.test(rendered), 'no violet left in the chrome');
  assert.ok(!/backdropFilter|backdrop-blur|fm-ring|feTurbulence/.test(rendered), 'no ring, grain or blur');
  assert.ok(!/textTransform:\s*'uppercase'/.test(rendered), 'no tracked-out caps');
  for (const glyph of ['—', '–']) assert.ok(!rendered.includes(glyph), `rendered copy contains ${glyph}`);
});

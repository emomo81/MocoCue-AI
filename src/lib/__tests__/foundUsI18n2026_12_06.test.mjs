// The "Where did you find us?" card is translated (2026-12-06). The table is
// checked against the strings the card passes to t() and its answer labels,
// so a sentence added there without a row fails here instead of showing
// English in a Japanese launcher. Product names (Google, ChatGPT, Reddit…)
// stay as they are in every language. Pure; the same on macOS and Windows.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { FOUND_US_EN, FOUND_US_ES, FOUND_US_PT, FOUND_US_JA, FOUND_US_RU, FOUND_US_ZH } from '../../i18n.foundUs.ts';
import { FOUND_US_ANSWERS } from '../cards/foundUs.mjs';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(dirname, '../..');
const card = fs.readFileSync(path.join(SRC, 'components/onboarding/FoundUsToaster.tsx'), 'utf8');
const TABLES = { ru: FOUND_US_RU, zh: FOUND_US_ZH, ja: FOUND_US_JA, es: FOUND_US_ES, pt: FOUND_US_PT };

// Already in every dictionary ('Not now', 'Close') or in the purchase card's table.
const ALREADY = ['Not now', 'Close', 'Quick question', "Don't ask again"];
const PRODUCT_NAMES = ['Google', 'ChatGPT', 'Claude', 'Perplexity', 'Gemini', 'Reddit', 'YouTube', 'X (Twitter)', 'GitHub', 'Instagram'];
const literals = [...card.matchAll(/\bt\(\s*(['"])((?:(?!\1)[^\\]|\\.)*)\1\s*\)/g)].map((m) => m[2].replace(/\\(['"])/g, '$1'));
const used = [...new Set([...literals, ...FOUND_US_ANSWERS.map((a) => a.label)])]
  .filter((s) => !ALREADY.includes(s) && !PRODUCT_NAMES.includes(s));

test('the card passes its words and its answer labels through t()', () => {
  assert.equal(literals.length, 6, `found ${literals.length} literal strings: the scan is broken or the card changed`);
  assert.match(card, /label=\{t\(label\)\}/, 'the answer labels go through t()');
  assert.equal(used.length, 4);
});

test('every string has a row in every language', () => {
  assert.deepEqual([...FOUND_US_EN].sort(), [...used].sort());
  for (const [lang, table] of Object.entries(TABLES)) {
    assert.deepEqual(Object.keys(table).sort(), [...used].sort(), lang);
    for (const s of used) {
      assert.ok(table[s].trim().length > 0, `${lang}: "${s}" is empty`);
      assert.notEqual(table[s], s, `${lang}: "${s}" was left in English`);
    }
  }
});

test('the borrowed strings are translated in the app dictionary', () => {
  const dict = fs.readFileSync(path.join(SRC, 'i18n.tsx'), 'utf8');
  for (const s of ['Quick question', "Don't ask again", 'Not now']) {
    assert.ok(dict.includes(`'${s}':`) || dict.includes(`"${s}":`), `missing translation row for ${s}`);
  }
});

test('the tables are part of the app dictionary', () => {
  const dict = fs.readFileSync(path.join(SRC, 'i18n.tsx'), 'utf8');
  for (const lang of ['RU', 'ZH', 'JA', 'ES', 'PT']) assert.ok(dict.includes(`...FOUND_US_${lang},`), lang);
});

test('house rules: no dash and no emoji in the English copy', () => {
  for (const s of used) {
    assert.ok(!/[–—]| - /.test(s), `"${s}" has a dash`);
    assert.ok(!/\p{Extended_Pictographic}/u.test(s), `"${s}" has an emoji`);
  }
});

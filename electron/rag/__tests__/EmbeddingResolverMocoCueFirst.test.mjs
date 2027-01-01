// electron/rag/__tests__/EmbeddingResolverMocoCueFirst.test.mjs
//
// Provider PRIORITY. Before this, EmbeddingProviderResolver consulted only
// openaiKey/geminiKey/ollamaUrl — mocoCueApiKey was never read at all, so a
// customer on a MocoCue AI key fell through to Ollama or the bundled MiniLM model
// and got the weakest retrieval in the product while paying for the managed one.
//
// Order is asserted against buildCandidates() rather than resolve(), so the test
// makes no network calls and cannot pass for the wrong reason (a bogus cloud key
// failing its probe would let ANY ordering end up selecting MocoCue AI).

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const modPath = path.resolve(__dirname, '../../../dist-electron/electron/rag/EmbeddingProviderResolver.js');
const { EmbeddingProviderResolver } = await import(pathToFileURL(modPath).href);

const names = (config) => EmbeddingProviderResolver.buildCandidates(config).map(p => p.name);

describe('candidate ordering', () => {
  test('MocoCue AI is probed FIRST when a MocoCue AI key is present', () => {
    // The user's instruction: "if mococue api exists then route through it
    // first, if it fails follow the chain".
    const order = names({
      mocoCueApiKey: 'nk_live',
      openaiKey: 'sk-openai',
      geminiKey: 'gem-key',
      ollamaUrl: 'http://localhost:11434',
    });
    assert.equal(order[0], 'mococue', `expected mococue first, got ${order.join(' → ')}`);
  });

  test('the rest of the chain is preserved behind it', () => {
    const order = names({
      mocoCueApiKey: 'nk_live',
      openaiKey: 'sk-openai',
      geminiKey: 'gem-key',
      ollamaUrl: 'http://localhost:11434',
    });
    assert.deepEqual(order, ['mococue', 'openai', 'gemini', 'ollama']);
  });

  test('no MocoCue AI key means the previous ordering is untouched', () => {
    const order = names({ openaiKey: 'sk-openai', geminiKey: 'gem-key' });
    assert.deepEqual(order, ['openai', 'gemini', 'ollama']);
  });

  test('a MocoCue AI key alone still yields a usable candidate', () => {
    assert.deepEqual(names({ mocoCueApiKey: 'nk_live' }), ['mococue', 'ollama']);
  });

  test('a trial sentinel WITHOUT a trial token is not offered as a candidate', () => {
    // The sentinel is not a credential; without the token the provider cannot
    // authenticate, and offering it would just burn a probe before every index.
    assert.deepEqual(names({ mocoCueApiKey: '__trial__' }), ['ollama']);
  });

  test('a trial sentinel WITH a trial token is offered first', () => {
    const order = names({ mocoCueApiKey: '__trial__', mocoCueTrialToken: 'mococue_trial_abc' });
    assert.equal(order[0], 'mococue');
  });

  test('an empty MocoCue AI key is ignored rather than probed', () => {
    assert.deepEqual(names({ mocoCueApiKey: '   ' }), ['ollama']);
  });
});

describe('space identity', () => {
  test('the MocoCue AI candidate carries its own space, distinct from direct Voyage', () => {
    // Same model as the direct-Voyage provider now, but a different transport
    // with its own caps and formatting — so still its own space key, and still
    // not one any other provider can produce.
    const [mococue] = EmbeddingProviderResolver.buildCandidates({ mocoCueApiKey: 'nk_live' });
    assert.equal(mococue.space, 'mococue:voyage-4:2048');
    assert.equal(mococue.dimensions, 2048);
    assert.notEqual(mococue.space, 'voyage:voyage-4:2048');
  });
});

describe('privacy scope policy', () => {
  test('a policy denying cloud embeddings excludes MocoCue AI too', () => {
    // MocoCue AI is a CLOUD provider. Being the "managed" tier is not an exemption
    // from the user's own privacy policy — if OpenAI and Gemini are excluded for
    // sending content off-device, so is MocoCue AI.
    const order = names({
      mocoCueApiKey: 'nk_live',
      openaiKey: 'sk-openai',
      geminiKey: 'gem-key',
      providerDataScopes: { embeddings: false },
    });
    assert.ok(!order.includes('mococue'), `mococue must be excluded, got ${order.join(' → ')}`);
    assert.ok(!order.includes('openai'));
    assert.ok(!order.includes('gemini'));
    assert.deepEqual(order, ['ollama'], 'only the local-capable provider may remain');
  });

  test('a permissive policy leaves MocoCue AI first', () => {
    const order = names({ mocoCueApiKey: 'nk_live', providerDataScopes: { embeddings: true } });
    assert.equal(order[0], 'mococue');
  });
});

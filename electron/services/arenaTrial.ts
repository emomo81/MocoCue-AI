/**
 * The trial that greets a brand-new install: a shared Arena API credit
 * (OpenAI-compatible) so the first answer works before the user enters any key
 * of their own. It is one pre-configured CustomProvider ("Arena (free
 * testing)") with a cURL template, seeded once into an empty credentials store
 * by CredentialsManager. Longer use: contact the maintainer on WhatsApp.
 *
 * The key is a shared low-value testing credit, not a secret of the app's
 * server: it ships in the installer on purpose and can be rotated here.
 */

export const ARENA_TRIAL_PROVIDER_ID = 'arena-trial';
export const ARENA_TRIAL_PROVIDER_NAME = 'Arena (free testing)';
export const ARENA_TRIAL_BASE_URL = 'https://api.arena.ai/v1';
export const ARENA_TRIAL_MODEL = 'arena-auto';
export const ARENA_TRIAL_API_KEY = 'sk-arena-d1fbfab62dba36e0a7236316dda960288b0f77c4abc31d1f';

export interface ArenaTrialProvider {
  id: string;
  name: string;
  curlCommand: string;
  responsePath: string;
}

/** The provider object stored in `credentials.customProviders`. */
export function arenaTrialProvider(): ArenaTrialProvider {
  return {
    id: ARENA_TRIAL_PROVIDER_ID,
    name: ARENA_TRIAL_PROVIDER_NAME,
    curlCommand: [
      `curl ${ARENA_TRIAL_BASE_URL}/chat/completions \\`,
      `  -H "Content-Type: application/json" \\`,
      `  -H "Authorization: Bearer ${ARENA_TRIAL_API_KEY}" \\`,
      `  -d '{`,
      `    "model": "${ARENA_TRIAL_MODEL}",`,
      `    "messages": [`,
      `      {"role": "user", "content": "{{TEXT}}"}`,
      `    ]`,
      `  }'`,
    ].join('\n'),
    responsePath: 'choices[0].message.content',
  };
}

/** Answers a fresh install may ask on the shared credit before it runs out. */
export const ARENA_TRIAL_ANSWER_LIMIT = 50;
export const ARENA_TRIAL_WHATSAPP = '+250 792 951 752';
export const ARENA_TRIAL_WHATSAPP_URL = 'https://wa.me/250792951752';

/** Shown as the answer once the 50 free answers are used up. */
export const ARENA_TRIAL_USED_UP_MESSAGE =
  `Your free testing credit is used up (${ARENA_TRIAL_ANSWER_LIMIT} answers on this computer).\n\n` +
  `For longer use, WhatsApp ${ARENA_TRIAL_WHATSAPP} — ${ARENA_TRIAL_WHATSAPP_URL}\n\n` +
  `Or add your own API key in Settings › AI Providers.`;

/** True for the seeded trial provider (and only it). */
export function isArenaTrialProvider(p: { id?: string } | null | undefined): boolean {
  return !!p && p.id === ARENA_TRIAL_PROVIDER_ID;
}

/** Whether another answer may be asked, given how many this install already spent. */
export function arenaTrialAllows(used: number | null | undefined): boolean {
  return (typeof used === 'number' && Number.isFinite(used) ? used : 0) < ARENA_TRIAL_ANSWER_LIMIT;
}

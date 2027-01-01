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

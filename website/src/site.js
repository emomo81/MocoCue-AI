// Links the whole site shares. Change them here once.

/** The MocoCue AI source code (the same repository this site lives in). */
export const REPO_URL = 'https://github.com/emomo81/MocoCue-AI';

/**
 * Installer links. While one is null, no installer exists for that system, and
 * /download says there is no public download. Once set, /download starts the
 * download by itself, so use a direct link to the file (a GitHub release asset
 * works), not a link to a page.
 */
export const DOWNLOADS = {
  windows: 'https://github.com/emomo81/MocoCue-AI/releases/download/v3.3.3/MocoCue.AI-Setup-3.3.3.exe',
  mac: null,
};

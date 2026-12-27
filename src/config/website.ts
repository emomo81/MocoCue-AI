/** The MocoCue AI source code. */
export const REPO_URL = 'https://github.com/emomo81/MocoCue-AI';

/**
 * The public address of the MocoCue AI website (source: /website), without a
 * trailing slash, for example 'https://example.com'. While it is null the site
 * is not online: Settings > About shows no Website row, and pageUrl() opens the
 * same page's text on GitHub. It must be https: the app opens no other kind of link.
 */
export const WEBSITE_URL: string | null = 'https://mococue-ai.vercel.app';

/** The website pages the app links to. Each is website/content/<name>.md. */
export type WebsitePage = 'companion' | 'contribute' | 'privacy' | 'supported-apps' | 'terms';

/** A website page's address. `section` is a heading's id on that page. */
export function pageUrl(page: WebsitePage, section?: string, site: string | null = WEBSITE_URL): string {
    const base = site ? `${site}/${page}/` : `${REPO_URL}/blob/main/website/content/${page}.md`;
    return section ? `${base}#${section}` : base;
}

/** Bugs and questions. */
export const ISSUES_URL = `${REPO_URL}/issues`;

/** Installers and release notes. */
export const LATEST_RELEASE_URL = `${REPO_URL}/releases/latest`;

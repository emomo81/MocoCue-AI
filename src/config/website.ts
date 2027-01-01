/**
 * The public address of the MocoCue AI website (source: /website), without a
 * trailing slash, for example 'https://example.com'. It must be https: the app
 * opens no other kind of link.
 */
export const WEBSITE_URL: string = 'https://mococue-ai.vercel.app';

/** The website pages the app links to. Each is website/content/<name>.md. */
export type WebsitePage = 'companion' | 'contact' | 'contribute' | 'demo' | 'privacy' | 'supported-apps' | 'terms';

/** A website page's address. `section` is a heading's id on that page. */
export function pageUrl(page: WebsitePage, section?: string, site: string = WEBSITE_URL): string {
    const base = `${site}/${page}/`;
    return section ? `${base}#${section}` : base;
}

/** Bugs and questions. */
export const ISSUES_URL = pageUrl('contact');

/** The newest installer. */
export const LATEST_RELEASE_URL = `${WEBSITE_URL}/download/`;

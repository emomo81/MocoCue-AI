import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { existsSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));

// Every folder with an index.html is a page.
const PAGE_NAMES = readdirSync(root).filter((name) => name !== 'dist' && existsSync(resolve(root, name, 'index.html')));

// Static hosts open /docs as docs/index.html. Vite's own servers show the home
// page for it instead, so the preview sends /docs to /docs/.
const PAGES = new RegExp(`^/(${PAGE_NAMES.join('|')})(?=\\?|$)`);
const redirectPages = (server) => {
  server.middlewares.use((req, res, next) => {
    if (!PAGES.test(req.url)) return next();
    res.writeHead(302, { Location: req.url.replace(PAGES, '/$1/') });
    res.end();
  });
};
const pageFolders = { name: 'page-folders', configureServer: redirectPages, configurePreviewServer: redirectPages };

// One HTML entry per page so every route is a real static file
// (dist/index.html, dist/pricing/index.html, ...).
export default defineConfig({
  plugins: [react(), pageFolders],
  // Keep CSS processing local: don't pick up a PostCSS/Tailwind config from parent folders.
  css: { postcss: { plugins: [] } },
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        home: resolve(root, 'index.html'),
        ...Object.fromEntries(PAGE_NAMES.map((name) => [name, resolve(root, name, 'index.html')])),
      },
    },
  },
});

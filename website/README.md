# MocoCue AI website

The marketing site for MocoCue AI: a home page, `/docs`, `/download`, `/enterprise` and `/pricing`, plus a page for each file in `content/`.

This project is based on Natively, originally developed by Natively AI Private Limited.

## Edit or add a text page

The guides, policies and help pages are Markdown files in `content/`, so they can also be read on GitHub. The first line is the title and the next paragraph is the introduction. To add one, create `content/<name>.md`, copy another page's `<name>/index.html` and change its `data-page`, title and description, then link it from `src/pages/Docs.jsx` or `src/components/Footer.jsx`.

Built with Vite and React. Every page is a real static HTML file, so it can be hosted anywhere.

## Build

```
npm install
npm run build
```

The finished site is written to `dist/`.

## Run it locally

Serve the `dist` folder with any static web server, for example:

```
npx serve dist
```

Then open the address it prints. Opening `dist/index.html` straight from the disk will not work, because the pages load their files from the site root.

## Things to replace before launch

- The installer links: `DOWNLOADS` in `src/site.js`. Until they are set, `/download` says the installer isn't ready.
- The sales and contact e-mail addresses.
- The numbers on the home and Enterprise pages and the reviews on the home page are samples.
- Plan prices on the Pricing page are placeholders. No page links to it, because the project's license does not allow commercial use without permission, but it is still built at `/pricing`.

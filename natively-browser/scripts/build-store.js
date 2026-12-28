// Packs dist/ for other people. dist/ itself is not changed.
//
//   npm run build:store     a package for the Chrome Web Store
//   npm run build:download  the zip on the website, for "Load unpacked"
//
// Neither asks for every site up front (esbuild.config.mjs adds that for your
// own builds only). The store package has no `key`, because the store signs with
// its own. The website zip keeps it: `key` fixes the extension ID, and the app
// only pairs with IDs it knows. Sourcemaps and empty legal placeholders are left out.
//
// The license doesn't allow offering a browser extension to other people
// without written permission from Natively AI Private Limited: see README.md.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createZip } from './zip.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const forDownload = process.argv.includes('--download');
const zipPath = forDownload
  ? path.join(root, '..', 'website', 'public', 'mococue-ai-companion.zip')
  : path.join(root, 'mococue-ai-companion-store.zip');
const DEV_BROAD_HOSTS = ['https://*/*', 'http://*/*'];

if (!fs.existsSync(path.join(dist, 'manifest.json'))) {
  console.error("dist/manifest.json not found. Run 'npm run build' first.");
  process.exit(1);
}

const files = fs.readdirSync(dist, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && !/\.(map|LEGAL\.txt)$/.test(entry.name))
  .map((entry) => path.join(entry.parentPath, entry.name))
  .sort()
  .map((file) => {
    const name = path.relative(dist, file).split(path.sep).join('/');
    let data = fs.readFileSync(file);
    if (name === 'manifest.json') {
      const manifest = JSON.parse(data.toString('utf8'));
      if (!forDownload) delete manifest.key;
      manifest.host_permissions = (manifest.host_permissions ?? []).filter((h) => !DEV_BROAD_HOSTS.includes(h));
      data = Buffer.from(JSON.stringify(manifest, null, 2));
    }
    return { name, data };
  });

if (forDownload) {
  const readability = path.join(root, 'node_modules', '@mozilla', 'readability', 'LICENSE.md');
  files.push(
    { name: 'NOTICE.txt', data: Buffer.from(`MocoCue AI Companion

This project is based on Natively, originally developed by Natively AI Private Limited.
MocoCue AI is not an official Natively product.

Source code: https://github.com/emomo81/MocoCue-AI

Includes Mozilla Readability, Copyright (c) 2010 Arc90 Inc, under the Apache
License 2.0. See LICENSE-readability.txt.
`) },
    { name: 'LICENSE.txt', data: fs.readFileSync(path.join(root, '..', 'LICENSE')) },
    { name: 'LICENSE-readability.txt', data: fs.readFileSync(readability) },
  );
}

fs.writeFileSync(zipPath, createZip(files));
console.log(`Packed ${files.length} files into ${path.basename(zipPath)}`);

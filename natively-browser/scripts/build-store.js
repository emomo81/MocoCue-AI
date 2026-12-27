// Packs dist/ for the Chrome Web Store: npm run build:store
//
// The package differs from the build you load yourself in two ways: it has no
// `key` (the store signs with its own), and it doesn't ask for every site up
// front (esbuild.config.mjs adds that for unpacked builds only). dist/ itself
// is not changed. Sourcemaps and empty legal placeholders are left out.
//
// The license doesn't allow offering a browser extension to other people
// without written permission from Natively AI Private Limited: see README.md.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createZip } from './zip.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ZIP_NAME = 'mococue-ai-companion-store.zip';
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
      delete manifest.key;
      manifest.host_permissions = (manifest.host_permissions ?? []).filter((h) => !DEV_BROAD_HOSTS.includes(h));
      data = Buffer.from(JSON.stringify(manifest, null, 2));
    }
    return { name, data };
  });

fs.writeFileSync(path.join(root, ZIP_NAME), createZip(files));
console.log(`Packed ${files.length} files into ${ZIP_NAME}`);

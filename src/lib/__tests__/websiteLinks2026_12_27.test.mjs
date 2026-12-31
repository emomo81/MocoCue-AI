// The app's links to MocoCue AI pages (src/config/website.ts), the pages they
// open (website/content), and the extension ID the app accepts.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ISSUES_URL, LATEST_RELEASE_URL, WEBSITE_URL, pageUrl } from '../../config/website.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const read = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8');
const PAGES = ['companion', 'contact', 'contribute', 'privacy', 'supported-apps', 'terms'];
const slug = (h) => h.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

describe('pageUrl', () => {
  test('opens the page on the site', () => {
    assert.equal(pageUrl('terms', 'x', 'https://example.com'), 'https://example.com/terms/#x');
  });
  test('every link is https, the only kind the app opens', () => {
    for (const url of [...PAGES.map((p) => pageUrl(p)), ISSUES_URL, LATEST_RELEASE_URL, WEBSITE_URL]) {
      assert.equal(new URL(url).protocol, 'https:', url);
    }
  });
});

describe('the pages', () => {
  test('no page or app link opens the code repository, and the license is on the site', () => {
    const repo = /github\.com\/emomo81\/MocoCue-AI(?!\/releases\/download\/)/;
    const files = [...fs.readdirSync(path.join(root, 'website', 'content')).map((f) => ['website', 'content', f]), ['website', 'src', 'site.js'], ['website', 'src', 'components', 'Footer.jsx'], ['website', 'src', 'pages', 'Home.jsx'], ['website', 'src', 'pages', 'Download.jsx'], ['src', 'config', 'website.ts'], ['src', 'components', 'AboutSection.tsx'], ['natively-browser', 'src', 'manifest.json']];
    for (const p of files) assert.doesNotMatch(read(...p), repo, p.join('/'));
    assert.match(read('website', 'content', 'license.md'), /^# Natively Personal Use Source License v1\.0/);
    assert.ok(read('website', 'src', 'components', 'Footer.jsx').includes("['License', '/license/']"));
  });
  test('each linked page has its text and its place on the site', () => {
    for (const page of PAGES) {
      assert.match(read('website', 'content', `${page}.md`), /^# .+\r?\n\r?\n\S/, page);
      assert.ok(read('website', page, 'index.html').includes(`data-page="${page}"`), page);
    }
  });
  test('links between pages lead to pages that exist', () => {
    const dir = path.join(root, 'website', 'content');
    for (const file of fs.readdirSync(dir)) {
      for (const [, target] of read('website', 'content', file).matchAll(/\]\((\.[^)#]+)/g)) {
        assert.ok(fs.existsSync(path.resolve(dir, target)), `${file} -> ${target}`);
      }
    }
  });
  test("the API settings link lands on the section about Natively's service", () => {
    const section = /pageUrl\('terms', '([^']+)'\)/.exec(read('src', 'components', 'settings', 'NativelyApiSettings.tsx'))[1];
    const headings = [...read('website', 'content', 'terms.md').matchAll(/^#{2,3} (.+)$/gm)].map((m) => slug(m[1].trim()));
    assert.ok(headings.includes(section), section);
  });
  test('the credit the license asks for is on the site and in the extension', () => {
    const credit = 'This project is based on Natively, originally developed by Natively AI Private Limited.';
    for (const p of [['website', 'src', 'components', 'Footer.jsx'], ['website', 'README.md'], ['natively-browser', 'README.md']]) {
      assert.ok(read(...p).includes(credit), p.join('/'));
    }
  });
});

test("the app accepts the ID that the extension's key gives it", () => {
  const { key } = JSON.parse(read('natively-browser', 'src', 'manifest.json'));
  const hex = crypto.createHash('sha256').update(Buffer.from(key, 'base64')).digest('hex').slice(0, 32);
  const id = [...hex].map((h) => String.fromCharCode(97 + parseInt(h, 16))).join('');
  assert.ok(read('electron', 'services', 'PhoneMirrorService.ts').includes(`DEV_EXTENSION_ID = '${id}'`), id);
});

// Settings > About identifies the MocoCue AI fork and its maintainer. Its links
// belong to the fork, not the upstream creator's social, affiliate or donation
// accounts. The upstream attribution required by LICENSE section 6 remains.
//
// Source contracts, as the sibling About suites are.
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(join(HERE, rel), 'utf8');
/** Strip comments so prose describing a behaviour can't satisfy a check. */
const live = (src) => src.replace(/\{\/\*[\s\S]*?\*\/\}/g, '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/[^\n]*/gm, '');

const RAW = read('../AboutSection.tsx');
const ABOUT = live(RAW);
const I18N = read('../../i18n.tsx');

describe('About: the MocoCue AI fork maintainer', () => {
    test('the fork and maintainer are identified without claiming upstream authorship', () => {
        assert.match(ABOUT, /const REPO_URL = 'https:\/\/github\.com\/emomo81\/MocoCue-AI';/);
        assert.match(RAW, /by Emmanuel G\. Momo · Mocodex Tech/);
        assert.match(ABOUT, /title="Emmanuel G\. Momo"/);
        assert.match(ABOUT, /t\('Maintainer'\)/);
        assert.match(RAW, /This project is based on Natively, originally developed by Natively AI Private Limited\./);
    });

    test('GitHub, issues and LinkedIn open through the shared external-link path', () => {
        assert.match(ABOUT, /actionButton\(t\('Star'\), REPO_URL,/);
        assert.match(ABOUT, /actionButton\(t\('Report'\), `\$\{REPO_URL\}\/issues`,/);
        assert.match(ABOUT, /actionButton\(t\('Follow'\), LINKEDIN_URL,/);
        assert.match(ABOUT, /const actionButton = [\s\S]*?onClick=\{\(\) => openLink\(url\)\}/);
        assert.match(ABOUT, /const openLink = [\s\S]*?window\.electronAPI\.openExternal\(url\)/);
    });

    test('the Website row appears only once the site has an https address', () => {
        assert.match(ABOUT, /WEBSITE_URL \? \[\{ title: t\('Website'\)[\s\S]*?actionButton\(t\('Visit'\), WEBSITE_URL,/);
        const [, value] = live(read('../../config/website.ts')).match(/WEBSITE_URL: string \| null = (.+);/);
        assert.match(value, /^(null|'https:\/\/[^'\/]+(\/[^'\/]+)*')$/);
    });

    test('the upstream creator identity and commercial links are not presented as the fork maintainer', () => {
        for (const value of ['evinProfile', 'Evin John', 'AFFILIATE_URL', 'DONATE_URL', 't.me/nativelyaichat', 'nativley-ai', 'evin@heynatively.com']) {
            assert.ok(!ABOUT.includes(value), `About must not contain ${value}`);
        }
    });

    test('the new interface strings have translations where the other About rows do', () => {
        for (const key of [
            'Maintainer',
            'Love MocoCue AI? Support the fork by starring the repo.',
            'Found a bug? Report it in the MocoCue AI fork.',
            'Follow Emmanuel’s work in data analytics and software development.',
            'A personal Mocodex Tech fork for reviewing meetings and practicing interviews.',
        ]) {
            assert.ok(I18N.includes(`'${key}':`), `ru has "${key}"`);
        }
    });
});

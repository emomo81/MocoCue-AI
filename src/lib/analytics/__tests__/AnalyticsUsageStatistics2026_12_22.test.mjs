// Google Analytics follows Settings > General > Advanced > Usage statistics.
//
// The switch stopped the funnel and the diagnostics but not gtag.js, which
// only knew about undetectable mode, so turning it off still sent app_opened,
// model_used and session_duration to Google.
//
// Behavioural, against a fake window/document. No platform branch: the switch
// means the same thing on macOS and Windows.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const OPT_OUT = 'ga-disable-G-494RMJ2G6E';
const on = async () => true;
const off = async () => false;

async function freshService() {
    const injected = [];
    const storage = new Map();
    globalThis.window = globalThis;
    globalThis.localStorage = { getItem: (k) => storage.get(k) ?? null, setItem: (k, v) => storage.set(k, String(v)) };
    globalThis.document = { createElement: () => ({}), head: { appendChild: (el) => injected.push(el.src) } };
    delete globalThis.gtag;
    delete globalThis.dataLayer;
    delete globalThis[OPT_OUT];
    const { analytics: svc } = await import(`../analytics.service.ts?${Math.random()}`);
    // The service's gtag pushes its arguments onto dataLayer.
    const events = () => (globalThis.dataLayer ?? []).filter((a) => a[0] === 'event').map((a) => a[1]);
    return { svc, injected, events };
}

test('switch off: gtag.js is never loaded and nothing is sent', async () => {
    const { svc, injected, events } = await freshService();
    assert.equal(await svc.startAnalytics(off, off), false);
    svc.trackAppOpen();
    svc.trackPdfExported();
    svc.trackAppClose();
    assert.deepEqual(injected, []);
    assert.deepEqual(events(), []);
    assert.equal(globalThis[OPT_OUT], true);
});

test('a switch that cannot be read keeps analytics off', async () => {
    const { svc, injected } = await freshService();
    assert.equal(await svc.startAnalytics(off, async () => { throw new Error('ipc down'); }), false);
    assert.equal(await svc.startAnalytics(off, undefined), false);
    assert.deepEqual(injected, []);
    assert.equal(globalThis[OPT_OUT], true);
});

test('turning it off mid-session stops every event; turning it on again resumes', async () => {
    const { svc, injected, events } = await freshService();
    assert.equal(await svc.startAnalytics(off, on), true);
    svc.trackPdfExported();
    svc.setUsageStatistics(false);
    svc.trackPdfExported();
    svc.trackAppClose();
    assert.deepEqual(events(), ['pdf_exported']);
    assert.equal(globalThis[OPT_OUT], true);

    svc.setUsageStatistics(true);
    svc.initAnalytics();
    svc.trackMeetingStarted();
    assert.deepEqual(events(), ['pdf_exported', 'meeting_started']);
    assert.equal(globalThis[OPT_OUT], false);
    assert.equal(injected.length, 1, 'the script is loaded once');
});

test('neither switch can undo the other', async () => {
    const { svc, injected } = await freshService();
    await svc.startAnalytics(on, off);
    svc.setUndetectable(false);
    svc.initAnalytics();
    assert.equal(globalThis[OPT_OUT], true, 'leaving undetectable does not override the switch');
    svc.setUndetectable(true);
    svc.setUsageStatistics(true);
    svc.initAnalytics();
    assert.equal(globalThis[OPT_OUT], true, 'the switch does not override undetectable');
    assert.deepEqual(injected, []);
});

test('a switch flipped off while the state is being read wins over the older answer', async () => {
    const { svc, injected } = await freshService();
    let answer;
    const starting = svc.startAnalytics(off, () => new Promise((r) => { answer = r; }));
    await new Promise((r) => setImmediate(r));
    svc.setUsageStatistics(false);
    answer(true);
    assert.equal(await starting, false);
    assert.deepEqual(injected, []);
});

test('App.tsx reads the switch at start and follows it; the bridge carries it', () => {
    const read = (p) => fs.readFileSync(new URL(p, import.meta.url), 'utf8');
    const app = read('../../../App.tsx');
    assert.match(app, /startAnalytics\(\s*window\.electronAPI\?\.getUndetectable,\s*window\.electronAPI\?\.getUsageStatistics,\s*\)/);
    assert.match(app, /onUsageStatisticsChanged\?\.\(\(enabled\) => \{\s*analytics\.setUsageStatistics\(enabled\);/);
    assert.match(app, /removeUsageStatisticsListener\?\.\(\);/);
    assert.match(read('../../../../electron/preload.ts'), /ipcRenderer\.on\('usage-statistics-changed', subscription\)/);
});

// scripts/lib/core-only-package.cjs: the explicit opt-in for an installer
// without premium/ and calendar sync.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const { takeCoreOnlyFlag, nativeModuleProblem } = require('../lib/core-only-package.cjs');
const packageApp = fs.readFileSync(fileURLToPath(new URL('../package-app.js', import.meta.url)), 'utf8');

function fakeRoot(t, artifacts) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'core only '));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'native-module'));
  for (const name of artifacts) fs.writeFileSync(path.join(root, 'native-module', name), 'x');
  return root;
}

test('the flag is off by default and never reaches electron-builder', () => {
  assert.deepEqual(takeCoreOnlyFlag(['--win', 'nsis']), { coreOnly: false, builderArgs: ['--win', 'nsis'] });
  assert.deepEqual(takeCoreOnlyFlag(['--core-only', '--win']), { coreOnly: true, builderArgs: ['--win'] });
});

test('Windows needs the x64 native module', (t) => {
  assert.match(nativeModuleProblem(fakeRoot(t, []), 'win32'), /win32-x64-msvc\.node.*build:native/);
  assert.equal(nativeModuleProblem(fakeRoot(t, ['index.win32-x64-msvc.node']), 'win32'), null);
});

test('macOS needs both the Intel and Apple Silicon native modules', (t) => {
  assert.match(nativeModuleProblem(fakeRoot(t, ['index.darwin-arm64.node']), 'darwin'), /missing index\.darwin-x64\.node\./);
  assert.equal(nativeModuleProblem(fakeRoot(t, ['index.darwin-arm64.node', 'index.darwin-x64.node']), 'darwin'), null);
});

test('other platforms are refused, not treated as macOS or Windows', (t) => {
  assert.match(nativeModuleProblem(fakeRoot(t, []), 'linux'), /not linux/);
});

test('package-app checks the native module before it touches package.json', () => {
  const at = packageApp.indexOf('nativeModuleProblem(path.join(__dirname');
  assert.ok(at > 0 && at < packageApp.indexOf('applyDisguiseProductName();'));
  assert.match(packageApp.slice(at, at + 300), /Refusing to package[\s\S]*?process\.exit\(1\)/);
});

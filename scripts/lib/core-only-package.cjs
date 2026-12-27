// `--core-only` for scripts/package-app.js: make an installer on purpose
// without the private premium/ code and calendar sync. Without the flag both
// still stop the build, so such an installer is never made by accident.
//
// The native module is never optional here: electron-builder packages happily
// without it, and native audio capture would then be missing from the app.
//
// Plain Node: the target platform is passed in, so both branches are testable
// from either host.

const fs = require('fs');
const path = require('path');

const CORE_ONLY_FLAG = '--core-only';

/** The compiled native modules each installer needs (package.json build.*.target arches). */
const NATIVE_ARTIFACTS = {
  darwin: ['index.darwin-x64.node', 'index.darwin-arm64.node'],
  win32: ['index.win32-x64-msvc.node'],
};

/** Split our own flag from the arguments meant for electron-builder. */
function takeCoreOnlyFlag(args) {
  return {
    coreOnly: args.includes(CORE_ONLY_FLAG),
    builderArgs: args.filter((arg) => arg !== CORE_ONLY_FLAG),
  };
}

/** Why a core-only installer would ship without native audio, or null. */
function nativeModuleProblem(rootDir, targetPlatform) {
  const expected = NATIVE_ARTIFACTS[targetPlatform];
  if (!expected) return `${CORE_ONLY_FLAG} supports macOS and Windows installers, not ${targetPlatform}.`;
  const missing = expected.filter((name) => !fs.existsSync(path.join(rootDir, 'native-module', name)));
  if (missing.length === 0) return null;
  return `native-module/ is missing ${missing.join(', ')}. Run \`npm run build:native\` first.`;
}

module.exports = { CORE_ONLY_FLAG, takeCoreOnlyFlag, nativeModuleProblem };

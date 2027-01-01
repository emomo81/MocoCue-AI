// MocoCue AI fork: the packaged app keeps its own profile folder. It must never
// open or migrate MocoCue AI's profile ("MocoCue AI", "corespeechd", "audiodg"), nor
// the folder of the separate app that is also called "MocoCue AI". Imported
// first in main.ts because several modules read userData at import time.
import { app } from 'electron';
import path from 'path';
import { migrateLegacyProfileFiles } from './legacyBrandMigration';

export const FORK_PROFILE_DIR_NAME = 'mococue-ai-desktop';

if (app.isPackaged) {
  const userData = path.join(app.getPath('appData'), FORK_PROFILE_DIR_NAME);
  app.setPath('userData', userData);
  // Builds before 3.4.0 named the profile files after the old brand. Rename
  // them here, before any module opens the database or the donation store.
  const moved = migrateLegacyProfileFiles(userData);
  if (moved.length > 0) console.log('[pinUserData] Adopted legacy profile files:', moved.join(', '));
}

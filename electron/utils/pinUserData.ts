// MocoCue AI fork: the packaged app keeps its own profile folder. It must never
// open or migrate MocoCue AI's profile ("MocoCue AI", "corespeechd", "audiodg"), nor
// the folder of the separate app that is also called "MocoCue AI". Imported
// first in main.ts because several modules read userData at import time.
import { app } from 'electron';
import path from 'path';

export const FORK_PROFILE_DIR_NAME = 'mococue-ai-desktop';

if (app.isPackaged) {
  app.setPath('userData', path.join(app.getPath('appData'), FORK_PROFILE_DIR_NAME));
}

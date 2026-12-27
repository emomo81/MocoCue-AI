// Which Firebase project MocoCue accounts live in. Copy the two values from the
// Firebase console: Project settings > General > Your apps > SDK setup.
//
// Both are public identifiers, not secrets: firebase/firestore.rules is what
// protects the data. Never put a service account key here.
//
// While either is empty, accounts are off and Settings shows nothing about them.

export interface FirebaseConfig {
  apiKey: string;
  projectId: string;
  /** Replaced only by tests and the local emulators. */
  authBase: string;
  tokenBase: string;
  firestoreBase: string;
}

const PROJECT = {
  apiKey: 'AIzaSyDvMP2VEPw6nCrSi1jAIHx0-IdAzjggWsk',
  projectId: 'mococue-ai',
};

export function firebaseConfig(isPackaged: boolean, env: NodeJS.ProcessEnv = process.env): FirebaseConfig | null {
  const live: FirebaseConfig = {
    ...PROJECT,
    authBase: 'https://identitytoolkit.googleapis.com/v1',
    tokenBase: 'https://securetoken.googleapis.com/v1',
    firestoreBase: 'https://firestore.googleapis.com/v1',
  };
  // Local emulators, development only: a packaged app never follows these.
  const auth = env.MOCOCUE_AUTH_EMULATOR;
  if (!isPackaged && auth) {
    return {
      apiKey: 'emulator',
      projectId: 'demo-mococue',
      authBase: `http://${auth}/identitytoolkit.googleapis.com/v1`,
      tokenBase: `http://${auth}/securetoken.googleapis.com/v1`,
      firestoreBase: `http://${env.MOCOCUE_FIRESTORE_EMULATOR || '127.0.0.1:8080'}/v1`,
    };
  }
  return live.apiKey && live.projectId ? live : null;
}


import * as admin from 'firebase-admin';

// This function initializes the Firebase Admin SDK. It's designed to run only once.
function initializeAdminApp() {
  // If the app is already initialized, we don't need to do anything.
  if (admin.apps.length > 0) {
    return admin.apps[0] as admin.app.App;
  }

  // When running on Google Cloud (like Firebase App Hosting), the SDK can
  // find the credentials automatically from the environment.
  try {
    const app = admin.initializeApp();
    return app;
  } catch (e) {
    console.warn('Admin SDK automatic initialization failed. Falling back to service account variable.', e);
  }
  
  // For local development, we'll use credentials from an environment variable.
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    try {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
      const app = admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
      });
      return app;
    } catch (parseError) {
      console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT JSON.', parseError);
      // We throw here because if the variable is set, it's intended to be used.
      throw new Error('Firebase Admin SDK could not be initialized due to invalid service account credentials.');
    }
  }

  // If we reach this point, no valid credentials could be found.
  throw new Error('Firebase Admin SDK could not be initialized. No credentials found.');
}

// Initialize the app when the module is first loaded.
const adminApp = initializeAdminApp();

// This function provides the initialized Firestore and Auth services.
export function getFirebaseAdmin() {
  return {
    firestore: admin.firestore(adminApp),
    auth: admin.auth(adminApp),
  };
}

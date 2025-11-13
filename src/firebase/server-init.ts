
import * as admin from 'firebase-admin';

let app: admin.app.App | null = null;

function initializeFirebaseAdmin() {
  if (admin.apps.length > 0) {
    app = admin.apps[0];
    return;
  }

  // When running in a Google Cloud environment, the SDK can automatically
  // discover the service account credentials.
  try {
    app = admin.initializeApp();
  } catch (e) {
    console.error('Could not initialize Firebase Admin SDK automatically.', e);
    // Fallback for local development or other environments
    // This requires a service account key file.
    if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        try {
            const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
            app = admin.initializeApp({
                credential: admin.credential.cert(serviceAccount),
            });
        } catch(parseError) {
            console.error('Error parsing FIREBASE_SERVICE_ACCOUNT JSON:', parseError);
        }
    } else {
        console.warn('FIREBASE_SERVICE_ACCOUNT environment variable not set. Firebase Admin SDK might not work locally.')
    }
  }
}

// Call initialization once when the module is loaded.
initializeFirebaseAdmin();

export function getFirebaseAdmin() {
  if (!app) {
    // This case should ideally not be hit if initialization is correct.
    initializeFirebaseAdmin();
    if (!app) {
        throw new Error('Firebase Admin SDK could not be initialized.');
    }
  }

  return {
    firestore: admin.firestore(),
    auth: admin.auth(),
  };
}

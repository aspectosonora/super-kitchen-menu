const { initializeApp, cert, getApps } = require("firebase-admin/app");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");
const { getAuth } = require("firebase-admin/auth");

function getDatabase() {
  if (!getApps().length) {
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    if (!raw) throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON no está configurada.");
    let serviceAccount;
    try {
      serviceAccount = JSON.parse(raw);
    } catch {
      throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON debe contener JSON válido.");
    }
    initializeApp({
      credential: cert(serviceAccount),
      projectId: serviceAccount.project_id || process.env.FIREBASE_PROJECT_ID
    });
  }
  return getFirestore();
}

function getFirebaseAuth() {
  getDatabase();
  return getAuth();
}

async function getCustomer(req, required = false) {
  const header = String(req.headers.authorization || "");
  const token = header.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) {
    if (required) throw new Error("AUTH_REQUIRED");
    return null;
  }
  try {
    return await getFirebaseAuth().verifyIdToken(token, true);
  } catch {
    throw new Error("AUTH_INVALID");
  }
}

module.exports = { getDatabase, getFirebaseAuth, getCustomer, Timestamp };

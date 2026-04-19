const admin = require('firebase-admin');

// Initialize Firebase Admin SDK (singleton pattern)
if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      // Replace escaped newlines that dotenv sometimes mangles
      privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    }),
  });
}

const db = admin.firestore();
const auth = admin.auth();

// ─── Firestore settings ───────────────────────────────────────────────────────
db.settings({ ignoreUndefinedProperties: true });

// ─── Collection references ────────────────────────────────────────────────────
const COLLECTIONS = {
  USERS: 'users',
  COLLEGES: 'colleges',
  ROUTES: 'routes',
  BOARDING_POINTS: 'boardingPoints',
  APPLICATIONS: 'applications',
  PAYMENTS: 'payments',
  COUNTERS: 'counters',
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

/**
 * Convert a Firestore DocumentSnapshot to a plain JS object with _id field.
 */
const docToObj = (doc) => {
  if (!doc.exists) return null;
  return { _id: doc.id, ...doc.data() };
};

/**
 * Convert a Firestore QuerySnapshot to an array of plain objects.
 */
const snapToArr = (snapshot) => snapshot.docs.map(docToObj);

/**
 * Atomically increment a counter and return the new value.
 * Used to generate sequential application numbers.
 */
const getNextSequence = async (name) => {
  const ref = db.collection(COLLECTIONS.COUNTERS).doc(name);
  const result = await db.runTransaction(async (tx) => {
    const doc = await tx.get(ref);
    const current = doc.exists ? doc.data().value : 0;
    const next = current + 1;
    tx.set(ref, { value: next }, { merge: true });
    return next;
  });
  return result;
};

/**
 * Build an application number like VT-2024-00001.
 */
const generateApplicationNumber = async () => {
  const seq = await getNextSequence('applications');
  const year = new Date().getFullYear();
  return `VT-${year}-${String(seq).padStart(5, '0')}`;
};

/**
 * Server timestamp shorthand.
 */
const now = () => admin.firestore.FieldValue.serverTimestamp();

/**
 * Firestore increment helper.
 */
const increment = (n) => admin.firestore.FieldValue.increment(n);

module.exports = {
  admin,
  db,
  auth,
  COLLECTIONS,
  docToObj,
  snapToArr,
  getNextSequence,
  generateApplicationNumber,
  now,
  increment,
};

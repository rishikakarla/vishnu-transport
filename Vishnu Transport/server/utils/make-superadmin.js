/**
 * Promote any existing user to superadmin.
 * Run: node utils/make-superadmin.js <email>
 * Example: node utils/make-superadmin.js john@example.com
 */
require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });

const { auth, db, COLLECTIONS, now } = require('../config/firebase');

const run = async () => {
  const email = process.argv[2];
  if (!email) {
    console.error('Usage: node utils/make-superadmin.js <email>');
    process.exit(1);
  }

  // 1. Look up Firebase Auth user by email
  const fbUser = await auth.getUserByEmail(email);
  const uid = fbUser.uid;
  console.log(`Found Firebase user: ${uid}`);

  // 2. Update Firestore profile role
  await db.collection(COLLECTIONS.USERS).doc(uid).update({
    role: 'superadmin',
    updatedAt: now(),
  });
  console.log('Firestore role → superadmin');

  // 3. Update custom claims (what the JWT token carries)
  await auth.setCustomUserClaims(uid, { role: 'superadmin' });
  console.log('Custom claims → superadmin');

  console.log(`\n✅  Done! ${email} is now a Super Admin.`);
  console.log('   Ask the user to sign out and sign back in to get the updated token.');
  process.exit(0);
};

run().catch((err) => {
  console.error('Error:', err.message);
  process.exit(1);
});

const { auth, db, COLLECTIONS, docToObj, now } = require('../config/firebase');

/**
 * Verify Firebase ID Token from Authorization header.
 * Attaches decoded token + Firestore user profile to req.user.
 * Role is read from Firestore (single source of truth).
 */
const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Not authorized — no token provided' });
    }

    const idToken = header.split('Bearer ')[1];

    // Verify the Firebase ID token
    let decoded;
    try {
      decoded = await auth.verifyIdToken(idToken);
    } catch (err) {
      const msg = err.code === 'auth/id-token-expired'
        ? 'Session expired, please login again'
        : 'Invalid authentication token';
      return res.status(401).json({ success: false, message: msg });
    }

    // Fetch user profile from Firestore
    let userDoc = await db.collection(COLLECTIONS.USERS).doc(decoded.uid).get();

    // Auto-provision profile for first-time Google sign-in users
    if (!userDoc.exists) {
      const isGoogle = decoded.firebase?.sign_in_provider === 'google.com';
      if (!isGoogle) {
        return res.status(401).json({ success: false, message: 'User profile not found' });
      }

      const firebaseUser = await auth.getUser(decoded.uid);
      const profile = {
        name:      firebaseUser.displayName || decoded.email.split('@')[0],
        email:     firebaseUser.email,
        phone:     '',
        role:      'student',
        isActive:  true,
        createdAt: now(),
        updatedAt: now(),
      };

      await db.collection(COLLECTIONS.USERS).doc(decoded.uid).set(profile);
      await auth.setCustomUserClaims(decoded.uid, { role: 'student' });

      // Re-fetch so userDoc is populated
      userDoc = await db.collection(COLLECTIONS.USERS).doc(decoded.uid).get();
    }

    const userProfile = docToObj(userDoc);

    if (!userProfile.isActive) {
      return res.status(403).json({ success: false, message: 'Your account has been deactivated. Contact admin.' });
    }

    // Attach to request
    req.user = {
      uid: decoded.uid,
      email: decoded.email,
      ...userProfile,
      _id: decoded.uid, // alias for backward compat with controllers
    };

    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ success: false, message: 'Authentication error' });
  }
};

module.exports = { protect };

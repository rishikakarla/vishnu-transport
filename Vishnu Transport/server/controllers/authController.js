const { auth, db, COLLECTIONS, docToObj, now } = require('../config/firebase');

/**
 * POST /api/auth/register
 * Called by the frontend AFTER Firebase Auth creates the user.
 * Creates the Firestore user profile and sets custom claims.
 */
const register = async (req, res) => {
  try {
    const { uid, name, phone } = req.body;

    if (!uid || !name) {
      return res.status(400).json({ success: false, message: 'uid and name are required' });
    }

    // Check if profile already exists (idempotent)
    const existing = await db.collection(COLLECTIONS.USERS).doc(uid).get();
    if (existing.exists) {
      return res.json({ success: true, message: 'Profile already exists', user: docToObj(existing) });
    }

    // Fetch email from Firebase Auth record
    const firebaseUser = await auth.getUser(uid);

    const profile = {
      name: name.trim(),
      email: firebaseUser.email,
      phone: phone?.trim() || '',
      role: 'student',
      isActive: true,
      createdAt: now(),
      updatedAt: now(),
    };

    await db.collection(COLLECTIONS.USERS).doc(uid).set(profile);

    // Set custom claims so the frontend token carries the role
    await auth.setCustomUserClaims(uid, { role: 'student' });

    res.status(201).json({
      success: true,
      message: 'Profile created. Please sign in again to refresh your token.',
      user: { _id: uid, ...profile },
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * GET /api/auth/me
 * Returns the current user's Firestore profile.
 */
const getMe = async (req, res) => {
  try {
    res.json({
      success: true,
      user: req.user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

/**
 * PUT /api/auth/profile
 * Update the logged-in user's profile (name, phone).
 */
const updateProfile = async (req, res) => {
  try {
    const { name, phone } = req.body;
    const updates = { updatedAt: now() };
    if (name) updates.name = name.trim();
    if (phone !== undefined) updates.phone = phone.trim();

    await db.collection(COLLECTIONS.USERS).doc(req.user.uid).update(updates);

    // Also update display name in Firebase Auth
    if (name) {
      await auth.updateUser(req.user.uid, { displayName: name.trim() });
    }

    res.json({ success: true, message: 'Profile updated successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { register, getMe, updateProfile };

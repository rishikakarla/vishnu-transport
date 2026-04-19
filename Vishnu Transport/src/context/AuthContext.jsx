import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  updateProfile as fbUpdateProfile,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { authAPI } from '../api/axios';
import toast from 'react-hot-toast';

const AuthContext = createContext(null);

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);      // Firestore profile + uid
  const [firebaseUser, setFirebaseUser] = useState(null); // raw Firebase user
  const [loading, setLoading] = useState(true);

  // ── Listen to Firebase Auth state ─────────────────────────────────────────
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);

      if (fbUser) {
        try {
          // Force-refresh to pick up any custom claims set after last login
          await fbUser.getIdToken(/* forceRefresh */ true);
          const { data } = await authAPI.getMe();
          setUser(data.user);
        } catch {
          // Profile might not exist yet (first-time register flow)
          setUser(null);
        }
      } else {
        setUser(null);
      }

      setLoading(false);
    });

    return unsub;
  }, []);

  // ── Login ─────────────────────────────────────────────────────────────────
  const login = useCallback(async (email, password) => {
    const cred = await signInWithEmailAndPassword(auth, email, password);

    // Force-refresh so custom claims (role) are included in the token
    await cred.user.getIdToken(true);

    const { data } = await authAPI.getMe();
    setUser(data.user);
    setFirebaseUser(cred.user);
    toast.success(`Welcome back, ${data.user.name}!`);
    return data.user;
  }, []);

  // ── Register (student self-sign-up) ────────────────────────────────────────
  const register = useCallback(async ({ name, email, password, phone }) => {
    // 1. Create Firebase Auth account
    const cred = await createUserWithEmailAndPassword(auth, email, password);

    // 2. Set display name on Auth profile
    await fbUpdateProfile(cred.user, { displayName: name });

    // 3. POST to backend — creates Firestore profile + sets custom claims
    await authAPI.register({ uid: cred.user.uid, name, phone });

    // 4. Force-refresh token so claims are active immediately
    await cred.user.getIdToken(true);

    // 5. Fetch full profile
    const meRes = await authAPI.getMe();
    setUser(meRes.data.user);
    setFirebaseUser(cred.user);

    toast.success('Account created successfully!');
    return meRes.data.user;
  }, []);

  // ── Google Sign-In ────────────────────────────────────────────────────────
  const loginWithGoogle = useCallback(async () => {
    const cred = await signInWithPopup(auth, googleProvider);

    // Force-refresh to pick up custom claims (role) immediately
    await cred.user.getIdToken(true);

    // Backend upserts the Firestore profile if it doesn't exist yet
    // (Google sign-in can be first-time or returning user)
    const { data } = await authAPI.getMe();
    setUser(data.user);
    setFirebaseUser(cred.user);
    toast.success(`Welcome, ${data.user.name}!`);
    return data.user;
  }, []);

  // ── Logout ────────────────────────────────────────────────────────────────
  const logout = useCallback(async () => {
    await signOut(auth);
    setUser(null);
    setFirebaseUser(null);
    toast.success('Logged out successfully');
  }, []);

  // ── Update local user state (after profile edits) ─────────────────────────
  const updateUser = useCallback((updated) => {
    setUser((prev) => ({ ...prev, ...updated }));
  }, []);

  // ── Role helpers ──────────────────────────────────────────────────────────
  const isStudent    = user?.role === 'student';
  const isCoordinator = user?.role === 'coordinator';
  const isAccounts   = user?.role === 'accounts';
  const isIncharge   = user?.role === 'incharge';
  const isSuperAdmin = user?.role === 'superadmin';
  const isAdmin      = ['coordinator', 'accounts', 'incharge', 'superadmin'].includes(user?.role);

  return (
    <AuthContext.Provider value={{
      user, firebaseUser, loading,
      login, loginWithGoogle, register, logout, updateUser,
      isStudent, isCoordinator, isAccounts, isIncharge, isSuperAdmin, isAdmin,
    }}>
      {children}
    </AuthContext.Provider>
  );
};

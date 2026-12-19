// Integrasi Firebase Authentication & Cloud Firestore untuk Pasraman Aksara Bali
// Mendukung Google Sign-In, Email/Password, Sinkronisasi Cloud, dan Penghapusan Akun Sesuai Kebijakan Google Play

import { initializeApp, getApps, deleteApp } from 'firebase/app';
import { Capacitor } from '@capacitor/core';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithCredential,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
  deleteUser
} from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, deleteDoc } from 'firebase/firestore';

const CUSTOM_CONFIG_KEY = 'aksara_bali_custom_firebase_config_v1';

// Ambil konfigurasi dari Environment Variables (.env) atau dari localStorage (setting langsung)
export function getFirebaseConfig() {
  try {
    const custom = localStorage.getItem(CUSTOM_CONFIG_KEY);
    if (custom) {
      const parsed = JSON.parse(custom);
      if (parsed.apiKey && parsed.projectId) {
        return {
          ...parsed,
          webClientId: parsed.webClientId || import.meta.env.VITE_GOOGLE_WEB_CLIENT_ID || ''
        };
      }
    }
  } catch {
    // Abaikan jika parsing gagal
  }

  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
    webClientId: import.meta.env.VITE_GOOGLE_WEB_CLIENT_ID || ''
  };
}

// Inisialisasi Firebase App
let firebaseApp = null;
let firebaseAuth = null;
let firebaseDb = null;
let cachedConfigHash = null;

function resetCachedFirebaseApp() {
  const prevApp = firebaseApp;
  firebaseApp = null;
  firebaseAuth = null;
  firebaseDb = null;
  cachedConfigHash = null;
  if (prevApp) {
    Promise.resolve(deleteApp(prevApp)).catch(() => {});
  }
}

export function saveCustomFirebaseConfig(config) {
  try {
    if (config) {
      localStorage.setItem(CUSTOM_CONFIG_KEY, JSON.stringify(config));
    } else {
      localStorage.removeItem(CUSTOM_CONFIG_KEY);
    }
  } catch {
    // Storage fallback
  }
  resetCachedFirebaseApp();
}

export function isFirebaseConfigured() {
  const cfg = getFirebaseConfig();
  return Boolean(cfg.apiKey && cfg.projectId && cfg.apiKey.length > 10);
}

// Generate hash sederhana dari config untuk deteksi perubahan
function getConfigHash(config) {
  return `${config.apiKey}_${config.projectId}_${config.appId}`;
}

export function getFirebaseInstances() {
  if (!isFirebaseConfigured()) {
    return { app: null, auth: null, db: null, isReady: false };
  }

  try {
    const config = getFirebaseConfig();
    const currentConfigHash = getConfigHash(config);
    const appName = `pasraman_${currentConfigHash}`;

    // Re-initialize jika config berubah
    if (firebaseApp && cachedConfigHash !== currentConfigHash) {
      resetCachedFirebaseApp();
    }

    if (!firebaseApp) {
      const existingApp = getApps().find((a) => a.name === appName);
      firebaseApp = existingApp || initializeApp(config, appName);
      firebaseAuth = getAuth(firebaseApp);
      firebaseDb = getFirestore(firebaseApp);
      cachedConfigHash = currentConfigHash;
    }
    return { app: firebaseApp, auth: firebaseAuth, db: firebaseDb, isReady: true };
  } catch (err) {
    console.warn('[Firebase] Gagal inisialisasi:', err.message);
    return { app: null, auth: null, db: null, isReady: false, error: err.message };
  }
}

function isElectronFileOrigin() {
  return typeof window !== 'undefined' && window.location?.protocol === 'file:';
}

// -------------------------------------------------------------
// 1. Google Sign-In Nyata (Native Capacitor / Web OAuth Popup)
// -------------------------------------------------------------
export async function signInWithGoogleReal() {
  const { auth, db, isReady } = getFirebaseInstances();
  if (!isReady || !auth) {
    throw new Error(
      'Firebase durung kakonfigurasi. Durusang pasang kredensial Firebase ring file .env utawi menu setelan.'
    );
  }

  let result;
  if (Capacitor.isNativePlatform()) {
    const config = getFirebaseConfig();
    if (!config.webClientId) {
      throw new Error(
        'Google Web Client ID (VITE_GOOGLE_WEB_CLIENT_ID) durung kapasang. Durusang dagingin Web Client ID saking Firebase Console ring file .env utawi menu Setelan Cloud Firebase.'
      );
    }
    const { SocialLogin } = await import('@capgo/capacitor-social-login');
    await SocialLogin.initialize({
      google: {
        webClientId: config.webClientId
      }
    });
    const nativeRes = await SocialLogin.login({
      provider: 'google',
      options: {
        scopes: ['email', 'profile']
      }
    });
    const idToken = nativeRes?.result?.idToken;
    if (!idToken) {
      throw new Error('Gagal ngamolihang token Google saking perangkat mobile.');
    }
    const credential = GoogleAuthProvider.credential(idToken);
    result = await signInWithCredential(auth, credential);
  } else if (isElectronFileOrigin()) {
    throw new Error(
      'Google Sign-In popup nenten kadukung ring mode desktop offline (file://). Durusang ngranjing nganggen Email & Kruna Sandi, utawi bukak versi Web / Aplikasi Mobile.'
    );
  } else {
    const provider = new GoogleAuthProvider();
    provider.addScope('profile');
    provider.addScope('email');
    provider.setCustomParameters({ prompt: 'select_account' });
    result = await signInWithPopup(auth, provider);
  }

  const user = result.user;

  // Format profil aplikasi
  const appUser = {
    id: user.uid,
    name: user.displayName || 'Semeton Google',
    email: user.email || '',
    avatar: user.photoURL || '🌺',
    avatarType: user.photoURL ? 'image' : 'emoji',
    provider: 'google',
    providerName: 'Google Account',
    isVerified: user.emailVerified || true,
    lastSyncedAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WITA'
  };

  // Sinkronkan dokumen profil ke Firestore jika tersedia
  if (db) {
    try {
      const userRef = doc(db, 'pasraman_users', user.uid);
      await setDoc(userRef, {
        uid: user.uid,
        name: appUser.name,
        email: appUser.email,
        photoURL: user.photoURL || '',
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (e) {
      console.warn('[Firestore] Gagal menyimpan metadata pengguna:', e);
    }
  }

  return appUser;
}

// -------------------------------------------------------------
// 2. Email & Kruna Sandi (Login & Register Nyata)
// -------------------------------------------------------------
export async function registerWithEmailReal(name, email, password, avatar = '🌺') {
  const { auth, db, isReady } = getFirebaseInstances();
  if (!isReady || !auth) {
    throw new Error('Firebase durung kakonfigurasi. Mangkin ngunggahang mode lokal.');
  }

  const res = await createUserWithEmailAndPassword(auth, email, password);
  const user = res.user;

  if (name) {
    await updateProfile(user, { displayName: name });
  }

  const appUser = {
    id: user.uid,
    name: name || user.email?.split('@')[0] || 'Semeton Pasraman',
    email: user.email || '',
    avatar: avatar || '🌺',
    avatarType: 'emoji',
    provider: 'email',
    providerName: 'Firebase Email',
    isVerified: user.emailVerified,
    lastSyncedAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WITA'
  };

  if (db) {
    try {
      await setDoc(doc(db, 'pasraman_users', user.uid), {
        uid: user.uid,
        name: appUser.name,
        email: appUser.email,
        avatar: appUser.avatar,
        createdAt: new Date().toISOString()
      }, { merge: true });
    } catch (e) {
      console.warn('[Firestore] Gagal menyimpan pengguna baru:', e);
    }
  }

  return appUser;
}

export async function loginWithEmailReal(email, password) {
  const { auth, isReady } = getFirebaseInstances();
  if (!isReady || !auth) {
    throw new Error('Firebase durung kakonfigurasi.');
  }

  const res = await signInWithEmailAndPassword(auth, email, password);
  const user = res.user;

  return {
    id: user.uid,
    name: user.displayName || user.email?.split('@')[0] || 'Semeton Pasraman',
    email: user.email || '',
    avatar: user.photoURL || '🌺',
    avatarType: user.photoURL ? 'image' : 'emoji',
    provider: 'email',
    providerName: 'Firebase Email',
    isVerified: user.emailVerified,
    lastSyncedAt: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WITA'
  };
}

// -------------------------------------------------------------
// 3. Logout Nyata
// -------------------------------------------------------------
export async function logoutFromFirebase() {
  if (Capacitor.isNativePlatform()) {
    try {
      const { SocialLogin } = await import('@capgo/capacitor-social-login');
      await SocialLogin.logout({ provider: 'google' });
    } catch {
      // Abaikan jika tidak ada sesi Google native aktif
    }
  }
  const { auth } = getFirebaseInstances();
  if (auth && auth.currentUser) {
    await signOut(auth);
  }
}

// -------------------------------------------------------------
// 4. Sinkronisasi Data Kemajuan Belajar ke Cloud Firestore
// -------------------------------------------------------------
export async function syncProgressToFirestore(userId, progressData) {
  const { db, isReady } = getFirebaseInstances();
  if (!isReady || !db || !userId) return false;

  try {
    const progressRef = doc(db, 'pasraman_progress', userId);
    await setDoc(progressRef, {
      ...progressData,
      lastSyncedAt: new Date().toISOString()
    }, { merge: true });
    return true;
  } catch (err) {
    console.warn('[Firestore Sync] Gagal menyinkronkan data:', err);
    return false;
  }
}

export async function loadProgressFromFirestore(userId) {
  const { db, isReady } = getFirebaseInstances();
  if (!isReady || !db || !userId) return null;

  try {
    const progressRef = doc(db, 'pasraman_progress', userId);
    const snap = await getDoc(progressRef);
    if (snap.exists()) {
      return snap.data();
    }
    return null;
  } catch (err) {
    console.warn('[Firestore Load] Gagal memuat data cloud:', err);
    return null;
  }
}

// -------------------------------------------------------------
// 5. Google Play Compliance: Penghapusan Akun & Data (Account Deletion)
// Google Play Store mewajibkan tombol hapus akun langsung di dalam aplikasi
// -------------------------------------------------------------
export async function deleteUserAccountReal(userId) {
  const { auth, db } = getFirebaseInstances();

  // 1. Hapus dokumen data pengguna di Firestore jika ada
  if (db && userId) {
    try {
      await deleteDoc(doc(db, 'pasraman_progress', userId));
      await deleteDoc(doc(db, 'pasraman_users', userId));
    } catch (e) {
      console.warn('[Firestore Delete] Gagal menghapus dokumen:', e);
    }
  }

  // 2. Hapus kredensial pengguna di Firebase Auth
  if (auth && auth.currentUser) {
    try {
      await deleteUser(auth.currentUser);
    } catch (authErr) {
      console.warn('[Auth Delete] Sesi membutuhkan login ulang untuk menghapus akun:', authErr);
      throw new Error('Mangda prasida ngapus akun, durusang ngranjing malih mangda terverifikasi.');
    }
  }

  return true;
}

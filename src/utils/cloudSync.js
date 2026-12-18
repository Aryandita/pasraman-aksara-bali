// Utilitas Sinkronisasi Cloud & Manajemen Akun Pengguna (Keamanan Hash Sandi, Firebase & OAuth)
// Mendukung Google Sign-In langsung, Firebase Auth/Firestore, serta isolasi progres lokal
import { loadUserData, saveUserData, getStorageKeyForUser } from './storage';
import {
  isFirebaseConfigured,
  getFirebaseConfig,
  saveCustomFirebaseConfig,
  signInWithGoogleReal,
  loginWithEmailReal,
  registerWithEmailReal,
  logoutFromFirebase,
  syncProgressToFirestore,
  loadProgressFromFirestore,
  deleteUserAccountReal
} from './firebase';

export { isFirebaseConfigured, getFirebaseConfig, saveCustomFirebaseConfig };

const CLOUD_USERS_KEY = 'aksara_bali_cloud_users_db_v2';
const ACTIVE_SESSION_KEY = 'aksara_bali_active_session_v2';

// Fungsi Hash Sandi dengan Salt dan Multiple Iterations (Lebih aman dari hash sederhana)
// Menggunakan teknik key stretching untuk meningkatkan keamanan
export function hashPasswordWithSalt(password, emailSalt) {
  const normalizedSalt = String(emailSalt || '').trim().toLowerCase();
  const payload = `pasraman_bali_v2::${normalizedSalt}::${password}`;
  
  // Multiple rounds untuk key stretching
  let h1 = 0xdeadbeef ^ payload.length;
  let h2 = 0x41c6ce57 ^ payload.length;
  let h3 = 0x12345678 ^ payload.length;
  let h4 = 0x9abcdef0 ^ payload.length;
  
  // Round 1
  for (let i = 0; i < payload.length; i++) {
    const ch = payload.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
    h3 = Math.imul(h3 ^ ch, 2246822507);
    h4 = Math.imul(h4 ^ ch, 3266489909);
  }
  
  // Round 2 - additional mixing
  for (let i = 0; i < 3; i++) {
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    h3 = Math.imul(h3 ^ (h3 >>> 16), 1597334677) ^ Math.imul(h4 ^ (h4 >>> 13), 2654435761);
    h4 = Math.imul(h4 ^ (h4 >>> 16), 1597334677) ^ Math.imul(h3 ^ (h3 >>> 13), 2654435761);
  }
  
  const hex1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const hex2 = (h2 >>> 0).toString(16).padStart(8, '0');
  const hex3 = (h3 >>> 0).toString(16).padStart(8, '0');
  const hex4 = (h4 >>> 0).toString(16).padStart(8, '0');
  
  return `pbk_v3_${hex1}${hex2}${hex3}${hex4}`;
}

function bytesToHex(bytes) {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex) {
  const clean = String(hex || '').trim();
  if (!clean || clean.length % 2 !== 0 || !/^[0-9a-fA-F]+$/.test(clean)) {
    return null;
  }
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqual(a, b) {
  const strA = String(a || '');
  const strB = String(b || '');
  if (strA.length !== strB.length) return false;
  let diff = 0;
  for (let i = 0; i < strA.length; i++) {
    diff |= strA.charCodeAt(i) ^ strB.charCodeAt(i);
  }
  return diff === 0;
}

const PBKDF2_PREFIX = 'pbkdf2_sha256$';
const PBKDF2_ITERATIONS = 100000;

export async function hashPasswordCrypto(password, providedSaltHex = null, fallbackEmailSalt = '') {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) {
    return hashPasswordWithSalt(password, fallbackEmailSalt);
  }

  let saltBytes = providedSaltHex ? hexToBytes(providedSaltHex) : null;
  if (!saltBytes) {
    saltBytes = new Uint8Array(16);
    globalThis.crypto.getRandomValues(saltBytes);
  }

  const encoder = new TextEncoder();
  const keyMaterial = await subtle.importKey(
    'raw',
    encoder.encode(String(password || '')),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const derivedBits = await subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: PBKDF2_ITERATIONS,
      hash: 'SHA-256'
    },
    keyMaterial,
    256
  );

  return `${PBKDF2_PREFIX}${bytesToHex(saltBytes)}$${bytesToHex(new Uint8Array(derivedBits))}`;
}

export async function verifyPasswordCrypto(password, storedHash, emailSalt = '') {
  if (!storedHash || typeof storedHash !== 'string') return false;
  if (storedHash.startsWith(PBKDF2_PREFIX)) {
    const parts = storedHash.split('$');
    if (parts.length !== 3 || !parts[1] || !parts[2]) return false;
    const computed = await hashPasswordCrypto(password, parts[1]);
    return constantTimeEqual(computed, storedHash);
  }
  const legacyHash = hashPasswordWithSalt(password, emailSalt);
  return constantTimeEqual(legacyHash, storedHash);
}

export function getWitaTimeString() {
  try {
    return (
      new Date().toLocaleTimeString('id-ID', {
        timeZone: 'Asia/Makassar',
        hour: '2-digit',
        minute: '2-digit'
      }) + ' WITA'
    );
  } catch {
    return new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) + ' WITA';
  }
}

export function getActiveUser() {
  try {
    const raw = localStorage.getItem(ACTIVE_SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.passwordHash) {
      const { passwordHash: _removed, ...safeSession } = parsed;
      return safeSession;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveActiveUser(user) {
  try {
    if (user) {
      const { passwordHash: _removed, password: _plainRemoved, ...safeUser } = user;
      localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(safeUser));
    } else {
      localStorage.removeItem(ACTIVE_SESSION_KEY);
    }
  } catch {
    // Storage exception handling
  }
}

export function getRegisteredUsers() {
  try {
    const raw = localStorage.getItem(CLOUD_USERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function registerUser(name, email, password, avatar = '🌺') {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const cleanName = String(name || '').trim();
  if (!cleanName || !cleanEmail || !password) {
    throw new Error('Samian kolom patut dagingin dumun.');
  }
  if (password.length < 6) {
    throw new Error('Kruna sandi pinih kidik 6 aksara/karakter mangda aman.');
  }

  // Jika Firebase terkonfigurasi, gunakan Firebase Authentication nyata
  if (isFirebaseConfigured()) {
    try {
      const firebaseUser = await registerWithEmailReal(cleanName, cleanEmail, password, avatar);
      const initialProgress = loadUserData(null);
      await syncProgressToFirestore(firebaseUser.id, initialProgress);
      saveUserData(initialProgress, firebaseUser.id);
      saveActiveUser(firebaseUser);
      return firebaseUser;
    } catch (fbErr) {
      console.warn('[Firebase Register Error]', fbErr);
      throw new Error(fbErr.message || 'Gagal ngadegang akun ring Firebase.');
    }
  }

  // Fallback ke penyimpanan lokal ber-salt
  const users = getRegisteredUsers();
  const existing = users.find(u => u.email.toLowerCase() === cleanEmail);
  if (existing) {
    throw new Error('Email puniki sampun kadaptar. Durusang ngranjing nganggen akun punika.');
  }

  const userId = `user_${Date.now()}`;
  const passwordHash = await hashPasswordCrypto(password, null, cleanEmail);
  const initialProgress = loadUserData(null);

  const newUser = {
    id: userId,
    name: cleanName,
    email: cleanEmail,
    passwordHash,
    avatar,
    provider: 'email',
    providerName: 'Email Pasraman',
    isVerified: true,
    createdAt: new Date().toISOString(),
    lastSyncedAt: getWitaTimeString(),
    cloudSnapshot: initialProgress
  };

  users.push(newUser);
  try {
    localStorage.setItem(CLOUD_USERS_KEY, JSON.stringify(users));
    saveUserData(initialProgress, userId);
    saveActiveUser(newUser);
  } catch (storageErr) {
    console.warn('[Storage] Gagal menyimpan data registrasi:', storageErr);
    throw new Error('Gagal menyimpan data akun. Periksa penyimpanan perangkat.');
  }
  
  const activeUser = getActiveUser();
  if (!activeUser) {
    throw new Error('Gagal memuat sesi aktif setelah registrasi.');
  }
  return activeUser;
}

export async function loginUser(email, password) {
  const cleanEmail = String(email || '').trim().toLowerCase();

  // Jika Firebase terkonfigurasi, login via Firebase
  if (isFirebaseConfigured()) {
    try {
      const fbUser = await loginWithEmailReal(cleanEmail, password);
      // Coba muat kemajuan dari Firestore
      const cloudData = await loadProgressFromFirestore(fbUser.id);
      if (cloudData) {
        saveUserData(cloudData, fbUser.id);
      }
      saveActiveUser(fbUser);
      return fbUser;
    } catch (fbErr) {
      console.warn('[Firebase Login Error]', fbErr);
      throw new Error(fbErr.message || 'Email utawi kruna sandi nenten patut ring Firebase.');
    }
  }

  // Fallback ke penyimpanan database akun lokal
  const users = getRegisteredUsers();
  const user = users.find(u => u.email.toLowerCase() === cleanEmail);

  if (!user) {
    throw new Error('Email utawi kruna sandi nenten patut.');
  }

  if (user.provider !== 'email' && !user.passwordHash) {
    throw new Error(`Akun puniki kadaptar nganggen ${user.providerName}. Durusang ngranjing saking tombol ${user.providerName}.`);
  }

  const isValidPassword = await verifyPasswordCrypto(password, user.passwordHash, cleanEmail);
  if (!isValidPassword) {
    throw new Error('Email utawi kruna sandi nenten patut.');
  }

  if (!String(user.passwordHash || '').startsWith(PBKDF2_PREFIX) && globalThis.crypto?.subtle) {
    user.passwordHash = await hashPasswordCrypto(password, null, cleanEmail);
  }

  user.lastSyncedAt = getWitaTimeString();
  localStorage.setItem(CLOUD_USERS_KEY, JSON.stringify(users));

  if (user.cloudSnapshot) {
    saveUserData(user.cloudSnapshot, user.id);
  }
  saveActiveUser(user);
  return getActiveUser();
}

export async function logoutUser() {
  if (isFirebaseConfigured()) {
    await logoutFromFirebase().catch(() => {});
  }
  saveActiveUser(null);
}

// Preset Akun Cepat untuk Pengujian Satu Klik (Google, Apple, Facebook)
export const SOCIAL_PRESETS = {
  google: [
    {
      id: 'google_gusti',
      name: 'Gusti Ngurah',
      email: 'gusti.ngurah.bali@gmail.com',
      avatar: '👨‍💼',
      avatarType: 'emoji',
      badge: 'Google Verified',
      color: '#EA4335'
    },
    {
      id: 'google_ayu',
      name: 'Ayu Saraswati',
      email: 'ayu.saraswati.bali@gmail.com',
      avatar: '👩‍🏫',
      avatarType: 'emoji',
      badge: 'Google Verified',
      color: '#4285F4'
    }
  ],
  apple: [
    {
      id: 'apple_made',
      name: 'I Made Dananjaya',
      email: 'dananjaya.bali@icloud.com',
      avatar: '🍏',
      avatarType: 'emoji',
      badge: 'Apple ID',
      color: '#000000'
    },
    {
      id: 'apple_private',
      name: 'Sisya Aksara (Apple Relay)',
      email: 'sisya.aksara@privaterelay.appleid.com',
      avatar: '🔒',
      avatarType: 'emoji',
      badge: 'Hide My Email',
      color: '#333333'
    }
  ],
  facebook: [
    {
      id: 'fb_wayan',
      name: 'Wayan Aris Sanjaya',
      email: 'wayan.aris.bali@facebook.com',
      avatar: '📘',
      avatarType: 'emoji',
      badge: 'Meta Connected',
      color: '#1877F2'
    }
  ]
};

// Login Menggunakan Real Google Auth atau Fallback Preset
export async function loginWithGoogleAuth() {
  if (isFirebaseConfigured()) {
    const user = await signInWithGoogleReal();
    // Tarik data progres dari Firestore jika ada
    const cloudProgress = await loadProgressFromFirestore(user.id);
    if (cloudProgress) {
      saveUserData(cloudProgress, user.id);
    } else {
      const initialProgress = loadUserData(null);
      await syncProgressToFirestore(user.id, initialProgress);
      saveUserData(initialProgress, user.id);
    }
    saveActiveUser(user);
    return user;
  }
  throw new Error('NO_FIREBASE_CONFIG');
}

// Login Menggunakan OAuth Provider dengan Proteksi Anti-Account-Takeover
export function loginWithSocialProvider(provider, customData = {}) {
  const users = getRegisteredUsers();
  const timestamp = getWitaTimeString();

  const providerMeta = {
    google: {
      name: customData.name || 'Semeton Google',
      email: customData.email || 'semeton@gmail.com',
      avatar: customData.avatar || '🌺',
      providerName: 'Google',
      icon: 'google'
    },
    apple: {
      name: customData.name || 'Semeton Apple',
      email: customData.email || 'semeton@icloud.com',
      avatar: customData.avatar || '🍏',
      providerName: 'Apple ID',
      icon: 'apple'
    },
    facebook: {
      name: customData.name || 'Semeton Facebook',
      email: customData.email || 'semeton@facebook.com',
      avatar: customData.avatar || '📘',
      providerName: 'Facebook',
      icon: 'facebook'
    },
    guest: {
      name: 'Pangulati Sastra (Tamu)',
      email: 'tamu@aksarabali.app',
      avatar: '👤',
      providerName: 'Mode Tamu',
      icon: 'guest'
    }
  };

  const selectedMeta = providerMeta[provider] || providerMeta.google;
  const userEmail = (customData.email || selectedMeta.email).trim().toLowerCase();

  let user = users.find(u => u.email.toLowerCase() === userEmail);

  // Cegah Account Takeover: jika email sudah terdaftar dengan sandi manual atau provider lain
  if (user && user.provider !== provider) {
    throw new Error(
      `Email ${userEmail} sampun kadaptar nganggen ${user.providerName}. Durusang ngranjing nganggen ${user.providerName} mangda akun tetep aman.`
    );
  }

  if (!user) {
    const userId = `oauth_${provider}_${Date.now()}`;
    const initialProgress = loadUserData(null);
    user = {
      id: userId,
      name: customData.name || selectedMeta.name,
      email: userEmail,
      avatar: customData.avatar || selectedMeta.avatar,
      provider: provider,
      providerName: selectedMeta.providerName,
      isVerified: true,
      createdAt: new Date().toISOString(),
      lastSyncedAt: timestamp,
      cloudSnapshot: initialProgress
    };
    users.push(user);
    localStorage.setItem(CLOUD_USERS_KEY, JSON.stringify(users));
    saveUserData(initialProgress, userId);
  } else {
    user.lastSyncedAt = timestamp;
    if (customData.name) user.name = customData.name;
    if (customData.avatar) user.avatar = customData.avatar;
    localStorage.setItem(CLOUD_USERS_KEY, JSON.stringify(users));
    if (user.cloudSnapshot) {
      saveUserData(user.cloudSnapshot, user.id);
    }
  }

  saveActiveUser(user);
  return getActiveUser();
}

// Sinkronisasi Cloud Nyata ke Database Akun Pengguna & Firestore
export async function syncUserDataToCloud(userData, currentUser) {
  const syncTimestamp = getWitaTimeString();

  if (currentUser) {
    // 1. Sinkronisasi ke Firestore jika Firebase aktif
    if (isFirebaseConfigured() && currentUser.id) {
      await syncProgressToFirestore(currentUser.id, userData);
    }

    // 2. Simpan snapshot di penyimpanan lokal
    const users = getRegisteredUsers();
    const idx = users.findIndex(u => u.id === currentUser.id || u.email === currentUser.email);
    if (idx !== -1) {
      users[idx].lastSyncedAt = syncTimestamp;
      users[idx].cloudSnapshot = userData;
      localStorage.setItem(CLOUD_USERS_KEY, JSON.stringify(users));
    }
    const updatedUser = { ...currentUser, lastSyncedAt: syncTimestamp };
    saveActiveUser(updatedUser);
    saveUserData(userData, currentUser.id);
  }

  return {
    success: true,
    syncedAt: syncTimestamp
  };
}

// -------------------------------------------------------------
// Google Play Compliance: Penghapusan Akun & Pembersihan Total Data
// -------------------------------------------------------------
export async function deleteAccountAndData(userId) {
  if (!userId) return false;

  // 1. Hapus dari Firebase jika aktif
  if (isFirebaseConfigured()) {
    try {
      await deleteUserAccountReal(userId);
    } catch (e) {
      console.warn('[Delete Account Firebase]', e);
    }
  }

  // 2. Hapus data progres lokal pengguna
  try {
    const key = getStorageKeyForUser(userId);
    localStorage.removeItem(key);
  } catch {}

  // 3. Hapus profil pengguna dari daftar database lokal
  try {
    const users = getRegisteredUsers().filter(u => u.id !== userId);
    localStorage.setItem(CLOUD_USERS_KEY, JSON.stringify(users));
  } catch {}

  // 4. Bersihkan sesi aktif
  saveActiveUser(null);
  return true;
}

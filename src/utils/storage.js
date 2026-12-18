// Manajemen state lokal per-akun: geni jemet (streak), XP, sesana rahina, miwah pratima lencana
// Menggunakan zona waktu resmi Bali: WITA (Asia/Makassar, GMT+8)

const BASE_STORAGE_KEY = 'aksara_bali_gamification_v2';
const LEGACY_STORAGE_KEY = 'aksara_bali_gamification_v1';

export function getStorageKeyForUser(userId = null) {
  return userId ? `${BASE_STORAGE_KEY}_${userId}` : `${BASE_STORAGE_KEY}_guest`;
}

export function getTodayDateString() {
  try {
    // Format YYYY-MM-DD akurat mengikuti zona waktu WITA (Asia/Makassar)
    return new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Makassar' });
  } catch {
    const now = new Date();
    const witaOffsetMs = 8 * 60 * 60 * 1000;
    const witaDate = new Date(now.getTime() + witaOffsetMs);
    return witaDate.toISOString().split('T')[0];
  }
}

export function getDaysDiffWita(dateStrA, dateStrB) {
  const [y1, m1, d1] = dateStrA.split('-').map(Number);
  const [y2, m2, d2] = dateStrB.split('-').map(Number);
  const utcA = Date.UTC(y1, m1 - 1, d1);
  const utcB = Date.UTC(y2, m2 - 1, d2);
  return Math.floor((utcB - utcA) / (1000 * 60 * 60 * 24));
}

export function getDefaultState() {
  return {
    streak: 1,
    lastActiveDate: getTodayDateString(),
    streakFreezeAvailable: 1,
    xp: 80,
    level: 1,
    studiedAksaraIds: ['ha', 'na'],
    studiedGantunganIds: [],
    completedQuests: {},
    questProgress: {
      quest_wreastra_1: 2,
      quest_quiz_1: 0,
      quest_gantungan_1: 0
    },
    quizzesCompleted: 0,
    drawingsCompleted: 0,
    unlockedBadges: ['langkah_pertama'],
    reminderEnabled: true,
    reminderTime: '19:00',
    theme: 'light',
    selectedMascot: 'bagus', // 'bagus' (Bagus Sastra) utawi 'sekar' (Sekar Laksmi)
    mascotVoiceEnabled: true,
    hasChosenMascot: false
  };
}

export function loadUserData(userId = null) {
  try {
    const key = getStorageKeyForUser(userId);
    let raw = localStorage.getItem(key);

    // Migrasi mulus dari kunci lama jika mode tamu belum punya data baru
    if (!raw && !userId) {
      raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    }

    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    const data = {
      ...getDefaultState(),
      ...parsed,
      studiedAksaraIds: Array.isArray(parsed.studiedAksaraIds) ? parsed.studiedAksaraIds : ['ha', 'na'],
      studiedGantunganIds: Array.isArray(parsed.studiedGantunganIds) ? parsed.studiedGantunganIds : [],
      unlockedBadges: Array.isArray(parsed.unlockedBadges) ? parsed.unlockedBadges : ['langkah_pertama'],
      questProgress: {
        ...getDefaultState().questProgress,
        ...(parsed.questProgress || {})
      },
      completedQuests: parsed.completedQuests || {}
    };

    // Hitung streak harian berdasarkan tanggal WITA
    const today = getTodayDateString();
    if (data.lastActiveDate !== today) {
      const diffDays = getDaysDiffWita(data.lastActiveDate, today);

      if (diffDays === 1) {
        // User aktif kemarin - streak bertambah, quest di-reset untuk hari baru
        data.streak += 1;
        data.lastActiveDate = today;
        // Reset quest progress hanya jika user login di hari baru
        data.questProgress = {
          quest_wreastra_1: 0,
          quest_quiz_1: 0,
          quest_gantungan_1: 0
        };
        data.completedQuests = {};
      } else if (diffDays > 1) {
        // User tidak aktif lebih dari 1 hari
        if (data.streakFreezeAvailable > 0) {
          // Gunakan freeze untuk menjaga streak
          data.streakFreezeAvailable -= 1;
          data.lastActiveDate = today;
          // Streak tetap, tapi quest tetap di-reset
          data.questProgress = {
            quest_wreastra_1: 0,
            quest_quiz_1: 0,
            quest_gantungan_1: 0
          };
          data.completedQuests = {};
        } else {
          // Tidak ada freeze, streak reset ke 1
          data.streak = 1;
          data.lastActiveDate = today;
          data.questProgress = {
            quest_wreastra_1: 0,
            quest_quiz_1: 0,
            quest_gantungan_1: 0
          };
          data.completedQuests = {};
        }
      } else if (diffDays < 0) {
        // Koreksi jika jam perangkat sempat mundur
        data.lastActiveDate = today;
      }
      saveUserData(data, userId);
    }

    return data;
  } catch {
    return getDefaultState();
  }
}

export function saveUserData(data, userId = null) {
  try {
    const key = getStorageKeyForUser(userId);
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Storage exception handling
  }
}

export function calculateLevel(xp) {
  const safeXp = Math.max(0, Number(xp) || 0);
  const lvl = Math.floor(safeXp / 150) + 1;
  const currentLevelXp = safeXp % 150;
  return { level: lvl, currentLevelXp, nextLevelXp: 150 };
}

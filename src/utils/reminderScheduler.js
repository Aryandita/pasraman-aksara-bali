// Penjadwal panginget malajah nyabran rahina manut zona waktu WITA (Asia/Makassar, GMT+8)

const REMINDER_FIRED_PREFIX = 'aksara_bali_reminder_fired_';

export function getWitaTimeParts(date = new Date()) {
  try {
    const dateStr = date.toLocaleDateString('sv-SE', { timeZone: 'Asia/Makassar' });
    const hhmm = date.toLocaleTimeString('en-GB', {
      timeZone: 'Asia/Makassar',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
    return { dateStr, hhmm };
  } catch {
    const witaDate = new Date(date.getTime() + 8 * 60 * 60 * 1000);
    const iso = witaDate.toISOString();
    return {
      dateStr: iso.slice(0, 10),
      hhmm: iso.slice(11, 16)
    };
  }
}

export function shouldTriggerReminder({
  reminderEnabled,
  reminderTime,
  nowWitaHHMM,
  todayWitaDate,
  lastFiredDate
}) {
  if (!reminderEnabled) return false;
  if (typeof reminderTime !== 'string' || !/^\d{2}:\d{2}$/.test(reminderTime)) return false;
  if (!nowWitaHHMM || !todayWitaDate) return false;
  if (lastFiredDate === todayWitaDate) return false;
  return nowWitaHHMM >= reminderTime;
}

export function getLastReminderFiredDate(userId = null) {
  try {
    const key = `${REMINDER_FIRED_PREFIX}${userId || 'guest'}`;
    return localStorage.getItem(key) || null;
  } catch {
    return null;
  }
}

export function markReminderFired(dateStr, userId = null) {
  try {
    const key = `${REMINDER_FIRED_PREFIX}${userId || 'guest'}`;
    localStorage.setItem(key, dateStr);
  } catch {
    // Storage fallback
  }
}

export function startReminderScheduler({ getConfig, onTrigger, intervalMs = 30000 }) {
  const checkAndTrigger = () => {
    const cfg = typeof getConfig === 'function' ? getConfig() : null;
    if (!cfg) return;

    const { dateStr, hhmm } = getWitaTimeParts(new Date());
    const lastFiredDate = getLastReminderFiredDate(cfg.userId || null);

    if (
      shouldTriggerReminder({
        reminderEnabled: cfg.reminderEnabled,
        reminderTime: cfg.reminderTime,
        nowWitaHHMM: hhmm,
        todayWitaDate: dateStr,
        lastFiredDate
      })
    ) {
      markReminderFired(dateStr, cfg.userId || null);
      if (typeof onTrigger === 'function') {
        onTrigger();
      }
      if (
        typeof window !== 'undefined' &&
        'Notification' in window &&
        window.Notification?.permission === 'granted'
      ) {
        try {
          new window.Notification('Pasraman Aksara Bali', {
            body: 'Galah malajah nyurat aksara Bali sampun rauh! Ngiring jaga geni jemet Semeton.'
          });
        } catch {
          // Ignore browser notification errors in restricted contexts
        }
      }
    }
  };

  checkAndTrigger();
  const timerId = setInterval(checkAndTrigger, intervalMs);
  return () => clearInterval(timerId);
}

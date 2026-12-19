// @vitest-environment jsdom
import { describe, it, expect, beforeAll, afterAll, beforeEach, vi } from 'vitest';
import { webcrypto } from 'node:crypto';
import {
  hashPasswordWithSalt,
  hashPasswordCrypto,
  verifyPasswordCrypto,
  registerUser,
  loginUser,
  getRegisteredUsers
} from '../../src/utils/cloudSync';
import { shouldTriggerReminder } from '../../src/utils/reminderScheduler';

describe('Stage 2 & 3 Hardening: Web Crypto PBKDF2 Password Hashing', () => {
  beforeAll(() => {
    vi.stubEnv('VITE_FIREBASE_API_KEY', '');
    vi.stubEnv('VITE_FIREBASE_PROJECT_ID', '');
    if (!globalThis.crypto?.subtle) {
      vi.stubGlobal('crypto', webcrypto);
    }
  });

  afterAll(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  beforeEach(() => {
    localStorage.clear();
  });

  it('produces pbkdf2_sha256$<32-hex>$<64-hex> with unique random salts per call', async () => {
    const hash1 = await hashPasswordCrypto('rahajeng123');
    const hash2 = await hashPasswordCrypto('rahajeng123');

    expect(hash1).toMatch(/^pbkdf2_sha256\$[0-9a-f]{32}\$[0-9a-f]{64}$/);
    expect(hash2).toMatch(/^pbkdf2_sha256\$[0-9a-f]{32}\$[0-9a-f]{64}$/);
    expect(hash1).not.toBe(hash2);
  });

  it('verifies matching PBKDF2 password, rejects wrong password, and supports legacy pbk_v3_ hashes', async () => {
    const pbkdf2Hash = await hashPasswordCrypto('rahasiaBali!');
    expect(await verifyPasswordCrypto('rahasiaBali!', pbkdf2Hash)).toBe(true);
    expect(await verifyPasswordCrypto('salahPassword', pbkdf2Hash)).toBe(false);

    const legacyHash = hashPasswordWithSalt('sandiLama99', 'semeton@bali.id');
    expect(legacyHash).toMatch(/^pbk_v3_/);
    expect(await verifyPasswordCrypto('sandiLama99', legacyHash, 'semeton@bali.id')).toBe(true);
    expect(await verifyPasswordCrypto('sandiSalah', legacyHash, 'semeton@bali.id')).toBe(false);
  });

  it('registers and logs in local users using PBKDF2 hashes and upgrades legacy hashes', async () => {
    const created = await registerUser('I Made Sastra', 'made.sastra@bali.id', 'lontar2026');
    expect(created.email).toBe('made.sastra@bali.id');

    const users = getRegisteredUsers();
    expect(users).toHaveLength(1);
    expect(users[0].passwordHash).toMatch(/^pbkdf2_sha256\$[0-9a-f]{32}\$[0-9a-f]{64}$/);

    const loggedIn = await loginUser('made.sastra@bali.id', 'lontar2026');
    expect(loggedIn.name).toBe('I Made Sastra');

    await expect(loginUser('made.sastra@bali.id', 'wrongpass')).rejects.toThrow();

    // Simulate legacy user entry and verify automatic upgrade on login
    const legacyUsers = [
      {
        id: 'user_legacy_1',
        name: 'Wayan Lawas',
        email: 'wayan@bali.id',
        passwordHash: hashPasswordWithSalt('lawas123', 'wayan@bali.id'),
        avatar: '🌺',
        provider: 'email',
        providerName: 'Email Pasraman'
      }
    ];
    localStorage.setItem('aksara_bali_cloud_users_db_v2', JSON.stringify(legacyUsers));

    const upgradedLogin = await loginUser('wayan@bali.id', 'lawas123');
    expect(upgradedLogin.name).toBe('Wayan Lawas');
    const afterUpgrade = getRegisteredUsers();
    expect(afterUpgrade[0].passwordHash).toMatch(/^pbkdf2_sha256\$[0-9a-f]{32}\$[0-9a-f]{64}$/);
  });
});

describe('Stage 2 & 3 Hardening: WITA Daily Reminder Scheduler', () => {
  it('triggers at or after scheduled WITA time, ignores before time, disabled, or already fired today', () => {
    expect(
      shouldTriggerReminder({
        reminderEnabled: true,
        reminderTime: '19:00',
        nowWitaHHMM: '19:00',
        todayWitaDate: '2026-12-18',
        lastFiredDate: null
      })
    ).toBe(true);

    expect(
      shouldTriggerReminder({
        reminderEnabled: true,
        reminderTime: '19:00',
        nowWitaHHMM: '19:15',
        todayWitaDate: '2026-12-18',
        lastFiredDate: '2026-12-17'
      })
    ).toBe(true);

    // Before scheduled time
    expect(
      shouldTriggerReminder({
        reminderEnabled: true,
        reminderTime: '19:00',
        nowWitaHHMM: '18:59',
        todayWitaDate: '2026-12-18',
        lastFiredDate: null
      })
    ).toBe(false);

    // Disabled
    expect(
      shouldTriggerReminder({
        reminderEnabled: false,
        reminderTime: '19:00',
        nowWitaHHMM: '19:30',
        todayWitaDate: '2026-12-18',
        lastFiredDate: null
      })
    ).toBe(false);

    // Already fired today
    expect(
      shouldTriggerReminder({
        reminderEnabled: true,
        reminderTime: '19:00',
        nowWitaHHMM: '19:30',
        todayWitaDate: '2026-12-18',
        lastFiredDate: '2026-12-18'
      })
    ).toBe(false);
  });
});

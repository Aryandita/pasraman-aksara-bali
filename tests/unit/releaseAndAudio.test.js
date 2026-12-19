// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { sound } from '../../src/utils/audio';

describe('Release Readiness: Recorded Audio Player & TTS Fallback', () => {
  let mockSpeak;
  let mockCancel;
  let mockGetVoices;
  let createdAudios;

  beforeEach(() => {
    createdAudios = [];
    mockSpeak = vi.fn();
    mockCancel = vi.fn();
    mockGetVoices = vi.fn(() => []);

    window.speechSynthesis = {
      speak: mockSpeak,
      cancel: mockCancel,
      getVoices: mockGetVoices
    };

    window.SpeechSynthesisUtterance = class MockUtterance {
      constructor(text) {
        this.text = text;
        this.lang = '';
        this.rate = 1;
        this.pitch = 1;
      }
    };

    sound.stopSpeaking();
    sound.setAudioManifestForTesting({ basePath: './audio/', files: {} });
  });

  afterEach(() => {
    sound.stopSpeaking();
    sound.setAudioManifestForTesting(null);
    vi.unstubAllGlobals();
  });

  it('plays recorded audio via Audio when audioId exists in manifest', async () => {
    const mockPlay = vi.fn(() => Promise.resolve());
    const mockPause = vi.fn();
    vi.stubGlobal(
      'Audio',
      class MockAudio {
        constructor(src) {
          this.src = src;
          this.play = mockPlay;
          this.pause = mockPause;
          this.currentTime = 0;
          createdAudios.push(this);
        }
      }
    );

    sound.setAudioManifestForTesting({
      basePath: './audio/',
      files: { unit4_asi: 'unit4_asi.ogg' }
    });

    sound.speakAksara('Ida sampun marayunan.', 'unit4_asi');
    await Promise.resolve();

    expect(createdAudios).toHaveLength(1);
    expect(createdAudios[0].src).toBe('./audio/unit4_asi.ogg');
    expect(mockPlay).toHaveBeenCalledTimes(1);
    expect(mockSpeak).not.toHaveBeenCalled();
  });

  it('falls back to speechSynthesis when recorded audio playback rejects', async () => {
    vi.stubGlobal(
      'Audio',
      class FailingAudio {
        constructor(src) {
          this.src = src;
          this.pause = vi.fn();
          this.currentTime = 0;
          this.play = vi.fn(() => Promise.reject(new Error('Decode error')));
          createdAudios.push(this);
        }
      }
    );

    sound.setAudioManifestForTesting({
      basePath: './audio/',
      files: { unit4_aso: 'unit4_aso.ogg' }
    });

    sound.speakAksara('Titiang jagi budal.', 'unit4_aso');
    await Promise.resolve();
    await Promise.resolve();

    expect(createdAudios).toHaveLength(1);
    expect(mockSpeak).toHaveBeenCalledTimes(1);
    expect(mockSpeak.mock.calls[0][0].text).toBe('Titiang jagi budal.');
  });

  it('uses speechSynthesis directly without creating Audio when audioId is absent from manifest', () => {
    const AudioSpy = vi.fn();
    vi.stubGlobal('Audio', AudioSpy);

    sound.speakAksara('Ia lakar teka.', 'unit4_andap');

    expect(AudioSpy).not.toHaveBeenCalled();
    expect(mockSpeak).toHaveBeenCalledTimes(1);
    expect(mockSpeak.mock.calls[0][0].text).toBe('Ia lakar teka.');
  });
});

describe('Release Readiness: Privacy Policy, Firestore Rules, and CI Workflows', () => {
  it('public/privacy-policy.html includes updated script counts, account deletion, and back link', () => {
    const htmlPath = path.resolve(process.cwd(), 'public/privacy-policy.html');
    expect(fs.existsSync(htmlPath)).toBe(true);
    const html = fs.readFileSync(htmlPath, 'utf8');

    expect(html).toContain('16 Gantungan');
    expect(html).toContain('10 Pangangge');
    expect(html).toContain('PBKDF2-HMAC-SHA256');
    expect(html).toContain('Hapus Akun');
    expect(html).toContain('href="./"');
  });

  it('firestore.rules scopes pasraman_users and pasraman_progress to authenticated owner', () => {
    const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
    expect(fs.existsSync(rulesPath)).toBe(true);
    const rules = fs.readFileSync(rulesPath, 'utf8');

    expect(rules).toContain("rules_version = '2'");
    expect(rules).toContain('match /pasraman_users/{userId}');
    expect(rules).toContain('match /pasraman_progress/{userId}');
    expect(rules).toContain('request.auth != null && request.auth.uid == userId');
    expect(rules).toContain('allow read, write: if false;');
  });

  it('GitHub Pages and Android Release AAB workflows exist with expected jobs and triggers', () => {
    const pagesPath = path.resolve(process.cwd(), '.github/workflows/deploy-pages.yml');
    const aabPath = path.resolve(process.cwd(), '.github/workflows/android-release-aab.yml');
    expect(fs.existsSync(pagesPath)).toBe(true);
    expect(fs.existsSync(aabPath)).toBe(true);

    const pagesYml = fs.readFileSync(pagesPath, 'utf8');
    expect(pagesYml).toContain('deploy-pages@v4');
    expect(pagesYml).toContain('path: dist');
    expect(pagesYml).toContain('workflow_dispatch');

    const aabYml = fs.readFileSync(aabPath, 'utf8');
    expect(aabYml).toContain('bundleRelease');
    expect(aabYml).toContain('assembleRelease');
    expect(aabYml).toContain('ANDROID_KEYSTORE_BASE64');
    expect(aabYml).toContain('GOOGLE_SERVICES_JSON_BASE64');
    expect(aabYml).toContain('app-release.aab');
    expect(aabYml).toContain('Pasraman-Aksara-Bali-signed.apk');
    expect(aabYml).toContain('gh release create');

    const pkgPath = path.resolve(process.cwd(), 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    expect(pkg.scripts['electron:build']).toContain('--publish never');
  });

  it('PWA manifest, service worker, and index.html registration metadata are valid', () => {
    const manifestPath = path.resolve(process.cwd(), 'public/manifest.webmanifest');
    const swPath = path.resolve(process.cwd(), 'public/sw.js');
    const indexPath = path.resolve(process.cwd(), 'index.html');

    expect(fs.existsSync(manifestPath)).toBe(true);
    expect(fs.existsSync(swPath)).toBe(true);

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    expect(manifest.name).toBe('Pasraman Aksara Bali');
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);

    const sw = fs.readFileSync(swPath, 'utf8');
    expect(sw).toContain('PRECACHE_URLS');
    expect(sw).toContain('url.origin !== self.location.origin');

    const html = fs.readFileSync(indexPath, 'utf8');
    expect(html).toContain('./manifest.webmanifest');
  });
});

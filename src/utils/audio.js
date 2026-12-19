// Audio Synthesizer: Sound Effects & Tabuh Tradisional Bali (Rindik Gamelan BGM)
// Menggunakan Web Audio API murni: 100% offline, bebas memory leak, tanpa MP3 eksternal.

class BalineseSoundEngine {
  constructor() {
    this.ctx = null;
    this.bgmGain = null;
    this.sfxGain = null;
    this.isBgmPlaying = false;
    this.bgmTimer = null;
    this.bgmStep = 0;
    this.bgmVolume = 0.35;
    this.currentAudio = null;
    this.audioManifest = null;
    this.manifestPromise = null;

    // Tangga nada pentatonis Bali (Pelog Selisir / Rindik Tiing)
    // Frekuensi dasar (Hz): Ding (C5), Dong (D5), Deng (E5), Dung (G5), Dang (A5)
    this.pelogNotes = [
      261.63, // Ding alit (C4)
      293.66, // Dong alit (D4)
      329.63, // Deng alit (E4)
      392.00, // Dung alit (G4)
      440.00, // Dang alit (A4)
      523.25, // Ding (C5)
      587.33, // Dong (D5)
      659.25, // Deng (E5)
      783.99, // Dung (G5)
      880.00  // Dang (A5)
    ];

    // Pola ritme kotekan rindik polos-sangsih (8 ketukan berulang)
    this.melodyPattern = [
      [5, 0],    // Ding
      [6, null], // Dong
      [7, 2],    // Deng
      [8, null], // Dung
      [9, 4],    // Dang
      [8, null], // Dung
      [7, 3],    // Deng
      [6, 1]     // Dong
    ];
  }

  async init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.bgmGain = this.ctx.createGain();
        this.bgmGain.gain.setValueAtTime(this.bgmVolume, this.ctx.currentTime);
        this.bgmGain.connect(this.ctx.destination);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.setValueAtTime(0.3, this.ctx.currentTime);
        this.sfxGain.connect(this.ctx.destination);
      }
    }
    
    // Pastikan AudioContext selalu resumed setelah user interaction
    if (this.ctx && this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
      } catch (err) {
        console.warn('[Audio] Gagal resume AudioContext:', err);
      }
    }
    
    return this.ctx;
  }

  // Nada instrumen Rindik dengan pemutusan node otomatis (anti-memory leak)
  playRindikNote(freq, timeOffset = 0, gainLevel = 0.25) {
    if (!this.ctx || !this.bgmGain) return;
    const now = this.ctx.currentTime + timeOffset;

    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq * 2.76, now);

    const noteGain = this.ctx.createGain();
    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.linearRampToValueAtTime(gainLevel, now + 0.015);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);

    osc1.connect(noteGain);
    osc2.connect(noteGain);
    noteGain.connect(this.bgmGain);

    osc1.onended = () => {
      try {
        osc1.disconnect();
        osc2.disconnect();
        noteGain.disconnect();
      } catch {
        // Ignore disconnect errors
      }
    };

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + 0.6);
    osc2.stop(now + 0.6);
  }

  async startBgm() {
    await this.init();
    if (this.isBgmPlaying) return;
    this.isBgmPlaying = true;
    this.bgmStep = 0;

    const playNextStep = () => {
      if (!this.isBgmPlaying) return;
      const beat = this.melodyPattern[this.bgmStep % this.melodyPattern.length];

      if (beat[0] !== null) {
        this.playRindikNote(this.pelogNotes[beat[0]], 0, 0.22);
      }
      if (beat[1] !== null) {
        this.playRindikNote(this.pelogNotes[beat[1]], 0.05, 0.16);
      }

      this.bgmStep++;
      this.bgmTimer = setTimeout(playNextStep, 420);
    };

    playNextStep();
  }

  stopBgm() {
    this.isBgmPlaying = false;
    if (this.bgmTimer) {
      clearTimeout(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  async toggleBgm() {
    if (this.isBgmPlaying) {
      this.stopBgm();
      return false;
    } else {
      await this.startBgm();
      return true;
    }
  }

  setBgmVolume(level) {
    this.bgmVolume = Math.max(0, Math.min(1, level));
    if (this.bgmGain && this.ctx) {
      this.bgmGain.gain.setValueAtTime(this.bgmVolume, this.ctx.currentTime);
    }
  }

  async playTone(freq = 523.25, type = 'sine', duration = 0.35, gainLevel = 0.25) {
    try {
      await this.init();
      if (!this.ctx || !this.sfxGain) return;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

      gain.gain.setValueAtTime(gainLevel, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(this.sfxGain);

      osc.onended = () => {
        try {
          osc.disconnect();
          gain.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      };

      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch {
      // Audio fallback handling
    }
  }

  playTap() {
    this.playTone(440, 'triangle', 0.08, 0.12);
  }

  playCorrect() {
    this.playTone(587.33, 'sine', 0.22, 0.2);
    setTimeout(() => {
      this.playTone(880.00, 'sine', 0.45, 0.25);
    }, 110);
  }

  playIncorrect() {
    this.playTone(293.66, 'sawtooth', 0.18, 0.12);
    setTimeout(() => {
      this.playTone(220.00, 'sawtooth', 0.25, 0.12);
    }, 90);
  }

  playQuestReward() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      setTimeout(() => {
        this.playTone(freq, 'sine', 0.4, 0.22);
      }, idx * 85);
    });
  }

  playBrushStroke() {
    this.playTone(330, 'triangle', 0.04, 0.05);
  }

  playMascotChime() {
    this.playTone(523.25, 'sine', 0.15, 0.15);
    setTimeout(() => {
      this.playTone(783.99, 'sine', 0.25, 0.18);
    }, 80);
  }

  async loadAudioManifest() {
    if (this.audioManifest) return this.audioManifest;
    if (this.manifestPromise) return this.manifestPromise;

    const fallback = { basePath: './audio/', files: {} };
    if (typeof fetch !== 'function') {
      this.audioManifest = fallback;
      return fallback;
    }

    this.manifestPromise = fetch('./audio/manifest.json')
      .then((res) => (res && res.ok ? res.json() : fallback))
      .then((data) => {
        const normalized = {
          basePath: typeof data?.basePath === 'string' ? data.basePath : './audio/',
          files: data?.files && typeof data.files === 'object' ? data.files : {}
        };
        this.audioManifest = normalized;
        return normalized;
      })
      .catch(() => {
        this.audioManifest = fallback;
        return fallback;
      })
      .finally(() => {
        this.manifestPromise = null;
      });

    return this.manifestPromise;
  }

  setAudioManifestForTesting(manifest) {
    this.audioManifest = manifest
      ? {
          basePath: typeof manifest.basePath === 'string' ? manifest.basePath : './audio/',
          files: manifest.files && typeof manifest.files === 'object' ? manifest.files : {}
        }
      : null;
    this.manifestPromise = null;
  }

  stopRecordedAudio() {
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch {
        // Ignore pause errors
      }
      this.currentAudio = null;
    }
  }

  speakWithTts(itemOrText) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const rawText = typeof itemOrText === 'object' && itemOrText !== null
        ? (itemOrText.ttsText || itemOrText.nama || '')
        : String(itemOrText || '');
      const cleanSpeech = rawText.replace(/\([^)]*\)/g, '').replace(/\//g, ' utawi ').trim();
      const utterance = new SpeechSynthesisUtterance(cleanSpeech);
      const voices = window.speechSynthesis.getVoices?.() ?? [];
      const voice = voices.find(candidate => /^ban(?:-|$)/i.test(candidate.lang))
        ?? voices.find(candidate => /^id(?:-|$)/i.test(candidate.lang));
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang ?? 'id-ID';
      utterance.rate = 0.85;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    }
  }

  // Utamakan rekaman Basa Bali pada manifest audio; fallback otomatis ke Web Speech API
  speakAksara(itemOrText, audioId = null) {
    const resolvedId = audioId || (typeof itemOrText === 'object' && itemOrText !== null ? itemOrText.id : null);

    if (this.audioManifest === null && typeof fetch === 'function') {
      this.loadAudioManifest().catch(() => {});
    }

    const fileName = resolvedId && this.audioManifest?.files ? this.audioManifest.files[resolvedId] : null;
    if (fileName && typeof Audio === 'function') {
      this.stopSpeaking();
      const basePath = this.audioManifest.basePath || './audio/';
      const audio = new Audio(`${basePath}${fileName}`);
      this.currentAudio = audio;

      const fallback = () => {
        if (this.currentAudio === audio) {
          this.currentAudio = null;
          this.speakWithTts(itemOrText);
        }
      };

      audio.onended = () => {
        if (this.currentAudio === audio) {
          this.currentAudio = null;
        }
      };
      audio.onerror = fallback;

      try {
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(fallback);
        }
        return;
      } catch {
        fallback();
        return;
      }
    }

    this.speakWithTts(itemOrText);
  }

  speakMascot(text, mascotId = 'bagus', onStart = null, onEnd = null) {
    if (!('speechSynthesis' in window)) {
      if (onStart) onStart();
      if (onEnd) setTimeout(onEnd, 1500);
      return;
    }

    try {
      window.speechSynthesis.cancel();
      this.playMascotChime();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID';

      if (mascotId === 'sekar') {
        utterance.pitch = 1.25;
        utterance.rate = 0.95;
      } else {
        utterance.pitch = 0.88;
        utterance.rate = 0.92;
      }

      const voices = window.speechSynthesis.getVoices();
      if (voices && voices.length > 0) {
        const idVoices = voices.filter(v => v.lang.startsWith('id') || v.lang.includes('ID'));
        if (idVoices.length > 0) {
          if (mascotId === 'sekar' && idVoices.length > 1) {
            utterance.voice = idVoices[1];
          } else {
            utterance.voice = idVoices[0];
          }
        }
      }

      let hasEnded = false;
      const endCallback = () => {
        if (!hasEnded) {
          hasEnded = true;
          if (onEnd) onEnd();
        }
      };

      utterance.onstart = () => {
        if (onStart) onStart();
      };
      utterance.onend = endCallback;
      utterance.onerror = endCallback;

      const approxDuration = Math.max(1200, (text.length / 12) * 1000);
      setTimeout(endCallback, approxDuration + 500);

      window.speechSynthesis.speak(utterance);
    } catch {
      if (onEnd) onEnd();
    }
  }

  stopSpeaking() {
    this.stopRecordedAudio();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
}

export const sound = new BalineseSoundEngine();

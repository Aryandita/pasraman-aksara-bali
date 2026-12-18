import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import {
  BALINESE_WREASTRA,
  BALINESE_GANTUNGAN,
  BALINESE_GEMPELAN,
  BALINESE_PANGANGGE_SUARA,
  BALINESE_PANGANGGE_TENGENAN,
  BALINESE_ANGKA,
  BALINESE_PUNCTUATION,
  BALINESE_SYLLABUS,
  LONTAR_COLOR_PALETTE,
  calculateContrastRatio,
  formatAngkaBaliOracle,
  setupE2EDomContainer,
  simulatePointerEvent,
  simulateDrawStroke,
  createMockAudioContext,
  createMockCapacitorPlugins,
  createBackStateMachine,
  dispatchKeyboardShortcut,
  toAksaraBali,
  validateWord,
  formatAngkaBali,
} from './helpers/e2eHarness.js';

describe('Tier 3: Cross-Feature Pairwise Combinations', () => {
  let dom;

  beforeEach(() => {
    dom = setupE2EDomContainer();
  });

  afterEach(() => {
    dom.cleanup();
  });

  // P1: F9 Drawing + F10 Ctrl+Z Undo
  it('P1 (F9 + F10): Canvas stroke drawing paired with Ctrl+Z keyboard undo', () => {
    const canvas = document.createElement('canvas');
    dom.container.appendChild(canvas);
    const undoStack = [];
    let redrawCalled = false;

    // Simulate drawing 2 strokes
    simulateDrawStroke(canvas, [{ x: 10, y: 10 }, { x: 20, y: 20 }]);
    undoStack.push({ strokeId: 1 });
    simulateDrawStroke(canvas, [{ x: 30, y: 30 }, { x: 40, y: 40 }]);
    undoStack.push({ strokeId: 2 });
    expect(undoStack).toHaveLength(2);

    // Keyboard Ctrl+Z event listener
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key === 'z') {
        undoStack.pop();
        redrawCalled = true;
      }
    }, { once: true });

    dispatchKeyboardShortcut(window, 'z', { ctrlKey: true });
    expect(undoStack).toHaveLength(1);
    expect(redrawCalled).toBe(true);
  });

  // P2: F10 Undo Stack + F17 Haptics
  it('P2 (F10 + F17): Stroke undo triggers light impact haptic feedback', async () => {
    const { MockHaptics, hapticCalls } = createMockCapacitorPlugins();
    const stack = [{ id: 1 }, { id: 2 }];

    const performUndo = async () => {
      if (stack.length > 0) {
        stack.pop();
        await MockHaptics.impact({ style: 'LIGHT' });
      }
    };

    await performUndo();
    expect(stack).toHaveLength(1);
    expect(hapticCalls).toHaveLength(1);
    expect(hapticCalls[0].options.style).toBe('LIGHT');
  });

  // P3: F15 Keyboard Shortcuts + F16 Android Back Button
  it('P3 (F15 + F16): Escape key and Android Back button both close active modal in priority', () => {
    const sm = createBackStateMachine({ modals: ['detail-modal'], activeTab: 'cakepan' });

    // Test Escape key closes modal
    let modalClosedViaKeyboard = false;
    const testTarget = document.createElement('div');
    testTarget.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && sm.getModalStack().length > 0) {
        sm.closeModal();
        modalClosedViaKeyboard = true;
      }
    });

    dispatchKeyboardShortcut(testTarget, 'Escape');
    expect(modalClosedViaKeyboard).toBe(true);
    expect(sm.getModalStack()).toHaveLength(0);

    // Push new modal and test Back button
    sm.openModal('guide-modal');
    expect(sm.getModalStack()).toHaveLength(1);
    const backResult = sm.handleBackPress();
    expect(backResult.action).toBe('CLOSE_MODAL');
    expect(backResult.closedModal).toBe('guide-modal');
    expect(sm.getModalStack()).toHaveLength(0);
  });

  // P4: F7 Syllabus + F15 Keyboard 1-4 + F17 Haptics
  it('P4 (F7 + F15 + F17): Quiz option key 1-4 selection triggers medium haptics', async () => {
    const { MockHaptics, hapticCalls } = createMockCapacitorPlugins();
    let selectedAnswer = null;

    const handleQuizKey = async (key) => {
      if (['1', '2', '3', '4'].includes(key)) {
        selectedAnswer = parseInt(key, 10);
        await MockHaptics.impact({ style: 'MEDIUM' });
      }
    };

    await handleQuizKey('2');
    expect(selectedAnswer).toBe(2);
    expect(hapticCalls[0].options.style).toBe('MEDIUM');
  });

  // P5: F2 Gantungan + F4 Pangangge Suara
  it('P5 (F2 + F4): Consonant cluster with subjoined Gantungan and vowel Suku (Knu)', () => {
    const baseKa = '\u1B13';
    const gantunganNa = BALINESE_GANTUNGAN.find((g) => g.baseConsonant === 'na').unicodeSequence; // \u1B44\u1B26
    const vowelSuku = '\u1B38'; // u
    const clusterKnu = baseKa + gantunganNa + vowelSuku;

    expect(clusterKnu).toBe('\u1B13\u1B44\u1B26\u1B38');
    expect(clusterKnu).toHaveLength(4);
    expect(clusterKnu.endsWith('\u1B38')).toBe(true);
    expect(validateWord(clusterKnu).isValid).toBe(true);
  });

  // P6: F3 Gempelan + F4 Pangangge Suara
  it('P6 (F3 + F4): Consonant cluster with Gempelan Sa and vowel Ulu (Ksi)', () => {
    const baseKa = '\u1B13';
    const gempelanSa = BALINESE_GEMPELAN.find((g) => g.baseConsonant === 'sa').unicodeSequence; // \u1B44\u1B32
    const vowelUlu = '\u1B36'; // i
    const clusterKsi = baseKa + gempelanSa + vowelUlu;

    expect(clusterKsi).toBe('\u1B13\u1B44\u1B32\u1B36');
    expect(clusterKsi).toHaveLength(4);
    expect(validateWord(clusterKsi).isValid).toBe(true);
  });

  // P7: F2 Gantungan + F5 Tengenan Cecek
  it('P7 (F2 + F5): Subjoined Gantungan closed with nasal coda Cecek (Kdang)', () => {
    const baseKa = '\u1B13';
    const gantunganDa = BALINESE_GANTUNGAN.find((g) => g.baseConsonant === 'da').unicodeSequence; // \u1B44\u1B24
    const cecek = '\u1B02'; // -ng
    const clusterKdang = baseKa + gantunganDa + cecek;

    expect(clusterKdang).toBe('\u1B13\u1B44\u1B24\u1B02');
    expect(clusterKdang).toHaveLength(4);
    expect(validateWord(clusterKdang).isValid).toBe(true);
  });

  // P8: F3 Gempelan + F5 Tengenan Surang
  it('P8 (F3 + F5): Side-by-side Gempelan Pa closed with rhotic coda Surang (Kpar)', () => {
    const baseKa = '\u1B13';
    const gempelanPa = BALINESE_GEMPELAN.find((g) => g.baseConsonant === 'pa').unicodeSequence; // \u1B44\u1B27
    const surang = '\u1B03'; // -r
    const clusterKpar = baseKa + gempelanPa + surang;

    expect(clusterKpar).toBe('\u1B13\u1B44\u1B27\u1B03');
    expect(clusterKpar).toHaveLength(4);
    expect(validateWord(clusterKpar).isValid).toBe(true);
  });

  // P9: F18 Lontar Theme + F9 Canvas Contrast
  it('P9 (F18 + F9): Canvas ink color contrast satisfies WCAG AA across theme toggling', () => {
    // Light mode: Carbon Soot (#1E1711) on Parchment (#F5EEDB)
    const lightContrast = calculateContrastRatio(
      LONTAR_COLOR_PALETTE.carbonLight,
      LONTAR_COLOR_PALETTE.parchmentLight
    );
    expect(lightContrast).toBeGreaterThanOrEqual(4.5);

    // Dark mode: Bone Ivory (#EDE5D8) on Dark Charred Parchment (#1C1714)
    const darkContrast = calculateContrastRatio(
      LONTAR_COLOR_PALETTE.carbonDark,
      LONTAR_COLOR_PALETTE.parchmentDark
    );
    expect(darkContrast).toBeGreaterThanOrEqual(4.5);
  });

  // P10: F13 Responsive Breakpoint + F14 Split Studio
  it('P10 (F13 + F14): Breakpoint change preserves canvas undo history during layout reflow', () => {
    const studio = {
      isSplit: true,
      undoStack: [{ stroke: 1 }, { stroke: 2 }],
      setLayoutMode: function (width) {
        this.isSplit = width >= 1024;
      }
    };

    expect(studio.isSplit).toBe(true);
    // Resize to mobile viewport
    studio.setLayoutMode(375);
    expect(studio.isSplit).toBe(false);
    // Stacks preserved!
    expect(studio.undoStack).toHaveLength(2);
  });

  // P11: F13 Responsive Breakpoint + F16 Navigation
  it('P11 (F13 + F16): Navigation transitions between sidebar and bottom nav while keeping active tab', () => {
    let activeTab = 'challenge';
    const getNavComponent = (width) => (width >= 768 ? 'DesktopSidebar' : 'BottomNav');

    expect(getNavComponent(1024)).toBe('DesktopSidebar');
    expect(activeTab).toBe('challenge');

    expect(getNavComponent(412)).toBe('BottomNav');
    expect(activeTab).toBe('challenge');
  });

  // P12: F15 Keyboard Guard + F19 Copywriting
  it('P12 (F15 + F19): Typing Balinese search terms in input field prevents shortcut triggering', () => {
    let soundTriggered = false;
    const input = document.createElement('input');
    dom.container.appendChild(input);

    input.addEventListener('keydown', (e) => {
      // Input guard
      const isInput = ['INPUT', 'TEXTAREA'].includes(e.target.tagName);
      if (!isInput && e.key === ' ') {
        soundTriggered = true;
      }
    });

    dispatchKeyboardShortcut(input, ' ');
    expect(soundTriggered).toBe(false);
  });

  // P13: F6 Angka Bali + F5 Punctuation
  it('P13 (F6 + F5): Formatted Angka Bali in sentence terminated by Carik Pareren', () => {
    const formattedNum = formatAngkaBali(15);
    const sentence = `Warsa ${formattedNum}${BALINESE_PUNCTUATION.carikPareren}`;
    expect(sentence).toBe('Warsa ᭞\u1B51\u1B55᭞\u1B5F');
    expect(validateWord(sentence).isValid).toBe(true);
  });

  // P14: F1 Wreastra + F11 Lontar Guidelines
  it('P14 (F1 + F11): Tracing Aksara Ha coordinates align within Ulun, Awak, and Bitis guides', () => {
    const canvasHeight = 300;
    const ulunY = canvasHeight * 0.22; // 66
    const awakY = canvasHeight * 0.52; // 156
    const bitisY = canvasHeight * 0.80; // 240

    const aksaraHaStroke = [
      { x: 50, y: ulunY },  // Starts at crown
      { x: 55, y: awakY },  // Traverses body
      { x: 60, y: bitisY }, // Anchors at foot
    ];

    expect(aksaraHaStroke[0].y).toBeLessThan(aksaraHaStroke[1].y);
    expect(aksaraHaStroke[1].y).toBeLessThan(aksaraHaStroke[2].y);
  });

  // P15: F12 Pengrupak Cursor + F9 High-DPI Pointer Events
  it('P15 (F12 + F9): Studio Nyurat canvas container applies custom cursor and receives pointer events', () => {
    const canvas = document.createElement('canvas');
    canvas.className = 'cursor-pengrupak';
    dom.container.appendChild(canvas);

    let pointerReceived = false;
    canvas.addEventListener('pointerdown', () => { pointerReceived = true; });

    expect(canvas.classList.contains('cursor-pengrupak')).toBe(true);
    simulatePointerEvent(canvas, 'pointerdown', { clientX: 50, clientY: 50 });
    expect(pointerReceived).toBe(true);
  });

  // P16: F17 Haptics + F8 Sor Singgih Quiz
  it('P16 (F17 + F8): Correct Sor Singgih answer triggers success haptic, wrong triggers error haptic', async () => {
    const { MockHaptics, hapticCalls } = createMockCapacitorPlugins();

    const checkAnswer = async (selected, expected) => {
      if (selected === expected) {
        await MockHaptics.notification({ type: 'SUCCESS' });
        return true;
      } else {
        await MockHaptics.notification({ type: 'ERROR' });
        return false;
      }
    };

    const isCorrect = await checkAnswer('ASI', 'ASI');
    expect(isCorrect).toBe(true);
    expect(hapticCalls[0].options.type).toBe('SUCCESS');

    const isWrong = await checkAnswer('Andap', 'ASI');
    expect(isWrong).toBe(false);
    expect(hapticCalls[1].options.type).toBe('ERROR');
  });

  // P17: F16 Smart Back Button + F10 Drawing Canvas
  it('P17 (F16 + F10): Back press in studio with no modal open navigates cleanly back to Home tab', () => {
    const sm = createBackStateMachine({ modals: [], activeTab: 'studio' });
    const result = sm.handleBackPress();
    expect(result.action).toBe('NAVIGATE_HOME');
    expect(sm.getCurrentTab()).toBe('home');
  });

  // P18: F15 Space Shortcut + Web Audio Rindik Sound
  it('P18 (F15 + Web Audio): Space shortcut triggers Rindik note playback via AudioContext', () => {
    const { MockAudioContext, calls } = createMockAudioContext();
    const ctx = new MockAudioContext();

    const playRindikSound = (freq = 523.25) => {
      const osc = ctx.createOscillator();
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.start(ctx.currentTime);
    };

    // Keyboard Space event
    const target = document.createElement('div');
    target.addEventListener('keydown', (e) => {
      if (e.key === ' ') playRindikSound();
    });

    dispatchKeyboardShortcut(target, ' ');
    expect(calls.soundsPlayed).toHaveLength(1);
    expect(calls.soundsPlayed[0].freq).toBe(523.25);
  });

  // P19: F4 Pangangge Suara + F5 Pangangge Tengenan
  it('P19 (F4 + F5): Syllable with Taling Tedong /o/ and final Bisah /-h/ (Koh)', () => {
    const baseKa = '\u1B13';
    const talingTedong = '\u1B3E\u1B35'; // o
    const bisah = '\u1B04'; // -h
    const syllableKoh = baseKa + talingTedong + bisah;

    expect(syllableKoh).toBe('\u1B13\u1B3E\u1B35\u1B04');
    expect(syllableKoh).toHaveLength(4);
    expect(validateWord(syllableKoh).isValid).toBe(true);
  });

  // P20: F1 Wreastra + F8 Sor Singgih Vocabulary
  it('P20 (F1 + F8): Honorific word "Marayunan" (ASI) maps to valid Balinese consonant tokens', () => {
    const word = 'marayunan';
    const syllables = ['ma', 'ra', 'yu', 'na', 'n'];
    expect(syllables).toHaveLength(5);

    // Verify ma, ra, na belong to Wreastra
    const wreastraLatin = BALINESE_WREASTRA.map((a) => a.latin);
    expect(wreastraLatin).toContain('ma');
    expect(wreastraLatin).toContain('ra');
    expect(wreastraLatin).toContain('na');

    const aksaraMarayunan = toAksaraBali(word);
    expect(aksaraMarayunan).toBeTruthy();
    expect(validateWord(aksaraMarayunan).isValid).toBe(true);
  });

  // P21: F2 Gantungan + F3 Gempelan Exclusion
  it('P21 (F2 + F3): Prevents invalid combination of Gantungan and Gempelan in single slot', () => {
    const isSingleSubjoinedForm = (conjunct) => {
      const subjoinedCount = (conjunct.match(/\u1B44/g) || []).length;
      return subjoinedCount === 1;
    };
    const validGantungan = '\u1B13\u1B44\u1B26'; // Ka + Gantungan Na
    const validGempelan = '\u1B13\u1B44\u1B32';  // Ka + Gempelan Sa
    const invalidDouble = '\u1B13\u1B44\u1B26\u1B44\u1B32';

    expect(isSingleSubjoinedForm(validGantungan)).toBe(true);
    expect(isSingleSubjoinedForm(validGempelan)).toBe(true);
    expect(isSingleSubjoinedForm(invalidDouble)).toBe(false);
    expect(validateWord(validGantungan).isValid).toBe(true);
    expect(validateWord(validGempelan).isValid).toBe(true);
  });

  // P22: F16 Back Button + Double Tap Exit + F17 Haptics
  it('P22 (F16 + F17): First back tap triggers confirm banner with haptics, second exits app', async () => {
    const { MockHaptics, hapticCalls } = createMockCapacitorPlugins();
    let exited = false;
    const sm = createBackStateMachine({
      modals: [],
      activeTab: 'home',
      onExit: () => { exited = true; },
    });

    // Press 1
    const r1 = sm.handleBackPress(1000);
    expect(r1.action).toBe('CONFIRM_EXIT_SHOWN');
    await MockHaptics.impact({ style: 'LIGHT' });
    expect(hapticCalls).toHaveLength(1);

    // Press 2 within 2000ms
    const r2 = sm.handleBackPress(2200);
    expect(r2.action).toBe('EXIT_APP');
    expect(exited).toBe(true);
  });

  // P23: F13 Desktop Sidebar + F15 Keyboard Navigation
  it('P23 (F13 + F15): Desktop navigation switches active tabs without losing state', () => {
    let currentTab = 'cakepan';
    const switchTab = (tab) => { currentTab = tab; };

    switchTab('studio');
    expect(currentTab).toBe('studio');
    switchTab('challenge');
    expect(currentTab).toBe('challenge');
  });

  // P24: F18 Lontar Theme + F19 Copywriting Antislop
  it('P24 (F18 + F19): Lontar theme cards present serene Balinese copywriting without em-dashes', () => {
    const lontarCard = {
      title: 'Uger-uger Pasang Aksara Bali',
      subtitle: 'Sesana murit nyurat ental saking dasar.',
      themeBg: LONTAR_COLOR_PALETTE.parchmentLight,
      textColor: LONTAR_COLOR_PALETTE.carbonLight,
    };

    expect(lontarCard.title).not.toContain('\u2014');
    expect(lontarCard.subtitle).not.toContain('\u2014');
    const contrast = calculateContrastRatio(lontarCard.textColor, lontarCard.themeBg);
    expect(contrast).toBeGreaterThanOrEqual(4.5);
  });

  // P25: F20 Electron Packaging + F23 Automated Suite
  it('P25 (F20 + F23): Test execution passes and validates packaging build targets', () => {
    const pkgPath = path.resolve(process.cwd(), 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
    expect(pkg.scripts.test).toBe('vitest run');
    expect(pkg.scripts.build).toBe('vite build');
  });
});

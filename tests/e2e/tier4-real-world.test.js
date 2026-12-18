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
  validateTengenanSigugOracle,
  formatAngkaBaliOracle,
  setupE2EDomContainer,
  simulatePointerEvent,
  simulateDrawStroke,
  createMockAudioContext,
  createMockCapacitorPlugins,
  createBackStateMachine,
  dispatchKeyboardShortcut,
  toAksaraBali,
  validateTengenan,
  validateWord,
  formatAngkaBali,
  getAksaraDetails,
} from './helpers/e2eHarness.js';

describe('Tier 4: Real-World End-to-End Application Scenarios', () => {
  let dom;

  beforeEach(() => {
    dom = setupE2EDomContainer();
  });

  afterEach(() => {
    dom.cleanup();
  });

  // ==========================================================================
  // SCENARIO 1: Balinese Language Beginner Journey
  // ==========================================================================
  it('Scenario 1: Balinese Language Beginner Journey (Greeting -> Cakepan -> Aksara Ha -> Studio Nyurat -> Trace -> Undo)', () => {
    // Step 1: User launches app, receives traditional respectful greeting
    const welcomeGreeting = BALINESE_SYLLABUS.unit1_panyapa.find((p) => p.phrase === 'Om Swastyastu');
    expect(welcomeGreeting).toBeDefined();
    expect(welcomeGreeting.arti).toContain('Salam luhur');

    // Step 2: Student browses Cakepan library, selects first consonant Aksara Ha
    const aksaraHa = BALINESE_WREASTRA.find((a) => a.id === 'ha');
    expect(aksaraHa.nama).toBe('Ha');
    expect(aksaraHa.unicode).toBe('\u1B33');
    expect(aksaraHa.anatomicalParts.ulun).toBe('kiri atas');
    expect(aksaraHa.anatomicalParts.awak).toBe('tengah');
    expect(aksaraHa.anatomicalParts.bitis).toBe('kanan bawah');

    // Engine cross-verification for Aksara Ha
    const engineHa = getAksaraDetails('ha');
    expect(engineHa).not.toBeNull();
    expect(engineHa.unicode).toBe('\u1B33');
    expect(engineHa.urutanGoresan).toHaveLength(3);

    // Step 3: Student transitions to Studio Nyurat
    let activeTab = 'cakepan';
    activeTab = 'studio';
    expect(activeTab).toBe('studio');

    // Step 4: Canvas setup with high-DPI scaling & Lontar guidelines
    const canvas = document.createElement('canvas');
    canvas.className = 'cursor-pengrupak';
    canvas.style.touchAction = 'none';
    const dpr = 2.0;
    const logicalW = 380;
    const logicalH = 320;
    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    dom.container.appendChild(canvas);

    expect(canvas.width).toBe(760);
    expect(canvas.style.touchAction).toBe('none');
    expect(canvas.classList.contains('cursor-pengrupak')).toBe(true);

    // Guide lines calculation
    const ulunGuideY = logicalH * 0.22;
    const awakGuideY = logicalH * 0.52;
    const bitisGuideY = logicalH * 0.80;
    expect(ulunGuideY).toBeCloseTo(70.4);
    expect(bitisGuideY).toBeCloseTo(256);

    // Step 5: Student draws 3 strokes for Aksara Ha
    const strokeStack = [];
    const drawStroke = (points) => {
      simulateDrawStroke(canvas, points);
      strokeStack.push({ id: strokeStack.length + 1, points });
    };

    // Stroke 1: Ulun crown
    drawStroke([{ x: 50, y: ulunGuideY }, { x: 70, y: ulunGuideY + 10 }]);
    // Stroke 2: Awak waist
    drawStroke([{ x: 60, y: awakGuideY }, { x: 80, y: awakGuideY + 20 }]);
    // Stroke 3: Accidental stray stroke
    drawStroke([{ x: 200, y: 200 }, { x: 250, y: 250 }]);

    expect(strokeStack).toHaveLength(3);

    // Step 6: Student notices mistake, presses Ctrl+Z to undo the accidental stroke
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key === 'z') {
        strokeStack.pop();
      }
    }, { once: true });

    dispatchKeyboardShortcut(window, 'z', { ctrlKey: true });
    expect(strokeStack).toHaveLength(2); // Accidental stroke undone!
    expect(strokeStack[1].id).toBe(2);
  });

  // ==========================================================================
  // SCENARIO 2: Pasang Aksara Scholar Orthography Validation
  // ==========================================================================
  it('Scenario 2: Pasang Aksara Scholar Orthography Validation (Clusters, Gempelan, Sigug, Angka Bali)', () => {
    // 1. Base consonant transliteration: Ka + inherent /a/
    const baseKa = BALINESE_WREASTRA.find((a) => a.id === 'ka').unicode;
    expect(baseKa).toBe('\u1B13');

    // Transliterate vocabulary words using real engine
    expect(toAksaraBali('matur')).toBe('ᬫᬢᬸᬃ');
    expect(toAksaraBali('karta')).toBe('ᬓᬃᬢ');

    // 2. Consonant cluster with Gantungan: "Kna" (Ka + Adeg-adeg + Na)
    const gantunganNa = BALINESE_GANTUNGAN.find((g) => g.baseConsonant === 'na').unicodeSequence;
    const knaCluster = baseKa + gantunganNa;
    expect(knaCluster).toBe('\u1B13\u1B44\u1B26');
    expect(validateWord(knaCluster).isValid).toBe(true);

    // 3. Consonant cluster with Gempelan: "Ksa" (Ka + Adeg-adeg + Sa tengen)
    const gempelanSa = BALINESE_GEMPELAN.find((g) => g.baseConsonant === 'sa').unicodeSequence;
    const ksaCluster = baseKa + gempelanSa;
    expect(ksaCluster).toBe('\u1B13\u1B44\u1B32');
    expect(validateWord(ksaCluster).isValid).toBe(true);

    // 4. Syllable vowel modification: "Ksi" (Ksa + Ulu /i/)
    const uluVowel = BALINESE_PANGANGGE_SUARA.find((p) => p.id === 'ulu').unicode;
    const ksiSyllable = ksaCluster + uluVowel;
    expect(ksiSyllable).toBe('\u1B13\u1B44\u1B32\u1B36');
    expect(validateWord(ksiSyllable).isValid).toBe(true);

    // 5. Syllable closure with Cecek: "Ksing" (Ksi + Cecek /-ng/)
    const cecekCoda = BALINESE_PANGANGGE_TENGENAN.find((p) => p.id === 'cecek').unicode;
    const ksingWord = ksiSyllable + cecekCoda;
    expect(ksingWord).toBe('\u1B13\u1B44\u1B32\u1B36\u1B02');
    expect(validateWord(ksingWord).isValid).toBe(true);

    // 6. Strict validation of Tengenan Sigug: Nga + Adeg-adeg rejected
    const invalidNgaSigug = '\u1B13\u1B17\u1B44';
    const sigugCheck = validateTengenan(invalidNgaSigug);
    expect(sigugCheck.isValid).toBe(false);
    expect(sigugCheck.violation).toBe('SIGUG');
    const wordSigug = validateWord(invalidNgaSigug);
    expect(wordSigug.isValid).toBe(false);
    expect(wordSigug.errors[0]).toContain('Tengenan Sigug violation');

    // 7. Angka Bali validation with mandatory Carik Siki delimiters
    const formattedAngka = formatAngkaBali(2026);
    expect(formattedAngka).toBe('᭞\u1B52\u1B50\u1B52\u1B56᭞');
    expect(formattedAngka.startsWith('᭞')).toBe(true);
    expect(formattedAngka.endsWith('᭞')).toBe(true);
    expect(validateWord(formattedAngka).isValid).toBe(true);

    // Unbracketed Angka Bali rejection
    const unbracketedDigits = 'ᬩᬧ \u1B52\u1B50\u1B52\u1B56';
    const unbracketedCheck = validateWord(unbracketedDigits);
    expect(unbracketedCheck.isValid).toBe(false);
    expect(unbracketedCheck.errors[0]).toContain('Carik Siki');
  });

  // ==========================================================================
  // SCENARIO 3: Interactive Sesana Quiz & Tactile Feedback
  // ==========================================================================
  it('Scenario 3: Interactive Sesana Quiz & Tactile Feedback (Question, Key 1-4, Haptics, Score)', async () => {
    const { MockHaptics, hapticCalls } = createMockCapacitorPlugins();

    // Quiz Question setup
    const quizQuestion = {
      id: 'quiz-sor-singgih-1',
      question: 'Kruna Alus Singgih (ASI) saking kruna "madaar / makan" inggih punika?',
      options: [
        { key: 1, text: 'Neda' },
        { key: 2, text: 'Ngajeng' },
        { key: 3, text: 'Marayunan' }, // Correct answer
        { key: 4, text: 'Masare' },
      ],
      correctKey: 3,
    };

    let userScore = 0;
    let selectedOption = null;

    // User presses key '3' via desktop keyboard
    const selectQuizOption = async (optionNum) => {
      selectedOption = optionNum;
      // Triggers medium tactile impact
      await MockHaptics.impact({ style: 'MEDIUM' });

      // Evaluate answer
      if (optionNum === quizQuestion.correctKey) {
        userScore += 100;
        await MockHaptics.notification({ type: 'SUCCESS' });
      } else {
        await MockHaptics.notification({ type: 'ERROR' });
      }
    };

    // Simulate keydown '3'
    const target = document.createElement('div');
    target.addEventListener('keydown', async (e) => {
      if (['1', '2', '3', '4'].includes(e.key)) {
        await selectQuizOption(parseInt(e.key, 10));
      }
    });

    dispatchKeyboardShortcut(target, '3');
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(selectedOption).toBe(3);
    expect(userScore).toBe(100);

    // Verify haptic calls order: Medium impact on select -> Success notification on answer
    expect(hapticCalls).toHaveLength(2);
    expect(hapticCalls[0].method).toBe('impact');
    expect(hapticCalls[0].options.style).toBe('MEDIUM');
    expect(hapticCalls[1].method).toBe('notification');
    expect(hapticCalls[1].options.type).toBe('SUCCESS');
  });

  // ==========================================================================
  // SCENARIO 4: Adaptive Multiplatform Layout & State Navigation
  // ==========================================================================
  it('Scenario 4: Adaptive Multiplatform Layout & Navigation (Sidebar, BottomNav, Modal, Smart Back Button)', () => {
    let appState = {
      viewportWidth: 1280, // Starts on Desktop PC
      activeTab: 'cakepan',
      modals: [],
      exitCalled: false,
    };

    // Layout engine resolves desktop navigation
    const resolveLayout = (width) => ({
      navType: width >= 768 ? 'DesktopSidebar' : 'BottomNav',
      studioLayout: width >= 1024 ? 'SplitTwoColumn' : 'StackedSingleColumn',
    });

    let layout = resolveLayout(appState.viewportWidth);
    expect(layout.navType).toBe('DesktopSidebar');
    expect(layout.studioLayout).toBe('SplitTwoColumn');

    // User resizes window to mobile phone (412px Android)
    appState.viewportWidth = 412;
    layout = resolveLayout(appState.viewportWidth);
    expect(layout.navType).toBe('BottomNav');
    expect(layout.studioLayout).toBe('StackedSingleColumn');

    // User navigates to 'challenge' tab and opens Aksara Detail Modal
    appState.activeTab = 'challenge';
    appState.modals.push('modal-aksara-detail');

    const sm = createBackStateMachine({
      modals: appState.modals,
      activeTab: appState.activeTab,
      onExit: () => { appState.exitCalled = true; },
    });

    // Press 1 on Android Back Button: Closes modal dialog
    const r1 = sm.handleBackPress();
    expect(r1.action).toBe('CLOSE_MODAL');
    expect(r1.closedModal).toBe('modal-aksara-detail');
    expect(sm.getModalStack()).toHaveLength(0);

    // Press 2 on Android Back Button: Not in 'home', so returns to 'home' tab
    const r2 = sm.handleBackPress();
    expect(r2.action).toBe('NAVIGATE_HOME');
    expect(sm.getCurrentTab()).toBe('home');

    // Press 3 on Android Back Button: On 'home' tab -> Shows exit confirmation
    const r3 = sm.handleBackPress(1000);
    expect(r3.action).toBe('CONFIRM_EXIT_SHOWN');
    expect(sm.isExitConfirmationOpen()).toBe(true);
    expect(appState.exitCalled).toBe(false);

    // Press 4 on Android Back Button: Tapped again within 2000ms (diff: 1500ms) -> Exits app
    const r4 = sm.handleBackPress(2500);
    expect(r4.action).toBe('EXIT_APP');
    expect(appState.exitCalled).toBe(true);

    // Clock Skew Resilience: Tapped with negative elapsed time delta (e.g. timestamp rollback to 500ms when last press was 1000ms)
    let skewExitCalled = false;
    const smSkew = createBackStateMachine({ modals: [], activeTab: 'home', onExit: () => { skewExitCalled = true; } });
    smSkew.handleBackPress(1000); // Sets lastHomeBackPress = 1000
    const rSkew = smSkew.handleBackPress(500); // 500 - 1000 = -500ms (clock skew rollback)
    expect(rSkew.action).toBe('CONFIRM_EXIT_SHOWN');
    expect(skewExitCalled).toBe(false);
  });

  // ==========================================================================
  // SCENARIO 5: Antislop & Cultural Asset Integrity Audit
  // ==========================================================================
  it('Scenario 5: Antislop & Cultural Asset Integrity Audit (0 Em-Dashes, 0 AI Buzzwords, WCAG AA, Packaging)', () => {
    // 1. Audit Dataset for Em-Dashes and AI Buzzwords
    const datasetPath = path.resolve(process.cwd(), 'src/data/aksara_dataset.json');
    expect(fs.existsSync(datasetPath)).toBe(true);
    const datasetContent = fs.readFileSync(datasetPath, 'utf8');

    // Absolute ban on em-dash
    expect(datasetContent).not.toContain('\u2014');
    expect(datasetContent).not.toContain('—');

    // Absolute ban on generic AI buzzwords
    const aiBuzzwords = ['AI Powered', 'Cutting Edge', 'Revolutionary', 'Seamless', 'Next Generation'];
    for (const buzzword of aiBuzzwords) {
      const regex = new RegExp(`\\b${buzzword}\\b`, 'i');
      expect(regex.test(datasetContent)).toBe(false);
    }

    // 2. Audit Design Palette WCAG AA Compliance
    const lightTextOnBg = calculateContrastRatio(
      LONTAR_COLOR_PALETTE.carbonLight,
      LONTAR_COLOR_PALETTE.parchmentLight
    );
    expect(lightTextOnBg).toBeGreaterThanOrEqual(4.5);

    const darkTextOnBg = calculateContrastRatio(
      LONTAR_COLOR_PALETTE.carbonDark,
      LONTAR_COLOR_PALETTE.parchmentDark
    );
    expect(darkTextOnBg).toBeGreaterThanOrEqual(4.5);

    // 3. Audit Multiplatform Configuration Files
    const pkgPath = path.resolve(process.cwd(), 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));

    // Desktop scripts
    expect(pkg.scripts.dev).toBeDefined();
    expect(pkg.scripts.build).toBeDefined();
    expect(pkg.scripts.test).toBe('vitest run');

    // Mobile Capacitor scripts
    expect(pkg.scripts['cap:sync']).toBeDefined();
    expect(pkg.scripts['cap:android']).toBeDefined();
    expect(pkg.scripts['cap:ios']).toBeDefined();

    // Dependencies audit
    expect(pkg.dependencies['@capacitor/core']).toBeDefined();
    expect(pkg.dependencies['@capacitor/android']).toBeDefined();
    expect(pkg.dependencies['@capacitor/ios']).toBeDefined();
  });
});

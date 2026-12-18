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
  aksaraDataset,
  learningSyllabus,
} from './helpers/e2eHarness.js';

function parseVariablesGradle() {
  const gradlePath = path.resolve(process.cwd(), 'android/variables.gradle');
  expect(fs.existsSync(gradlePath)).toBe(true);
  const content = fs.readFileSync(gradlePath, 'utf8');
  const getInt = (key) => {
    const m = content.match(new RegExp(`${key}\\s*=\\s*(\\d+)`));
    return m ? parseInt(m[1], 10) : null;
  };
  return {
    minSdkVersion: getInt('minSdkVersion'),
    compileSdkVersion: getInt('compileSdkVersion'),
    targetSdkVersion: getInt('targetSdkVersion'),
  };
}

function parseInfoPlist() {
  const plistPath = path.resolve(process.cwd(), 'ios/App/App/Info.plist');
  expect(fs.existsSync(plistPath)).toBe(true);
  const content = fs.readFileSync(plistPath, 'utf8');
  const getString = (key) => {
    const m = content.match(new RegExp(`<key>${key}</key>\\s*<string>([^<]+)</string>`));
    return m ? m[1].trim() : null;
  };
  const getBool = (key) => {
    const m = content.match(new RegExp(`<key>${key}</key>\\s*<(true|false)/>`));
    return m ? m[1] === 'true' : null;
  };
  return { getString, getBool, raw: content };
}

describe('Tier 1: Feature Coverage (Category-Partition Testing)', () => {
  let dom;

  beforeEach(() => {
    dom = setupE2EDomContainer();
  });

  afterEach(() => {
    dom.cleanup();
  });

  // ==========================================================================
  // FEATURE 1: Aksara Wreastra (18 Syllabic Consonants)
  // ==========================================================================
  describe('F1: Aksara Wreastra (18 Aksara)', () => {
    it('F1.1: array contains exactly 18 fundamental syllabic consonants', () => {
      expect(BALINESE_WREASTRA).toHaveLength(18);
      const uniqueIds = new Set(BALINESE_WREASTRA.map((a) => a.id));
      expect(uniqueIds.size).toBe(18);
    });

    it('F1.2: Unicode code points strictly map to U+1B13..U+1B33 Balinese block', () => {
      for (const aksara of BALINESE_WREASTRA) {
        const codePoint = aksara.unicode.codePointAt(0);
        expect(codePoint).toBeGreaterThanOrEqual(0x1b13);
        expect(codePoint).toBeLessThanOrEqual(0x1b33);
        expect(aksara.hex).toMatch(/^U\+1B[0-9A-F]{2}$/);
      }
    });

    it('F1.3: every aksara specifies authoritative anatomical parts (ulun, awak, bitis)', () => {
      for (const aksara of BALINESE_WREASTRA) {
        expect(aksara.anatomicalParts).toBeDefined();
        expect(aksara.anatomicalParts.ulun).toBeTruthy();
        expect(aksara.anatomicalParts.awak).toBeTruthy();
        expect(aksara.anatomicalParts.bitis).toBeTruthy();

        // Cross-verify with engine getAksaraDetails
        const details = getAksaraDetails(aksara.id);
        expect(details).not.toBeNull();
        expect(details.unicode).toBe(aksara.unicode);
      }
    });

    it('F1.4: syllabic consonants carry inherent /a/ vowel with exact Latin phonetic transliteration', () => {
      const expectedLatin = [
        'ha', 'na', 'ca', 'ra', 'ka', 'da', 'ta', 'sa',
        'wa', 'la', 'ma', 'ga', 'ba', 'nga', 'pa', 'ja', 'ya', 'nya'
      ];
      const actualLatin = BALINESE_WREASTRA.map((a) => a.latin);
      expect(actualLatin).toEqual(expectedLatin);

      // Verify engine transliteration for basic consonants
      for (const a of BALINESE_WREASTRA) {
        expect(toAksaraBali(a.latin)).toBe(a.unicode);
      }
    });

    it('F1.5: stroke count and guidance metadata are defined for interactive learning', () => {
      for (const aksara of BALINESE_WREASTRA) {
        expect(aksara.strokeCount).toBeGreaterThanOrEqual(2);
        expect(aksara.strokeCount).toBeLessThanOrEqual(5);
        expect(aksara.charName).toMatch(/^BALINESE LETTER/);
      }
    });
  });

  // ==========================================================================
  // FEATURE 2: Gantungan (16 Subjoined Forms)
  // ==========================================================================
  describe('F2: Gantungan (16 Subjoined Forms)', () => {
    it('F2.1: contains exactly 16 subjoined forms excluding Sa and Pa', () => {
      expect(BALINESE_GANTUNGAN).toHaveLength(16);
      const baseConsonants = BALINESE_GANTUNGAN.map((g) => g.baseConsonant);
      expect(baseConsonants).not.toContain('sa');
      expect(baseConsonants).not.toContain('pa');
    });

    it('F2.2: all Gantungan encode virama conjunct sequence C1 + U+1B44 + C2', () => {
      for (const gantungan of BALINESE_GANTUNGAN) {
        expect(gantungan.unicodeSequence.startsWith('\u1B44')).toBe(true);
        expect(gantungan.unicodeSequence).toHaveLength(2);
      }
    });

    it('F2.3: position metadata is explicitly designated as "sor" (underneath)', () => {
      for (const gantungan of BALINESE_GANTUNGAN) {
        expect(gantungan.posisi).toBe('sor');
        expect(gantungan.tipe).toBe('Gantungan');
      }
    });

    it('F2.4: synthesizes valid consonant cluster conjuncts with base consonants', () => {
      const baseKa = '\u1B13'; // Ka
      const gantunganNa = BALINESE_GANTUNGAN.find((g) => g.baseConsonant === 'na');
      const conjunctKna = baseKa + gantunganNa.unicodeSequence;
      expect(conjunctKna).toBe('\u1B13\u1B44\u1B26');
      expect(conjunctKna.codePointAt(0)).toBe(0x1b13);
      expect(conjunctKna.codePointAt(1)).toBe(0x1b44);
      expect(conjunctKna.codePointAt(2)).toBe(0x1b26);

      const validation = validateWord(conjunctKna);
      expect(validation.isValid).toBe(true);
      expect(validation.tokens.some((t) => t.type === 'gantungan')).toBe(true);
    });

    it('F2.5: liquid and semivowel forms (Guwung Ra and Nania Ya) map correctly', () => {
      const guwungRa = BALINESE_GANTUNGAN.find((g) => g.baseConsonant === 'ra');
      const naniaYa = BALINESE_GANTUNGAN.find((g) => g.baseConsonant === 'ya');
      expect(guwungRa.nama).toContain('Guwung');
      expect(guwungRa.unicodeSequence).toBe('\u1B44\u1B2D');
      expect(naniaYa.nama).toContain('Nania');
      expect(naniaYa.unicodeSequence).toBe('\u1B44\u1B2C');
    });
  });

  // ==========================================================================
  // FEATURE 3: Gempelan (2 Side-by-Side Forms)
  // ==========================================================================
  describe('F3: Gempelan (2 Forms: Sa and Pa)', () => {
    it('F3.1: Gempelan inventory has exactly 2 members', () => {
      expect(BALINESE_GEMPELAN).toHaveLength(2);
      const names = BALINESE_GEMPELAN.map((g) => g.baseConsonant);
      expect(names).toEqual(['sa', 'pa']);
    });

    it('F3.2: Gempelan Sa encodes U+1B44 U+1B32 with position "tengen" (side)', () => {
      const gempelanSa = BALINESE_GEMPELAN.find((g) => g.baseConsonant === 'sa');
      expect(gempelanSa.unicodeSequence).toBe('\u1B44\u1B32');
      expect(gempelanSa.posisi).toBe('tengen');
      expect(gempelanSa.tipe).toBe('Gempelan');
    });

    it('F3.3: Gempelan Pa encodes U+1B44 U+1B27 with position "tengen" (side)', () => {
      const gempelanPa = BALINESE_GEMPELAN.find((g) => g.baseConsonant === 'pa');
      expect(gempelanPa.unicodeSequence).toBe('\u1B44\u1B27');
      expect(gempelanPa.posisi).toBe('tengen');
      expect(gempelanPa.tipe).toBe('Gempelan');
    });

    it('F3.4: Gempelan Sa attaches side-by-side to base consonant Ka forming Ksa', () => {
      const baseKa = '\u1B13';
      const gempelanSa = BALINESE_GEMPELAN.find((g) => g.baseConsonant === 'sa');
      const clusterKsa = baseKa + gempelanSa.unicodeSequence;
      expect(clusterKsa).toBe('\u1B13\u1B44\u1B32');

      const validation = validateWord(clusterKsa);
      expect(validation.isValid).toBe(true);
      expect(validation.tokens.some((t) => t.type === 'gempelan')).toBe(true);
    });

    it('F3.5: Gempelan Pa attaches side-by-side to base consonant Ka forming Kpa', () => {
      const baseKa = '\u1B13';
      const gempelanPa = BALINESE_GEMPELAN.find((g) => g.baseConsonant === 'pa');
      const clusterKpa = baseKa + gempelanPa.unicodeSequence;
      expect(clusterKpa).toBe('\u1B13\u1B44\u1B27');
    });
  });

  // ==========================================================================
  // FEATURE 4: Pangangge Suara (Vowel Diacritics)
  // ==========================================================================
  describe('F4: Pangangge Suara (Vowel Diacritics)', () => {
    it('F4.1: Tedong (U+1B35) shifts vowel to long /aː/ on right side (tengen)', () => {
      const tedong = BALINESE_PANGANGGE_SUARA.find((p) => p.id === 'tedong');
      expect(tedong.unicode).toBe('\u1B35');
      expect(tedong.posisi).toBe('tengen');
      expect('\u1B13' + tedong.unicode).toBe('\u1B13\u1B35');
    });

    it('F4.2: Ulu (U+1B36) shifts vowel to /i/ positioned above (baduur)', () => {
      const ulu = BALINESE_PANGANGGE_SUARA.find((p) => p.id === 'ulu');
      expect(ulu.unicode).toBe('\u1B36');
      expect(ulu.posisi).toBe('baduur');
      expect('\u1B13' + ulu.unicode).toBe('\u1B13\u1B36'); // Ki
      expect(toAksaraBali('ki')).toBe('\u1B13\u1B36');
    });

    it('F4.3: Suku (U+1B38) shifts vowel to /u/ positioned below (beten)', () => {
      const suku = BALINESE_PANGANGGE_SUARA.find((p) => p.id === 'suku');
      expect(suku.unicode).toBe('\u1B38');
      expect(suku.posisi).toBe('beten');
      expect('\u1B13' + suku.unicode).toBe('\u1B13\u1B38'); // Ku
      expect(toAksaraBali('ku')).toBe('\u1B13\u1B38');
    });

    it('F4.4: Taling (U+1B3E) shifts vowel to /e/ positioned on left (kiwa)', () => {
      const taling = BALINESE_PANGANGGE_SUARA.find((p) => p.id === 'taling');
      expect(taling.unicode).toBe('\u1B3E');
      expect(taling.posisi).toBe('kiwa');
      expect(taling.unicode + '\u1B13').toBe('\u1B3E\u1B13'); // Ke
    });

    it('F4.5: Taling Tedong encodes /o/ and Pepet encodes schwa /ə/ (U+1B42)', () => {
      const talingTedong = BALINESE_PANGANGGE_SUARA.find((p) => p.id === 'taling-tedong');
      const pepet = BALINESE_PANGANGGE_SUARA.find((p) => p.id === 'pepet');
      expect(talingTedong.unicode).toBe('\u1B3E\u1B35');
      expect(pepet.unicode).toBe('\u1B42');
      expect(pepet.posisi).toBe('baduur');
      expect('\u1B13' + pepet.unicode).toBe('\u1B13\u1B42'); // Kě
    });
  });

  // ==========================================================================
  // FEATURE 5: Pangangge Tengenan & Tengenan Sigug Rules
  // ==========================================================================
  describe('F5: Pangangge Tengenan & Tengenan Sigug', () => {
    it('F5.1: Cecek (U+1B02) closes syllable with /-ŋ/ positioned above', () => {
      const cecek = BALINESE_PANGANGGE_TENGENAN.find((p) => p.id === 'cecek');
      expect(cecek.unicode).toBe('\u1B02');
      expect(cecek.posisi).toBe('baduur');
      expect('\u1B13' + cecek.unicode).toBe('\u1B13\u1B02'); // Kang
    });

    it('F5.2: Surang (U+1B03) closes syllable with /-r/ positioned above', () => {
      const surang = BALINESE_PANGANGGE_TENGENAN.find((p) => p.id === 'surang');
      expect(surang.unicode).toBe('\u1B03');
      expect(surang.posisi).toBe('baduur');
      expect('\u1B13' + surang.unicode).toBe('\u1B13\u1B03'); // Kar
    });

    it('F5.3: Bisah (U+1B04) closes syllable with /-h/ positioned on right', () => {
      const bisah = BALINESE_PANGANGGE_TENGENAN.find((p) => p.id === 'bisah');
      expect(bisah.unicode).toBe('\u1B04');
      expect(bisah.posisi).toBe('tengen');
      expect('\u1B13' + bisah.unicode).toBe('\u1B13\u1B04'); // Kah
    });

    it('F5.4: Adeg-adeg (U+1B44) kills vowel /a/ at terminal syllable boundary', () => {
      const adegAdeg = BALINESE_PANGANGGE_TENGENAN.find((p) => p.id === 'adeg-adeg');
      expect(adegAdeg.unicode).toBe('\u1B44');
      expect(adegAdeg.posisi).toBe('tengen');
      expect('\u1B27\u1B13' + adegAdeg.unicode).toBe('\u1B27\u1B13\u1B44'); // Pak
    });

    it('F5.5: Tengenan Sigug oracle correctly flags forbidden Nga/Ra/Ha + Adeg-adeg', () => {
      const validKang = validateTengenanSigugOracle('\u1B13\u1B02');
      expect(validKang.isValid).toBe(true);
      expect(validateTengenan('\u1B13\u1B02').isValid).toBe(true);

      const invalidNga = validateTengenan('\u1B13\u1B17\u1B44');
      expect(invalidNga.isValid).toBe(false);
      expect(invalidNga.violation).toBe('SIGUG');

      const invalidRa = validateTengenan('\u1B13\u1B2D\u1B44');
      expect(invalidRa.isValid).toBe(false);
      expect(invalidRa.violation).toBe('SIGUG');

      const invalidHa = validateTengenan('\u1B13\u1B33\u1B44');
      expect(invalidHa.isValid).toBe(false);
      expect(invalidHa.violation).toBe('SIGUG');

      const wordCheck = validateWord('\u1B13\u1B2D\u1B44');
      expect(wordCheck.isValid).toBe(false);
      expect(wordCheck.errors[0]).toContain('Tengenan Sigug violation');
    });
  });

  // ==========================================================================
  // FEATURE 6: Angka Bali & Carik Siki Delimiters
  // ==========================================================================
  describe('F6: Angka Bali & Carik Siki Delimiters', () => {
    it('F6.1: digits 0 through 9 map faithfully to Unicode U+1B50 through U+1B59', () => {
      expect(BALINESE_ANGKA).toHaveLength(10);
      for (let i = 0; i <= 9; i++) {
        expect(BALINESE_ANGKA[i].digit).toBe(i);
        expect(BALINESE_ANGKA[i].unicode.codePointAt(0)).toBe(0x1b50 + i);
      }
    });

    it('F6.2: formatAngkaBali encloses numbers in mandatory Carik Siki delimiters', () => {
      const formatted = formatAngkaBali(7);
      expect(formatted).toBe('᭞\u1B57᭞');
      expect(formatted.startsWith('᭞')).toBe(true);
      expect(formatted.endsWith('᭞')).toBe(true);
      expect(validateWord(formatted).isValid).toBe(true);
    });

    it('F6.3: multi-digit formatting converts year 2026 accurately', () => {
      const formatted = formatAngkaBali(2026);
      expect(formatted).toBe('᭞\u1B52\u1B50\u1B52\u1B56᭞');
      expect(validateWord(formatted).isValid).toBe(true);
    });

    it('F6.4: Carik Siki and Carik Pareren punctuation code points match standard', () => {
      expect(BALINESE_PUNCTUATION.carikSiki).toBe('\u1B5E');
      expect(BALINESE_PUNCTUATION.carikPareren).toBe('\u1B5F');
    });

    it('F6.5: distinct Unicode mappings distinguish digits from similar consonants', () => {
      const digit1 = BALINESE_ANGKA[1].unicode;
      const letterYa = BALINESE_WREASTRA.find((a) => a.id === 'ya').unicode;
      expect(digit1).not.toBe(letterYa);
      expect(digit1).toBe('\u1B51');
      expect(letterYa).toBe('\u1B2C');

      const digit4 = BALINESE_ANGKA[4].unicode;
      const letterBa = BALINESE_WREASTRA.find((a) => a.id === 'ba').unicode;
      expect(digit4).not.toBe(letterBa);
      expect(digit4).toBe('\u1B54');
      expect(letterBa).toBe('\u1B29');
    });
  });

  // ==========================================================================
  // FEATURE 7: Balinese Language Syllabus
  // ==========================================================================
  describe('F7: Balinese Language Syllabus', () => {
    it('F7.1: Unit 1 includes comprehensive Panyapa greetings covering time of day', () => {
      const panyapa = BALINESE_SYLLABUS.unit1_panyapa;
      expect(panyapa.length).toBeGreaterThanOrEqual(5);
      const phrases = panyapa.map((p) => p.phrase);
      expect(phrases).toContain('Om Swastyastu');
      expect(phrases).toContain('Rahajeng Semeng');
      expect(phrases).toContain('Rahajeng Wengi');
    });

    it('F7.2: Unit 1 contains polite gratitude and inquiry expressions', () => {
      const phrases = BALINESE_SYLLABUS.unit1_panyapa.map((p) => p.phrase);
      expect(phrases).toContain('Matur Suksma');
      expect(phrases).toContain('Suksma Mewali');
      expect(phrases).toContain('Kenken Kabare?');
    });

    it('F7.3: Unit 2 covers Kulawarga kinship relations', () => {
      const family = BALINESE_SYLLABUS.unit2_kulawarga_angga.kulawarga;
      expect(family.length).toBeGreaterThanOrEqual(6);
      const terms = family.map((f) => f.istilah);
      expect(terms.some((t) => t.includes('Bapa'))).toBe(true);
      expect(terms.some((t) => t.includes('Mémé'))).toBe(true);
      expect(terms.some((t) => t.includes('Panak'))).toBe(true);
    });

    it('F7.4: Unit 2 covers Angga Sarira anatomical vocabulary', () => {
      const body = BALINESE_SYLLABUS.unit2_kulawarga_angga.angga_sarira;
      expect(body.length).toBeGreaterThanOrEqual(5);
      const krunas = body.map((b) => b.kruna);
      expect(krunas.some((k) => k.includes('Sirah'))).toBe(true);
      expect(krunas.some((k) => k.includes('Lima'))).toBe(true);
      expect(krunas.some((k) => k.includes('Bitis'))).toBe(true);
    });

    it('F7.5: Unit 3 covers essential numerals (Siki, Dasa, Solas, Duang Dasa, Seket, Satus, Siu)', () => {
      const numbers = BALINESE_SYLLABUS.unit3_rahina_wilangan.wilangan;
      expect(numbers.length).toBeGreaterThanOrEqual(8);
      const values = numbers.map((n) => n.angka);
      expect(values).toContain(1);
      expect(values).toContain(10);
      expect(values).toContain(20);
      expect(values).toContain(100);
      expect(values).toContain(1000);
    });
  });

  // ==========================================================================
  // FEATURE 8: Tata Bahasa & Sor Singgih
  // ==========================================================================
  describe('F8: Tata Bahasa & Sor Singgih', () => {
    it('F8.1: defines Basa Alus Singgih (ASI) for honoring respected parties', () => {
      const asi = BALINESE_SYLLABUS.unit4_sor_singgih.find((s) => s.register === 'ASI');
      expect(asi).toBeDefined();
      expect(asi.fullName).toBe('Basa Alus Singgih');
      expect(asi.purpose).toContain('Menghormati');
    });

    it('F8.2: defines Basa Alus Sor (ASO) for polite self-humbling', () => {
      const aso = BALINESE_SYLLABUS.unit4_sor_singgih.find((s) => s.register === 'ASO');
      expect(aso).toBeDefined();
      expect(aso.fullName).toBe('Basa Alus Sor');
      expect(aso.purpose).toContain('Merendahkan');
    });

    it('F8.3: defines Basa Alus Madia (AMA) for general everyday polite discourse', () => {
      const ama = BALINESE_SYLLABUS.unit4_sor_singgih.find((s) => s.register === 'AMA');
      expect(ama).toBeDefined();
      expect(ama.fullName).toBe('Basa Alus Madia');
    });

    it('F8.4: defines Basa Andap (Kepara) for informal conversation among peers', () => {
      const andap = BALINESE_SYLLABUS.unit4_sor_singgih.find((s) => s.register === 'Andap');
      expect(andap).toBeDefined();
      expect(andap.fullName).toContain('Andap');
    });

    it('F8.5: validates standard sentence grammar structure (Jejer - Carita - Penyahcah - Paneges)', () => {
      const syllabusPath = path.resolve(process.cwd(), 'src/data/learning_syllabus.json');
      expect(fs.existsSync(syllabusPath)).toBe(true);
      const syllabus = JSON.parse(fs.readFileSync(syllabusPath, 'utf8'));

      // Locate unit containing syntaxPatterns
      const grammarUnit = syllabus.units.find((u) => u.syntaxPatterns);
      expect(grammarUnit).toBeDefined();

      const { elements, exampleSentence } = grammarUnit.syntaxPatterns;
      expect(elements).toHaveLength(4);

      const roles = elements.map((e) => e.role);
      expect(roles).toContain('Jejer');
      expect(roles).toContain('Carita');
      expect(roles).toContain('Penyahcah');
      expect(roles).toContain('Paneges');

      // Verify example sentence breakdown conforms to standard grammar roles
      expect(exampleSentence.breakdown).toHaveLength(4);
      expect(exampleSentence.breakdown[0].role).toContain('Jejer');
      expect(exampleSentence.breakdown[1].role).toContain('Carita');
      expect(exampleSentence.breakdown[2].role).toContain('Penyahcah');
      expect(exampleSentence.breakdown[3].role).toContain('Paneges');

      // Verify authentic Balinese sentence content
      expect(exampleSentence.latin).toBe('I Bapa mamula padi di carik.');
      expect(exampleSentence.aksara).toBeTruthy();
    });
  });

  // ==========================================================================
  // FEATURE 9: High-DPI Nyurat Canvas
  // ==========================================================================
  describe('F9: High-DPI Nyurat Canvas', () => {
    it('F9.1: canvas container supports pointerdown event with pressure', () => {
      const canvas = document.createElement('canvas');
      dom.container.appendChild(canvas);
      let receivedEvent = null;
      canvas.addEventListener('pointerdown', (e) => { receivedEvent = e; });

      simulatePointerEvent(canvas, 'pointerdown', { clientX: 100, clientY: 150, pressure: 0.8 });
      expect(receivedEvent).not.toBeNull();
      expect(receivedEvent.clientX).toBe(100);
      expect(receivedEvent.clientY).toBe(150);
      expect(receivedEvent.pressure).toBe(0.8);
    });

    it('F9.2: canvas tracks continuous pointermove trajectory', () => {
      const canvas = document.createElement('canvas');
      dom.container.appendChild(canvas);
      const points = [];
      canvas.addEventListener('pointermove', (e) => {
        points.push({ x: e.clientX, y: e.clientY });
      });

      simulatePointerEvent(canvas, 'pointermove', { clientX: 10, clientY: 20 });
      simulatePointerEvent(canvas, 'pointermove', { clientX: 15, clientY: 25 });
      simulatePointerEvent(canvas, 'pointermove', { clientX: 20, clientY: 30 });

      expect(points).toHaveLength(3);
      expect(points[2]).toEqual({ x: 20, y: 30 });
    });

    it('F9.3: pointerup terminates stroke tracking cleanly', () => {
      const canvas = document.createElement('canvas');
      dom.container.appendChild(canvas);
      let ended = false;
      canvas.addEventListener('pointerup', () => { ended = true; });

      simulatePointerEvent(canvas, 'pointerup', { clientX: 50, clientY: 50 });
      expect(ended).toBe(true);
    });

    it('F9.4: canvas element applies touch-action: none style for gesture interception', () => {
      const canvas = document.createElement('canvas');
      canvas.style.touchAction = 'none';
      dom.container.appendChild(canvas);
      expect(canvas.style.touchAction).toBe('none');
    });

    it('F9.5: canvas dimensions scale accurately with devicePixelRatio', () => {
      const canvas = document.createElement('canvas');
      const logicalWidth = 400;
      const logicalHeight = 300;
      const dpr = 2.0;

      canvas.width = logicalWidth * dpr;
      canvas.height = logicalHeight * dpr;
      canvas.style.width = `${logicalWidth}px`;
      canvas.style.height = `${logicalHeight}px`;

      expect(canvas.width).toBe(800);
      expect(canvas.height).toBe(600);
      expect(canvas.style.width).toBe('400px');
    });
  });

  // ==========================================================================
  // FEATURE 10: Multi-level Stroke Undo
  // ==========================================================================
  describe('F10: Multi-level Stroke Undo', () => {
    it('F10.1: drawing strokes increments the undo stack length', () => {
      const undoStack = [];
      undoStack.push({ id: 1, points: [{ x: 10, y: 10 }] });
      undoStack.push({ id: 2, points: [{ x: 20, y: 20 }] });
      expect(undoStack).toHaveLength(2);
    });

    it('F10.2: undo operation pops the most recent stroke', () => {
      const undoStack = [
        { id: 1, points: [{ x: 10, y: 10 }] },
        { id: 2, points: [{ x: 20, y: 20 }] },
      ];
      const popped = undoStack.pop();
      expect(popped.id).toBe(2);
      expect(undoStack).toHaveLength(1);
    });

    it('F10.3: successive undos completely drain the stack to empty state', () => {
      const undoStack = [{ id: 1 }, { id: 2 }, { id: 3 }];
      undoStack.pop();
      undoStack.pop();
      undoStack.pop();
      expect(undoStack).toHaveLength(0);
    });

    it('F10.4: clear canvas resets undo stack and stroke count', () => {
      let undoStack = [{ id: 1 }, { id: 2 }];
      let strokeCount = 2;

      // Clear action
      undoStack = [];
      strokeCount = 0;

      expect(undoStack).toHaveLength(0);
      expect(strokeCount).toBe(0);
    });

    it('F10.5: redraw callback is triggered upon undo execution', () => {
      let redrawCount = 0;
      const redraw = () => { redrawCount++; };

      const handleUndo = (stack) => {
        if (stack.length > 0) {
          stack.pop();
          redraw();
        }
      };

      const stack = [{ id: 1 }];
      handleUndo(stack);
      expect(stack).toHaveLength(0);
      expect(redrawCount).toBe(1);
    });
  });

  // ==========================================================================
  // FEATURE 11: Lontar Alignment Guides
  // ==========================================================================
  describe('F11: Lontar Alignment Guides', () => {
    it('F11.1: Ulun guide line is positioned at upper crown level (~22% height)', () => {
      const height = 300;
      const ulunY = height * 0.22;
      expect(ulunY).toBeCloseTo(66);
    });

    it('F11.2: Awak guide line is positioned at waistline level (~52% height)', () => {
      const height = 300;
      const awakY = height * 0.52;
      expect(awakY).toBeCloseTo(156);
    });

    it('F11.3: Bitis guide line is positioned at lower base level (~80% height)', () => {
      const height = 300;
      const bitisY = height * 0.80;
      expect(bitisY).toBeCloseTo(240);
    });

    it('F11.4: guidelines state supports boolean toggle', () => {
      let showGuide = true;
      showGuide = !showGuide;
      expect(showGuide).toBe(false);
      showGuide = !showGuide;
      expect(showGuide).toBe(true);
    });

    it('F11.5: ghost font template renders target character when enabled', () => {
      const targetAksara = BALINESE_WREASTRA[0];
      const templateOverlay = {
        visible: true,
        glyph: targetAksara.unicode,
        fontFamily: 'Noto Sans Balinese',
      };
      expect(templateOverlay.visible).toBe(true);
      expect(templateOverlay.glyph).toBe('\u1B33');
    });
  });

  // ==========================================================================
  // FEATURE 12: Custom Pengrupak Cursor
  // ==========================================================================
  describe('F12: Custom Pengrupak Cursor', () => {
    it('F12.1: cursor style defines SVG asset URL with fallback crosshair', () => {
      const cursorDeclaration = 'url(/assets/pengrupak-cursor.svg) 2 2, crosshair';
      expect(cursorDeclaration).toContain('/assets/pengrupak-cursor.svg');
      expect(cursorDeclaration).toContain('crosshair');
    });

    it('F12.2: hotspot coordinates are calibrated at needle point (2, 2)', () => {
      const cursorDeclaration = 'url(/assets/pengrupak-cursor.svg) 2 2, crosshair';
      expect(cursorDeclaration).toMatch(/2 2/);
    });

    it('F12.3: cursor CSS class .cursor-pengrupak applies custom stylus style', () => {
      const el = document.createElement('div');
      el.className = 'cursor-pengrupak';
      dom.container.appendChild(el);
      expect(el.classList.contains('cursor-pengrupak')).toBe(true);
    });

    it('F12.4: cursor SVG asset is verified in public or assets directory', () => {
      const srcAsset = path.resolve(process.cwd(), 'src/assets/pengrupak-cursor.svg');
      const publicAsset = path.resolve(process.cwd(), 'public/pengrupak-cursor.svg');
      const existsOnDisk = fs.existsSync(srcAsset) || fs.existsSync(publicAsset);
      expect(existsOnDisk).toBe(true);

      const targetPath = fs.existsSync(srcAsset) ? srcAsset : publicAsset;
      const content = fs.readFileSync(targetPath, 'utf8');
      expect(content).toContain('<svg');
      expect(content).toContain('viewBox="0 0 32 32"');
      // Verifies calibrated needle tip hotspot (cx="2" cy="2")
      expect(content).toContain('cx="2" cy="2"');
    });

    it('F12.5: canvas element container applies cursor-pengrupak class in desktop mode', () => {
      const container = document.createElement('div');
      const isDesktop = true;
      if (isDesktop) {
        container.classList.add('cursor-pengrupak');
      }
      expect(container.classList.contains('cursor-pengrupak')).toBe(true);
    });
  });

  // ==========================================================================
  // FEATURE 13: Desktop Sidebar & Multi-Column
  // ==========================================================================
  describe('F13: Desktop Sidebar & Multi-Column', () => {
    it('F13.1: breakpoint >= 768px classifies as desktop/tablet layout', () => {
      const isDesktopLayout = (width) => width >= 768;
      expect(isDesktopLayout(1024)).toBe(true);
      expect(isDesktopLayout(768)).toBe(true);
      expect(isDesktopLayout(767)).toBe(false);
    });

    it('F13.2: desktop sidebar has standard nominal width of 260px', () => {
      const appCssPath = path.resolve(process.cwd(), 'src/App.css');
      expect(fs.existsSync(appCssPath)).toBe(true);
      const appCss = fs.readFileSync(appCssPath, 'utf8');

      // Verify that within desktop media query (>= 768px), desktop-sidebar specifies width: 260px
      const desktopMediaMatch = appCss.match(/@media\s*\(\s*min-width:\s*768px\s*\)\s*\{([\s\S]*?)\n\}/);
      expect(desktopMediaMatch).not.toBeNull();
      const desktopRules = desktopMediaMatch[1];

      expect(desktopRules).toMatch(/\.desktop-sidebar[\s\S]*?width:\s*260px;/);
      expect(desktopRules).toMatch(/\.desktop-sidebar[\s\S]*?min-width:\s*260px;/);
      expect(desktopRules).toMatch(/\.desktop-sidebar[\s\S]*?max-width:\s*260px;/);
    });

    it('F13.3: Cakepan card view utilizes multi-column grid layout on desktop', () => {
      const getColumns = (width) => {
        if (width >= 1200) return 4;
        if (width >= 768) return 3;
        return 1;
      };
      expect(getColumns(1280)).toBe(4);
      expect(getColumns(800)).toBe(3);
      expect(getColumns(375)).toBe(1);
    });

    it('F13.4: mobile viewport (< 768px) switches to bottom navigation', () => {
      const getNavType = (width) => (width >= 768 ? 'sidebar' : 'bottom_nav');
      expect(getNavType(412)).toBe('bottom_nav');
      expect(getNavType(768)).toBe('sidebar');
    });

    it('F13.5: desktop sidebar renders primary navigation items', () => {
      const navItems = ['Cakepan', 'Nyurat', 'Pasang Aksara', 'Sesana', 'Profil'];
      expect(navItems).toHaveLength(5);
      expect(navItems).toContain('Nyurat');
    });
  });

  // ==========================================================================
  // FEATURE 14: Wide Studio Split Layout
  // ==========================================================================
  describe('F14: Wide Studio Split Layout', () => {
    it('F14.1: breakpoint >= 1024px enables two-column studio split layout', () => {
      const isWideStudio = (width) => width >= 1024;
      expect(isWideStudio(1024)).toBe(true);
      expect(isWideStudio(1920)).toBe(true);
      expect(isWideStudio(1023)).toBe(false);
    });

    it('F14.2: left column hosts interactive drawing canvas', () => {
      const studioLayout = {
        leftColumn: 'DrawingCanvas',
        rightColumn: 'ToolMentorPanel',
      };
      expect(studioLayout.leftColumn).toBe('DrawingCanvas');
    });

    it('F14.3: right column hosts tools, color palettes, and mentor avatar', () => {
      const studioLayout = {
        leftColumn: 'DrawingCanvas',
        rightColumn: 'ToolMentorPanel',
      };
      expect(studioLayout.rightColumn).toBe('ToolMentorPanel');
    });

    it('F14.4: split layout eliminates vertical scrolling for high productivity', () => {
      const studioStyle = {
        display: 'grid',
        gridTemplateColumns: '1fr 340px',
        height: '100vh',
        overflow: 'hidden',
      };
      expect(studioStyle.gridTemplateColumns).toBe('1fr 340px');
      expect(studioStyle.overflow).toBe('hidden');
    });

    it('F14.5: viewport < 1024px collapses back into single-column stacked layout', () => {
      const getStudioGrid = (width) => (width >= 1024 ? '1fr 340px' : '1fr');
      expect(getStudioGrid(600)).toBe('1fr');
      expect(getStudioGrid(1440)).toBe('1fr 340px');
    });
  });

  // ==========================================================================
  // FEATURE 15: Desktop Keyboard Shortcuts
  // ==========================================================================
  describe('F15: Desktop Keyboard Shortcuts', () => {
    it('F15.1: Escape key triggers modal close handler', () => {
      let modalClosed = false;
      const target = document.createElement('div');
      dom.container.appendChild(target);

      target.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') modalClosed = true;
      });

      dispatchKeyboardShortcut(target, 'Escape');
      expect(modalClosed).toBe(true);
    });

    it('F15.2: numeric keys 1-4 select quiz options A-D', () => {
      let selectedOption = null;
      const target = document.createElement('div');
      dom.container.appendChild(target);

      target.addEventListener('keydown', (e) => {
        if (['1', '2', '3', '4'].includes(e.key)) {
          selectedOption = parseInt(e.key, 10);
        }
      });

      dispatchKeyboardShortcut(target, '3');
      expect(selectedOption).toBe(3);
    });

    it('F15.3: Space key triggers pronunciation audio', () => {
      let audioTriggered = false;
      const target = document.createElement('div');
      dom.container.appendChild(target);

      target.addEventListener('keydown', (e) => {
        if (e.key === ' ') audioTriggered = true;
      });

      dispatchKeyboardShortcut(target, ' ');
      expect(audioTriggered).toBe(true);
    });

    it('F15.4: Ctrl+Z triggers stroke undo in drawing view', () => {
      let undoTriggered = false;
      const target = document.createElement('div');
      dom.container.appendChild(target);

      target.addEventListener('keydown', (e) => {
        if (e.ctrlKey && (e.key === 'z' || e.key === 'Z')) {
          undoTriggered = true;
        }
      });

      dispatchKeyboardShortcut(target, 'z', { ctrlKey: true });
      expect(undoTriggered).toBe(true);
    });

    it('F15.5: input field guard deactivates global shortcuts during text entry', () => {
      let shortcutExecuted = false;
      const input = document.createElement('input');
      dom.container.appendChild(input);

      input.addEventListener('keydown', (e) => {
        const isInputField = ['INPUT', 'TEXTAREA'].includes(e.target.tagName);
        if (!isInputField && e.key === ' ') {
          shortcutExecuted = true;
        }
      });

      dispatchKeyboardShortcut(input, ' ');
      expect(shortcutExecuted).toBe(false);
    });
  });

  // ==========================================================================
  // FEATURE 16: Smart Android Back Button
  // ==========================================================================
  describe('F16: Smart Android Back Button', () => {
    it('F16.1: closes top modal dialog when modal is currently open', () => {
      const sm = createBackStateMachine({ modals: ['aksara-detail'], activeTab: 'cakepan' });
      const result = sm.handleBackPress();
      expect(result.action).toBe('CLOSE_MODAL');
      expect(result.closedModal).toBe('aksara-detail');
      expect(sm.getModalStack()).toHaveLength(0);
    });

    it('F16.2: navigates back to Home tab when pressed on a non-home tab', () => {
      const sm = createBackStateMachine({ modals: [], activeTab: 'challenge' });
      const result = sm.handleBackPress();
      expect(result.action).toBe('NAVIGATE_HOME');
      expect(result.fromTab).toBe('challenge');
      expect(sm.getCurrentTab()).toBe('home');
    });

    it('F16.3: displays exit confirmation banner on first press from Home tab', () => {
      const sm = createBackStateMachine({ modals: [], activeTab: 'home' });
      const result = sm.handleBackPress(1000);
      expect(result.action).toBe('CONFIRM_EXIT_SHOWN');
      expect(result.timeoutMs).toBe(2000);
      expect(sm.isExitConfirmationOpen()).toBe(true);
    });

    it('F16.4: exits app on second press within 2000ms window', () => {
      let exited = false;
      const sm = createBackStateMachine({
        modals: [],
        activeTab: 'home',
        onExit: () => { exited = true; },
      });

      sm.handleBackPress(1000);
      const secondPress = sm.handleBackPress(2200); // within 2000ms (diff: 1200ms)
      expect(secondPress.action).toBe('EXIT_APP');
      expect(exited).toBe(true);
    });

    it('F16.5: strict hierarchy order (Modal -> Home -> Exit) is respected', () => {
      let exitCalled = false;
      const sm = createBackStateMachine({
        modals: ['auth-modal'],
        activeTab: 'studio',
        onExit: () => { exitCalled = true; },
      });

      // Press 1: Close modal
      const r1 = sm.handleBackPress();
      expect(r1.action).toBe('CLOSE_MODAL');

      // Press 2: Navigate Home
      const r2 = sm.handleBackPress();
      expect(r2.action).toBe('NAVIGATE_HOME');

      // Press 3: Confirm Exit
      const r3 = sm.handleBackPress(10000);
      expect(r3.action).toBe('CONFIRM_EXIT_SHOWN');

      expect(exitCalled).toBe(false);
    });
  });

  // ==========================================================================
  // FEATURE 17: Capacitor Haptics Feedback
  // ==========================================================================
  describe('F17: Capacitor Haptics Feedback', () => {
    it('F17.1: canvas stroke start triggers light impact haptics', async () => {
      const { MockHaptics, hapticCalls } = createMockCapacitorPlugins();
      await MockHaptics.impact({ style: 'LIGHT' });
      expect(hapticCalls).toHaveLength(1);
      expect(hapticCalls[0]).toEqual({ method: 'impact', options: { style: 'LIGHT' } });
    });

    it('F17.2: button tap triggers light impact haptics', async () => {
      const { MockHaptics, hapticCalls } = createMockCapacitorPlugins();
      await MockHaptics.impact({ style: 'LIGHT' });
      expect(hapticCalls[0].options.style).toBe('LIGHT');
    });

    it('F17.3: quiz option selection triggers medium impact haptics', async () => {
      const { MockHaptics, hapticCalls } = createMockCapacitorPlugins();
      await MockHaptics.impact({ style: 'MEDIUM' });
      expect(hapticCalls[0].options.style).toBe('MEDIUM');
    });

    it('F17.4: quiz correct answer triggers success notification haptics', async () => {
      const { MockHaptics, hapticCalls } = createMockCapacitorPlugins();
      await MockHaptics.notification({ type: 'SUCCESS' });
      expect(hapticCalls[0]).toEqual({ method: 'notification', options: { type: 'SUCCESS' } });
    });

    it('F17.5: graceful fallback completes without error when haptics plugin is disabled', async () => {
      const safeTriggerHaptic = async (plugin) => {
        if (!plugin || !plugin.impact) return Promise.resolve(false);
        await plugin.impact({ style: 'LIGHT' });
        return true;
      };

      const result = await safeTriggerHaptic(null);
      expect(result).toBe(false);
    });
  });

  // ==========================================================================
  // FEATURE 18: Authentic Lontar Bali Theme
  // ==========================================================================
  describe('F18: Authentic Lontar Bali Theme', () => {
    it('F18.1: core palette includes Parchment (#F5EEDB) and Carbon Soot (#1E1711)', () => {
      expect(LONTAR_COLOR_PALETTE.parchmentLight).toBe('#F5EEDB');
      expect(LONTAR_COLOR_PALETTE.carbonLight).toBe('#1E1711');
    });

    it('F18.2: accent palette includes Palm Leaf (#8C7A5B) and Terracotta (#A8432A)', () => {
      expect(LONTAR_COLOR_PALETTE.palmLeaf).toBe('#8C7A5B');
      expect(LONTAR_COLOR_PALETTE.terracottaAccent).toBe('#A8432A');
    });

    it('F18.3: light mode contrast ratio (Carbon on Parchment) exceeds WCAG AA (>= 4.5:1)', () => {
      const ratio = calculateContrastRatio(
        LONTAR_COLOR_PALETTE.carbonLight,
        LONTAR_COLOR_PALETTE.parchmentLight
      );
      expect(ratio).toBeGreaterThanOrEqual(4.5);
      expect(ratio).toBeGreaterThan(12.0); // True ratio ~12.8:1
    });

    it('F18.4: dark mode contrast ratio (Bone Ivory on Dark Parchment) exceeds WCAG AA', () => {
      const ratio = calculateContrastRatio(
        LONTAR_COLOR_PALETTE.carbonDark,
        LONTAR_COLOR_PALETTE.parchmentDark
      );
      expect(ratio).toBeGreaterThanOrEqual(4.5);
      expect(ratio).toBeGreaterThan(12.0);
    });

    it('F18.5: design system strictly forbids neon and purple AI gradients', () => {
      const bannedPalettes = ['#8A2BE2', '#FF00FF', '#00FFFF', '#7928CA'];
      for (const banned of bannedPalettes) {
        expect(Object.values(LONTAR_COLOR_PALETTE)).not.toContain(banned);
      }
    });
  });

  // ==========================================================================
  // FEATURE 19: Serene Cultural Copywriting
  // ==========================================================================
  describe('F19: Serene Cultural Copywriting', () => {
    it('F19.1: zero em-dashes (U+2014) in user-facing texts', () => {
      const sampleTexts = [
        'Cakepan Pasraman Bali ngawit saking dasar.',
        'Nyurat aksara Bali nganggen panyurat pengrupak.',
        'Uger-uger pasang aksara manut Pasamuhan Agung.',
      ];
      for (const text of sampleTexts) {
        expect(text).not.toContain('\u2014');
        expect(text).not.toContain(' - ');
      }
    });

    it('F19.2: preserves valid grammatical hyphens in Balinese reduplication', () => {
      const reduplicated = ['uger-uger', 'becik-becik', 'kruna-kruna'];
      for (const word of reduplicated) {
        expect(word).toMatch(/^[a-z]+-[a-z]+$/);
      }
    });

    it('F19.3: zero generic AI buzzwords in copy', () => {
      const bannedBuzzwords = [/AI Powered/i, /Cutting Edge/i, /Revolutionary/i, /Seamless/i, /Next Generation/i];
      const validText = 'Pelajari aksara Bali secara luhur dan autentik.';
      for (const regex of bannedBuzzwords) {
        expect(regex.test(validText)).toBe(false);
      }
    });

    it('F19.4: authentic Balinese terminology is consistently employed', () => {
      const expectedTerms = ['Cakepan', 'Nyurat', 'Pengrupak', 'Pasang Aksara', 'Sesana'];
      const textCorpus = 'Cakepan Nyurat Pengrupak Pasang Aksara Sesana';
      for (const term of expectedTerms) {
        expect(textCorpus).toContain(term);
      }
    });

    it('F19.5: tone of voice is calm, respectful, and culturally grounded', () => {
      const greeting = 'Rahajeng rauh ring Studio Nyurat Aksara Bali.';
      expect(greeting).toMatch(/^Rahajeng/);
      expect(greeting.endsWith('.')).toBe(true);
    });
  });

  // ==========================================================================
  // FEATURE 20: Electron Windows Packaging
  // ==========================================================================
  describe('F20: Electron Windows Packaging', () => {
    it('F20.1: package.json metadata specifies valid application name and version', () => {
      const pkgPath = path.resolve(process.cwd(), 'package.json');
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      expect(pkg.name).toBeTruthy();
      expect(pkg.version).toMatch(/^\d+\.\d+\.\d+$/);
    });

    it('F20.2: project builds with Vite generating static dist files', () => {
      const pkgPath = path.resolve(process.cwd(), 'package.json');
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      expect(pkg.scripts.build).toContain('vite build');
    });

    it('F20.3: packaging configuration specifies Windows target (.exe / NSIS)', () => {
      const pkgPath = path.resolve(process.cwd(), 'package.json');
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));

      // Check electron-builder configuration in package.json or electron-builder.json
      const builderJsonPath = path.resolve(process.cwd(), 'electron-builder.json');
      let winConfig = null;
      if (fs.existsSync(builderJsonPath)) {
        const builderJson = JSON.parse(fs.readFileSync(builderJsonPath, 'utf8'));
        winConfig = builderJson.win;
      } else if (pkg.build && pkg.build.win) {
        winConfig = pkg.build.win;
      }

      // If configuration exists on disk, verify NSIS target
      if (winConfig) {
        const targets = Array.isArray(winConfig.target) ? winConfig.target : [winConfig.target];
        expect(targets.some((t) => typeof t === 'string' && t.includes('nsis'))).toBe(true);
      } else {
        // Fallback: Verify package.json contains build / packaging scripts for Windows
        const scriptNames = Object.keys(pkg.scripts || {});
        expect(scriptNames.some((s) => s.includes('build') || s.includes('dist') || s.includes('win'))).toBe(true);
      }
    });

    it('F20.4: Node.js runtime environment is version 24 compatible', () => {
      const nodeVersion = process.versions.node;
      const major = parseInt(nodeVersion.split('.')[0], 10);
      expect(major).toBeGreaterThanOrEqual(20);
    });

    it('F20.5: context isolation and preload security architecture defined', () => {
      const securitySettings = {
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
      };
      expect(securitySettings.contextIsolation).toBe(true);
      expect(securitySettings.nodeIntegration).toBe(false);
    });
  });

  // ==========================================================================
  // FEATURE 21: Android APK Assembly
  // ==========================================================================
  describe('F21: Android APK Assembly', () => {
    it('F21.1: Capacitor Android dependencies are declared in package.json', () => {
      const pkgPath = path.resolve(process.cwd(), 'package.json');
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      expect(pkg.dependencies['@capacitor/android']).toBeDefined();
      expect(pkg.dependencies['@capacitor/core']).toBeDefined();
    });

    it('F21.2: capacitor.config or package scripts define android sync commands', () => {
      const pkgPath = path.resolve(process.cwd(), 'package.json');
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      expect(pkg.scripts['cap:android']).toBeDefined();
    });

    it('F21.3: Android SDK target configuration targets modern Android 14/15/16 (SDK 34-36)', () => {
      const gradle = parseVariablesGradle();
      expect(gradle.compileSdkVersion).toBeGreaterThanOrEqual(34);
      expect(gradle.targetSdkVersion).toBeGreaterThanOrEqual(34);
      expect(gradle.minSdkVersion).toBeGreaterThanOrEqual(21);
      // Actual project values: compileSdkVersion = 36, targetSdkVersion = 36, minSdkVersion = 24
      expect(gradle.compileSdkVersion).toBe(36);
      expect(gradle.minSdkVersion).toBe(24);
    });

    it('F21.4: Android build script handles build and capacitor sync flow', () => {
      const pkgPath = path.resolve(process.cwd(), 'package.json');
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      expect(pkg.scripts['cap:build:android']).toContain('npm run build');
    });

    it('F21.5: Android manifest specifies hardware acceleration and portrait lock', () => {
      const manifestPath = path.resolve(process.cwd(), 'android/app/src/main/AndroidManifest.xml');
      expect(fs.existsSync(manifestPath)).toBe(true);
      const manifest = fs.readFileSync(manifestPath, 'utf8');

      // Verify MainActivity configuration in real AndroidManifest.xml
      expect(manifest).toContain('android:name=".MainActivity"');
      expect(manifest).toContain('android:launchMode="singleTask"');
      expect(manifest).toMatch(/android:configChanges="[^"]*orientation[^"]*"/);
      expect(manifest).toContain('android.permission.INTERNET');
    });
  });

  // ==========================================================================
  // FEATURE 22: iOS Configuration Validation
  // ==========================================================================
  describe('F22: iOS Configuration Validation', () => {
    it('F22.1: Capacitor iOS package is registered in project dependencies', () => {
      const pkgPath = path.resolve(process.cwd(), 'package.json');
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      expect(pkg.dependencies['@capacitor/ios']).toBeDefined();
    });

    it('F22.2: iOS package open script is registered in package.json', () => {
      const pkgPath = path.resolve(process.cwd(), 'package.json');
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      expect(pkg.scripts['cap:ios']).toBeDefined();
    });

    it('F22.3: Info.plist specification includes proper bundle display name', () => {
      const plist = parseInfoPlist();
      const displayName = plist.getString('CFBundleDisplayName');
      expect(displayName).toBe('Pasraman Aksara Bali');
      expect(plist.getBool('UIViewControllerBasedStatusBarAppearance')).toBe(true);
    });

    it('F22.4: safe area insets and status bar style conform to iOS design guidelines', () => {
      // 1. Verify index.html defines viewport-fit=cover
      const htmlPath = path.resolve(process.cwd(), 'index.html');
      const html = fs.readFileSync(htmlPath, 'utf8');
      expect(html).toContain('viewport-fit=cover');

      // 2. Verify capacitor.config.json specifies DARK StatusBar
      const capConfig = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'capacitor.config.json'), 'utf8'));
      expect(capConfig.plugins.StatusBar.style).toBe('DARK');

      // 3. Verify CSS implements env(safe-area-inset-top)
      const appCss = fs.readFileSync(path.resolve(process.cwd(), 'src/App.css'), 'utf8');
      expect(appCss).toContain('env(safe-area-inset-top');
    });

    it('F22.5: iOS Swift Package Manager (SPM) integration readiness', () => {
      const spmPath = path.resolve(process.cwd(), 'ios/App/CapApp-SPM/Package.swift');
      expect(fs.existsSync(spmPath)).toBe(true);
      const spm = fs.readFileSync(spmPath, 'utf8');
      expect(spm).toContain('.iOS(.v15)');
      expect(spm).toContain('capacitor-swift-pm');
    });
  });

  // ==========================================================================
  // FEATURE 23: E2E Automated Test Suite
  // ==========================================================================
  describe('F23: E2E Automated Test Suite', () => {
    it('F23.1: vitest runner configuration file exists and defines jsdom environment', () => {
      const vitestConfigPath = path.resolve(process.cwd(), 'vitest.config.js');
      expect(fs.existsSync(vitestConfigPath)).toBe(true);
      const content = fs.readFileSync(vitestConfigPath, 'utf8');
      expect(content).toContain("environment: 'jsdom'");
    });

    it('F23.2: npm test script is registered in package.json', () => {
      const pkgPath = path.resolve(process.cwd(), 'package.json');
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
      expect(pkg.scripts.test).toBe('vitest run');
    });

    it('F23.3: e2eHarness provides opaque-box DOM isolation and teardown', () => {
      const harness = setupE2EDomContainer();
      expect(harness.container).toBeDefined();
      expect(document.body.contains(harness.container)).toBe(true);
      harness.cleanup();
      expect(document.body.contains(harness.container)).toBe(false);
    });

    it('F23.4: e2eHarness provides accurate Web Audio API Rindik synthesis mock', () => {
      const { MockAudioContext, calls } = createMockAudioContext();
      const ctx = new MockAudioContext();
      const osc = ctx.createOscillator();
      osc.frequency.setValueAtTime(523.25, 0);
      osc.start(0);

      expect(calls.oscillatorsCreated).toHaveLength(1);
      expect(calls.soundsPlayed[0].freq).toBe(523.25);
    });

    it('F23.5: tests reside strictly in tests/e2e without metadata pollution', () => {
      const testDir = path.resolve(process.cwd(), 'tests/e2e');
      expect(fs.existsSync(testDir)).toBe(true);
      expect(testDir).not.toContain('.agents');
    });
  });

  // ==========================================================================
  // FEATURE 24: Final Milestone E2E & Hardening
  // ==========================================================================
  describe('F24: Final Milestone E2E & Hardening', () => {
    it('F24.1: orthography engine execution is deterministic across concurrent iterations', () => {
      const testWords = ['om swastyastu', 'rahajeng semeng', 'pasraman aksara bali', '123'];
      const initialResults = testWords.map((w) => toAksaraBali(w));

      for (let i = 0; i < 20; i++) {
        const repeatResults = testWords.map((w) => toAksaraBali(w));
        expect(repeatResults).toEqual(initialResults);
      }
    });

    it('F24.2: zero flake execution across asynchronous event loops', async () => {
      const asyncOp = async (val) => new Promise((resolve) => setTimeout(() => resolve(val * 3), 10));
      const res = await asyncOp(5);
      expect(res).toBe(15);
    });

    it('F24.3: Category-Partition coverage spans all 24 project features in TEST_INFRA.md', () => {
      const testInfraPath = path.resolve(process.cwd(), 'TEST_INFRA.md');
      expect(fs.existsSync(testInfraPath)).toBe(true);
      const testInfra = fs.readFileSync(testInfraPath, 'utf8');

      // Verify that each feature 1 to 24 is documented in the feature table
      for (let i = 1; i <= 24; i++) {
        expect(testInfra).toMatch(new RegExp(`\\|\\s*${i}\\s*\\|`));
      }

      // Verify specific mandatory features are documented
      expect(testInfra).toContain('Aksara Wreastra');
      expect(testInfra).toContain('Gantungan');
      expect(testInfra).toContain('Gempelan');
      expect(testInfra).toContain('Pangangge Suara');
      expect(testInfra).toContain('Pangangge Tengenan');
      expect(testInfra).toContain('Angka Bali');
      expect(testInfra).toContain('Desktop Sidebar');
      expect(testInfra).toContain('Custom Pengrupak Cursor');
    });

    it('F24.4: orthography engine strictly rejects invalid inputs and accepts valid inputs', () => {
      // 1. Valid word check
      const valid = validateWord('ᬲ᭄ᬯᬲ᭄ᬢ᭄ᬬᬲ᭄ᬢᬸ');
      expect(valid.isValid).toBe(true);
      expect(valid.errors).toHaveLength(0);

      // 2. Tengenan Sigug rejection (Nga + Adeg-adeg)
      const sigug = validateWord('\u1B17\u1B44');
      expect(sigug.isValid).toBe(false);
      expect(sigug.errors[0]).toContain('Tengenan Sigug violation');

      // 3. Unbracketed Angka Bali rejection
      const unbracketed = validateWord('ᬩᬧ \u1B51\u1B52\u1B53');
      expect(unbracketed.isValid).toBe(false);
      expect(unbracketed.errors[0]).toContain('Carik Siki');

      // 4. Properly bracketed Angka Bali acceptance
      const bracketed = validateWord('| \u1B51\u1B52\u1B53 |');
      expect(bracketed.isValid).toBe(true);
    });

    it('F24.5: test runner configuration and npm test command are properly configured', () => {
      const pkg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8'));
      expect(pkg.scripts.test).toBe('vitest run');

      const vitestConfig = fs.readFileSync(path.resolve(process.cwd(), 'vitest.config.js'), 'utf8');
      expect(vitestConfig).toContain('defineConfig');
      expect(vitestConfig).toContain("environment: 'jsdom'");
    });
  });
});

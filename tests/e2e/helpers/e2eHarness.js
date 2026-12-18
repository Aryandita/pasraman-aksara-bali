/**
 * Shared E2E Test Harness & Authoritative Balinese Orthography Oracle
 * 
 * Provides:
 * 1. Authoritative Balinese Unicode reference tables (Wreastra, 16 Gantungan, 2 Gempelan, Pangangge, Angka Bali)
 * 2. Balinese Language syllabus & Sor Singgih reference tables
 * 3. Lontar Bali design token palette & WCAG 2.1 contrast calculation
 * 4. DOM container setup & event simulators (Pointer Events, DPI scaling, Keyboard shortcuts)
 * 5. Mock AudioContext (Web Audio API Rindik synthesis)
 * 6. Mock Capacitor plugins (@capacitor/haptics, @capacitor/app)
 * 7. Orthographic rule validator oracle (Tengenan Sigug, conjunct placement, Carik delimiters)
 * 8. Real Pasang Aksara engine and dataset re-exports
 */

import {
  toAksaraBali,
  validateTengenan,
  validateWord,
  formatAngkaBali,
  getAksaraDetails,
} from '../../../src/utils/pasangAksaraEngine.js';
import aksaraDataset from '../../../src/data/aksara_dataset.json';
import learningSyllabus from '../../../src/data/learning_syllabus.json';

export {
  toAksaraBali,
  validateTengenan,
  validateWord,
  formatAngkaBali,
  getAksaraDetails,
  aksaraDataset,
  learningSyllabus,
};

// ============================================================================
// 1. AUTHORITATIVE BALINESE UNICODE TABLES (U+1B00 - U+1B7F)
// ============================================================================

export const BALINESE_WREASTRA = [
  { id: 'ha', nama: 'Ha', latin: 'ha', unicode: '\u1B33', hex: 'U+1B33', charName: 'BALINESE LETTER HA', anatomicalParts: { ulun: 'kiri atas', awak: 'tengah', bitis: 'kanan bawah' }, strokeCount: 3 },
  { id: 'na', nama: 'Na', latin: 'na', unicode: '\u1B26', hex: 'U+1B26', charName: 'BALINESE LETTER NA', anatomicalParts: { ulun: 'kiri atas', awak: 'tengah', bitis: 'kanan vertikal bergelombang' }, strokeCount: 3 },
  { id: 'ca', nama: 'Ca', latin: 'ca', unicode: '\u1B18', hex: 'U+1B18', charName: 'BALINESE LETTER CA', anatomicalParts: { ulun: 'mahkota tengah', awak: 'bunder', bitis: 'kaki melengkung ke dalam' }, strokeCount: 3 },
  { id: 'ra', nama: 'Ra', latin: 'ra', unicode: '\u1B2D', hex: 'U+1B2D', charName: 'BALINESE LETTER RA', anatomicalParts: { ulun: 'puncak lengkung', awak: 'ombak lurus', bitis: 'kanan bawah' }, strokeCount: 2 },
  { id: 'ka', nama: 'Ka', latin: 'ka', unicode: '\u1B13', hex: 'U+1B13', charName: 'BALINESE LETTER KA', anatomicalParts: { ulun: 'punuk ganda', awak: 'tengah', bitis: 'kalih vertikal' }, strokeCount: 3 },
  { id: 'da', nama: 'Da', latin: 'da', unicode: '\u1B24', hex: 'U+1B24', charName: 'BALINESE LETTER DA', anatomicalParts: { ulun: 'kiri atas', awak: 'lekuk cekung tengah', bitis: 'kanan bawah' }, strokeCount: 3 },
  { id: 'ta', nama: 'Ta', latin: 'ta', unicode: '\u1B22', hex: 'U+1B22', charName: 'BALINESE LETTER TA', anatomicalParts: { ulun: 'belah tengah', awak: 'lekukan kiri-kanan', bitis: 'bawah' }, strokeCount: 3 },
  { id: 'sa', nama: 'Sa', latin: 'sa', unicode: '\u1B32', hex: 'U+1B32', charName: 'BALINESE LETTER SA', anatomicalParts: { ulun: 'mahkota', awak: 'madaging carik', bitis: 'kanan bawah' }, strokeCount: 3 },
  { id: 'wa', nama: 'Wa', latin: 'wa', unicode: '\u1B2F', hex: 'U+1B2F', charName: 'BALINESE LETTER WA', anatomicalParts: { ulun: 'lengkung atas', awak: 'bunder alit', bitis: 'turun kanan' }, strokeCount: 2 },
  { id: 'la', nama: 'La', latin: 'la', unicode: '\u1B2E', hex: 'U+1B2E', charName: 'BALINESE LETTER LA', anatomicalParts: { ulun: 'kiri atas', awak: 'gelombang S', bitis: 'kanan bawah' }, strokeCount: 2 },
  { id: 'ma', nama: 'Ma', latin: 'ma', unicode: '\u1B2B', hex: 'U+1B2B', charName: 'BALINESE LETTER MA', anatomicalParts: { ulun: 'kiri melingkar', awak: 'jembatan tengah', bitis: 'tiang kanan' }, strokeCount: 3 },
  { id: 'ga', nama: 'Ga', latin: 'ga', unicode: '\u1B15', hex: 'U+1B15', charName: 'BALINESE LETTER GA', anatomicalParts: { ulun: 'lancip tajam', awak: 'tengah', bitis: 'tiang bergelombang' }, strokeCount: 3 },
  { id: 'ba', nama: 'Ba', latin: 'ba', unicode: '\u1B29', hex: 'U+1B29', charName: 'BALINESE LETTER BA', anatomicalParts: { ulun: 'cangkir terbuka', awak: 'kait dalam kanan', bitis: 'dasar cangkir' }, strokeCount: 2 },
  { id: 'nga', nama: 'Nga', latin: 'nga', unicode: '\u1B17', hex: 'U+1B17', charName: 'BALINESE LETTER NGA', anatomicalParts: { ulun: 'ombak atas', awak: 'tengah', bitis: 'ikuh menggantung' }, strokeCount: 2 },
  { id: 'pa', nama: 'Pa', latin: 'pa', unicode: '\u1B27', hex: 'U+1B27', charName: 'BALINESE LETTER PA', anatomicalParts: { ulun: 'kiri terbuka', awak: 'cangkir', bitis: 'lurus tegak kanan' }, strokeCount: 2 },
  { id: 'ja', nama: 'Ja', latin: 'ja', unicode: '\u1B1A', hex: 'U+1B1A', charName: 'BALINESE LETTER JA', anatomicalParts: { ulun: 'sayap kiri', awak: 'lekukan jero tengah', bitis: 'ekor naik kanan' }, strokeCount: 3 },
  { id: 'ya', nama: 'Ya', latin: 'ya', unicode: '\u1B2C', hex: 'U+1B2C', charName: 'BALINESE LETTER YA', anatomicalParts: { ulun: 'gelombang kiri', awak: 'tengah', bitis: 'gelombang kanan melebar' }, strokeCount: 2 },
  { id: 'nya', nama: 'Nya', latin: 'nya', unicode: '\u1B1C', hex: 'U+1B1C', charName: 'BALINESE LETTER NYA', anatomicalParts: { ulun: 'tiang mawak mahkota', awak: 'tengah', bitis: 'ekor kanan bawah' }, strokeCount: 3 },
];

export const BALINESE_GANTUNGAN = [
  { id: 'gantungan-ha', nama: 'Gantungan Ha', tipe: 'Gantungan', posisi: 'sor', baseConsonant: 'ha', unicodeSequence: '\u1B44\u1B33', hex: 'U+1B44 U+1B33' },
  { id: 'gantungan-na', nama: 'Gantungan Na', tipe: 'Gantungan', posisi: 'sor', baseConsonant: 'na', unicodeSequence: '\u1B44\u1B26', hex: 'U+1B44 U+1B26' },
  { id: 'gantungan-ca', nama: 'Gantungan Ca', tipe: 'Gantungan', posisi: 'sor', baseConsonant: 'ca', unicodeSequence: '\u1B44\u1B18', hex: 'U+1B44 U+1B18' },
  { id: 'gantungan-ra', nama: 'Gantungan Ra (Guwung)', tipe: 'Gantungan', posisi: 'sor', baseConsonant: 'ra', unicodeSequence: '\u1B44\u1B2D', hex: 'U+1B44 U+1B2D' },
  { id: 'gantungan-ka', nama: 'Gantungan Ka', tipe: 'Gantungan', posisi: 'sor', baseConsonant: 'ka', unicodeSequence: '\u1B44\u1B13', hex: 'U+1B44 U+1B13' },
  { id: 'gantungan-da', nama: 'Gantungan Da', tipe: 'Gantungan', posisi: 'sor', baseConsonant: 'da', unicodeSequence: '\u1B44\u1B24', hex: 'U+1B44 U+1B24' },
  { id: 'gantungan-ta', nama: 'Gantungan Ta', tipe: 'Gantungan', posisi: 'sor', baseConsonant: 'ta', unicodeSequence: '\u1B44\u1B22', hex: 'U+1B44 U+1B22' },
  { id: 'gantungan-wa', nama: 'Gantungan Wa (Suku Kembung)', tipe: 'Gantungan', posisi: 'sor', baseConsonant: 'wa', unicodeSequence: '\u1B44\u1B2F', hex: 'U+1B44 U+1B2F' },
  { id: 'gantungan-la', nama: 'Gantungan La', tipe: 'Gantungan', posisi: 'sor', baseConsonant: 'la', unicodeSequence: '\u1B44\u1B2E', hex: 'U+1B44 U+1B2E' },
  { id: 'gantungan-ma', nama: 'Gantungan Ma', tipe: 'Gantungan', posisi: 'sor', baseConsonant: 'ma', unicodeSequence: '\u1B44\u1B2B', hex: 'U+1B44 U+1B2B' },
  { id: 'gantungan-ga', nama: 'Gantungan Ga', tipe: 'Gantungan', posisi: 'sor', baseConsonant: 'ga', unicodeSequence: '\u1B44\u1B15', hex: 'U+1B44 U+1B15' },
  { id: 'gantungan-ba', nama: 'Gantungan Ba', tipe: 'Gantungan', posisi: 'sor', baseConsonant: 'ba', unicodeSequence: '\u1B44\u1B29', hex: 'U+1B44 U+1B29' },
  { id: 'gantungan-nga', nama: 'Gantungan Nga', tipe: 'Gantungan', posisi: 'sor', baseConsonant: 'nga', unicodeSequence: '\u1B44\u1B17', hex: 'U+1B44 U+1B17' },
  { id: 'gantungan-ja', nama: 'Gantungan Ja', tipe: 'Gantungan', posisi: 'sor', baseConsonant: 'ja', unicodeSequence: '\u1B44\u1B1A', hex: 'U+1B44 U+1B1A' },
  { id: 'gantungan-ya', nama: 'Gantungan Ya (Nania)', tipe: 'Gantungan', posisi: 'sor', baseConsonant: 'ya', unicodeSequence: '\u1B44\u1B2C', hex: 'U+1B44 U+1B2C' },
  { id: 'gantungan-nya', nama: 'Gantungan Nya', tipe: 'Gantungan', posisi: 'sor', baseConsonant: 'nya', unicodeSequence: '\u1B44\u1B1C', hex: 'U+1B44 U+1B1C' },
];

export const BALINESE_GEMPELAN = [
  { id: 'gempelan-sa', nama: 'Gempelan Sa', tipe: 'Gempelan', posisi: 'tengen', baseConsonant: 'sa', unicodeSequence: '\u1B44\u1B32', hex: 'U+1B44 U+1B32' },
  { id: 'gempelan-pa', nama: 'Gempelan Pa', tipe: 'Gempelan', posisi: 'tengen', baseConsonant: 'pa', unicodeSequence: '\u1B44\u1B27', hex: 'U+1B44 U+1B27' },
];

export const BALINESE_PANGANGGE_SUARA = [
  { id: 'tedong', nama: 'Tedong', kategori: 'Pangangge Suara', posisi: 'tengen', unicode: '\u1B35', hex: 'U+1B35', phonetic: '/aː/' },
  { id: 'ulu', nama: 'Ulu', kategori: 'Pangangge Suara', posisi: 'baduur', unicode: '\u1B36', hex: 'U+1B36', phonetic: '/i/' },
  { id: 'suku', nama: 'Suku', kategori: 'Pangangge Suara', posisi: 'beten', unicode: '\u1B38', hex: 'U+1B38', phonetic: '/u/' },
  { id: 'taling', nama: 'Taling', kategori: 'Pangangge Suara', posisi: 'kiwa', unicode: '\u1B3E', hex: 'U+1B3E', phonetic: '/e/' },
  { id: 'taling-tedong', nama: 'Taling Tedong', kategori: 'Pangangge Suara', posisi: 'kiwa-tengen', unicode: '\u1B3E\u1B35', hex: 'U+1B3E U+1B35', phonetic: '/o/' },
  { id: 'pepet', nama: 'Pepet', kategori: 'Pangangge Suara', posisi: 'baduur', unicode: '\u1B42', hex: 'U+1B42', phonetic: '/ə/' },
];

export const BALINESE_PANGANGGE_TENGENAN = [
  { id: 'cecek', nama: 'Cecek', kategori: 'Pangangge Tengenan', posisi: 'baduur', unicode: '\u1B02', hex: 'U+1B02', phonetic: '/-ŋ/' },
  { id: 'surang', nama: 'Surang', kategori: 'Pangangge Tengenan', posisi: 'baduur', unicode: '\u1B03', hex: 'U+1B03', phonetic: '/-r/' },
  { id: 'bisah', nama: 'Bisah', kategori: 'Pangangge Tengenan', posisi: 'tengen', unicode: '\u1B04', hex: 'U+1B04', phonetic: '/-h/' },
  { id: 'adeg-adeg', nama: 'Adeg-adeg', kategori: 'Pangangge Tengenan', posisi: 'tengen', unicode: '\u1B44', hex: 'U+1B44', phonetic: 'virama' },
];

export const BALINESE_ANGKA = [
  { digit: 0, nama: 'Bindu / Windu', unicode: '\u1B50', hex: 'U+1B50' },
  { digit: 1, nama: 'Siki / Besik', unicode: '\u1B51', hex: 'U+1B51' },
  { digit: 2, nama: 'Kalih / Dua', unicode: '\u1B52', hex: 'U+1B52' },
  { digit: 3, nama: 'Tiga / Telu', unicode: '\u1B53', hex: 'U+1B53' },
  { digit: 4, nama: 'Papat', unicode: '\u1B54', hex: 'U+1B54' },
  { digit: 5, nama: 'Lima', unicode: '\u1B55', hex: 'U+1B55' },
  { digit: 6, nama: 'Enem / Nem', unicode: '\u1B56', hex: 'U+1B56' },
  { digit: 7, nama: 'Pitu', unicode: '\u1B57', hex: 'U+1B57' },
  { digit: 8, nama: 'Kutus', unicode: '\u1B58', hex: 'U+1B58' },
  { digit: 9, nama: 'Sia / Sanga', unicode: '\u1B59', hex: 'U+1B59' },
];

export const BALINESE_PUNCTUATION = {
  carikSiki: '\u1B5E',     // ᭞ or |
  carikPareren: '\u1B5F',  // ᭟ or ||
  pasalinan: '\u1B5A',
};

// ============================================================================
// 2. BALINESE SYLLABUS & SOR SINGGIH KNOWLEDGE BASE
// ============================================================================

export const BALINESE_SYLLABUS = {
  unit1_panyapa: [
    { phrase: 'Om Swastyastu', arti: 'Salam luhur kaslametan', konteks: 'Universal greeting' },
    { phrase: 'Rahajeng Semeng', arti: 'Selamat pagi (06.00-11.00 WITA)', konteks: 'Morning greeting' },
    { phrase: 'Rahajeng Tengai', arti: 'Selamat siang (11.00-15.00 WITA)', konteks: 'Noon greeting' },
    { phrase: 'Rahajeng Sande', arti: 'Selamat sore (15.00-18.30 WITA)', konteks: 'Evening greeting' },
    { phrase: 'Rahajeng Wengi', arti: 'Selamat malam (18.30-selesai)', konteks: 'Night greeting' },
    { phrase: 'Matur Suksma', arti: 'Terima kasih luhur', konteks: 'Gratitude' },
    { phrase: 'Suksma Mewali', arti: 'Terima kasih kembali', konteks: 'Response to gratitude' },
    { phrase: 'Kenken Kabare?', arti: 'Bagaimana kabarmu?', konteks: 'Inquiring state' },
  ],
  unit2_kulawarga_angga: {
    kulawarga: [
      { istilah: 'Bapa / Ajik', makna: 'Ayah / Bapak' },
      { istilah: 'Mémé / Biang', makna: 'Ibu' },
      { istilah: 'Panak / Oka', makna: 'Anak kandung' },
      { istilah: 'Pekak / Kaki', makna: 'Kakek' },
      { istilah: 'Dadong / Niang', makna: 'Nenek' },
      { istilah: 'Beli', makna: 'Kakak laki-laki' },
      { istilah: 'Mbok', makna: 'Kakak perempuan' },
      { istilah: 'Adi', makna: 'Adik' },
    ],
    angga_sarira: [
      { kruna: 'Sirah / Prabu', arti: 'Kepala' },
      { kruna: 'Panyingakan / Mata', arti: 'Mata' },
      { kruna: 'Karna / Kuping', arti: 'Telinga' },
      { kruna: 'Cangkem', arti: 'Mulut' },
      { kruna: 'Lima / Tangan', arti: 'Tangan' },
      { kruna: 'Bitis / Cokor', arti: 'Kaki' },
    ]
  },
  unit3_rahina_wilangan: {
    wilangan: [
      { angka: 1, kruna: 'Siki / Besik' },
      { angka: 10, kruna: 'Dasa' },
      { angka: 11, kruna: 'Solas' },
      { angka: 12, kruna: 'Roras' },
      { angka: 13, kruna: 'Telulas' },
      { angka: 20, kruna: 'Duang Dasa' },
      { angka: 25, kruna: 'Selawe' },
      { angka: 30, kruna: 'Telung Dasa' },
      { angka: 50, kruna: 'Seket' },
      { angka: 100, kruna: 'Satus' },
      { angka: 1000, kruna: 'Siu' },
    ]
  },
  unit4_sor_singgih: [
    { register: 'ASI', fullName: 'Basa Alus Singgih', purpose: 'Menghormati orang ketiga atau lawan bicara yang patut dihormati', example: 'Ida Bagus sampun marayunan.' },
    { register: 'ASO', fullName: 'Basa Alus Sor', purpose: 'Merendahkan diri sendiri di hadapan orang lain secara santun', example: 'Titiang nunas pamit mantuk.' },
    { register: 'AMA', fullName: 'Basa Alus Madia', purpose: 'Percakapan halus umum dan netral sehari-hari', example: 'Tiang nenten uning.' },
    { register: 'Andap', fullName: 'Basa Andap / Kepara', purpose: 'Bahasa lumrah sesama sahabat sebaya atau akrab', example: 'Ia suba teka uli carik.' },
  ]
};

// ============================================================================
// 3. LONTAR BALI DESIGN SYSTEM TOKENS & CONTRAST ORACLE
// ============================================================================

export const LONTAR_COLOR_PALETTE = {
  parchmentLight: '#F5EEDB',
  parchmentDark: '#1C1714',
  carbonLight: '#1E1711',
  carbonDark: '#EDE5D8',
  palmLeaf: '#8C7A5B',
  terracottaAccent: '#A8432A',
};

/**
 * Calculates WCAG 2.1 relative luminance from hex color string
 */
export function calculateRelativeLuminance(hex) {
  const cleanHex = hex.replace('#', '');
  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  const toLinear = (c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const R = toLinear(r);
  const G = toLinear(g);
  const B = toLinear(b);

  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}

/**
 * Calculates WCAG 2.1 contrast ratio between two hex colors
 */
export function calculateContrastRatio(hex1, hex2) {
  const lum1 = calculateRelativeLuminance(hex1);
  const lum2 = calculateRelativeLuminance(hex2);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return (brightest + 0.05) / (darkest + 0.05);
}

// ============================================================================
// 4. PASANG AKSARA ORTHOGRAPHY ORACLE VALIDATOR
// ============================================================================

export function validateTengenanSigugOracle(cluster) {
  // Nga + Adeg-adeg (\u1B17\u1B44) -> Forbidden (must be Cecek \u1B02)
  if (cluster.includes('\u1B17\u1B44')) {
    return { isValid: false, violation: 'SIGUG_NGA', correction: '\u1B02' };
  }
  // Ra + Adeg-adeg (\u1B2D\u1B44) -> Forbidden (must be Surang \u1B03)
  if (cluster.includes('\u1B2D\u1B44')) {
    return { isValid: false, violation: 'SIGUG_RA', correction: '\u1B03' };
  }
  // Ha + Adeg-adeg (\u1B33\u1B44) -> Forbidden (must be Bisah \u1B04)
  if (cluster.includes('\u1B33\u1B44')) {
    return { isValid: false, violation: 'SIGUG_HA', correction: '\u1B04' };
  }
  return { isValid: true };
}

export function formatAngkaBaliOracle(number) {
  const numStr = String(number);
  let balineseDigits = '';
  for (const ch of numStr) {
    if (ch >= '0' && ch <= '9') {
      const idx = parseInt(ch, 10);
      balineseDigits += BALINESE_ANGKA[idx].unicode;
    } else {
      balineseDigits += ch;
    }
  }
  return `| ${balineseDigits} |`;
}

// ============================================================================
// 5. DOM & EVENT SIMULATION HARNESS
// ============================================================================

/**
 * Creates and sets up an isolated DOM container in jsdom
 */
export function setupE2EDomContainer() {
  const container = document.createElement('div');
  container.id = 'e2e-root-container';
  document.body.appendChild(container);

  return {
    container,
    cleanup: () => {
      if (container.parentNode) {
        container.parentNode.removeChild(container);
      }
    }
  };
}

/**
 * Simulates Pointer Events with coordinates, pressure, and devicePixelRatio
 */
export function simulatePointerEvent(element, eventType, options = {}) {
  const event = new MouseEvent(eventType, {
    bubbles: true,
    cancelable: true,
    clientX: options.clientX || 0,
    clientY: options.clientY || 0,
    button: options.button || 0,
  });

  // Polyfill pointer-specific properties
  Object.defineProperty(event, 'pointerId', { value: options.pointerId || 1 });
  Object.defineProperty(event, 'pointerType', { value: options.pointerType || 'pen' });
  Object.defineProperty(event, 'pressure', { value: options.pressure !== undefined ? options.pressure : 0.5 });
  Object.defineProperty(event, 'width', { value: options.width || 1 });
  Object.defineProperty(event, 'height', { value: options.height || 1 });

  element.dispatchEvent(event);
  return event;
}

/**
 * Simulates a continuous drawing gesture across multiple points
 */
export function simulateDrawStroke(canvas, points = []) {
  if (points.length === 0) return;

  simulatePointerEvent(canvas, 'pointerdown', {
    clientX: points[0].x,
    clientY: points[0].y,
    pressure: points[0].p || 0.5,
  });

  for (let i = 1; i < points.length; i++) {
    simulatePointerEvent(canvas, 'pointermove', {
      clientX: points[i].x,
      clientY: points[i].y,
      pressure: points[i].p || 0.5,
    });
  }

  const last = points[points.length - 1];
  simulatePointerEvent(canvas, 'pointerup', {
    clientX: last.x,
    clientY: last.y,
    pressure: 0,
  });
}

// ============================================================================
// 6. MOCK WEB AUDIO API RINDIK SYNTHESIZER
// ============================================================================

export function createMockAudioContext() {
  const calls = {
    oscillatorsCreated: [],
    gainNodesCreated: [],
    soundsPlayed: []
  };

  class MockGainNode {
    constructor() {
      this.gain = {
        value: 1,
        setValueAtTime: (val, t) => { this.gain.value = val; },
        exponentialRampToValueAtTime: (val, t) => { this.gain.value = val; },
        linearRampToValueAtTime: (val, t) => { this.gain.value = val; },
      };
      calls.gainNodesCreated.push(this);
    }
    connect(dest) {}
  }

  class MockOscillatorNode {
    constructor() {
      this.type = 'sine';
      this.frequency = {
        value: 440,
        setValueAtTime: (val, t) => { this.frequency.value = val; }
      };
      this.started = false;
      this.stopped = false;
      calls.oscillatorsCreated.push(this);
    }
    connect(dest) {}
    start(time = 0) {
      this.started = true;
      calls.soundsPlayed.push({ freq: this.frequency.value, type: this.type, time });
    }
    stop(time = 0) {
      this.stopped = true;
    }
  }

  class MockAudioContext {
    constructor() {
      this.currentTime = 0;
      this.state = 'running';
      this.destination = {};
    }
    createOscillator() {
      return new MockOscillatorNode();
    }
    createGain() {
      return new MockGainNode();
    }
    close() {
      this.state = 'closed';
      return Promise.resolve();
    }
  }

  return {
    MockAudioContext,
    calls
  };
}

// ============================================================================
// 7. MOCK CAPACITOR NATIVE PLUGINS (@capacitor/haptics & @capacitor/app)
// ============================================================================

export function createMockCapacitorPlugins() {
  const hapticCalls = [];
  const appCalls = {
    backButtonListeners: [],
    exitAppCalled: 0
  };

  const MockHaptics = {
    impact: async (options) => {
      hapticCalls.push({ method: 'impact', options });
      return Promise.resolve();
    },
    notification: async (options) => {
      hapticCalls.push({ method: 'notification', options });
      return Promise.resolve();
    },
    vibrate: async (options) => {
      hapticCalls.push({ method: 'vibrate', options });
      return Promise.resolve();
    },
    selectionStart: async () => {
      hapticCalls.push({ method: 'selectionStart' });
      return Promise.resolve();
    },
    selectionChanged: async () => {
      hapticCalls.push({ method: 'selectionChanged' });
      return Promise.resolve();
    },
    selectionEnd: async () => {
      hapticCalls.push({ method: 'selectionEnd' });
      return Promise.resolve();
    }
  };

  const MockCapApp = {
    addListener: (eventName, listener) => {
      if (eventName === 'backButton') {
        appCalls.backButtonListeners.push(listener);
      }
      return {
        remove: () => {
          const idx = appCalls.backButtonListeners.indexOf(listener);
          if (idx !== -1) appCalls.backButtonListeners.splice(idx, 1);
        }
      };
    },
    exitApp: async () => {
      appCalls.exitAppCalled++;
      return Promise.resolve();
    },
    simulateBackButton: () => {
      const listeners = [...appCalls.backButtonListeners];
      for (const listener of listeners) {
        listener({ canGoBack: false });
      }
    }
  };

  return {
    MockHaptics,
    MockCapApp,
    hapticCalls,
    appCalls
  };
}

// ============================================================================
// 8. ANDROID BACK BUTTON STATE MACHINE ORACLE
// ============================================================================

export function createBackStateMachine({ modals = [], activeTab = 'home', onExit = () => {} }) {
  let modalStack = [...modals];
  let currentTab = activeTab;
  let exitConfirmationOpen = false;
  let lastHomeBackPress = 0;

  return {
    getModalStack: () => [...modalStack],
    getCurrentTab: () => currentTab,
    isExitConfirmationOpen: () => exitConfirmationOpen,
    openModal: (modalId) => modalStack.push(modalId),
    closeModal: () => modalStack.pop(),
    setTab: (tab) => { currentTab = tab; exitConfirmationOpen = false; },
    handleBackPress: (timestamp = Date.now()) => {
      // Priority 1: If any modal open -> Close top modal
      if (modalStack.length > 0) {
        const closed = modalStack.pop();
        return { handled: true, action: 'CLOSE_MODAL', closedModal: closed };
      }

      // Priority 2: If not in home tab -> Return to home tab
      if (currentTab !== 'home') {
        const prevTab = currentTab;
        currentTab = 'home';
        return { handled: true, action: 'NAVIGATE_HOME', fromTab: prevTab };
      }

      // Priority 3: On home tab -> Exit confirmation with 2000ms debounce
      const timeSinceLast = timestamp - lastHomeBackPress;
      if (timeSinceLast >= 0 && timeSinceLast <= 2000 && lastHomeBackPress > 0) {
        onExit();
        return { handled: true, action: 'EXIT_APP' };
      } else {
        lastHomeBackPress = timestamp;
        exitConfirmationOpen = true;
        return { handled: true, action: 'CONFIRM_EXIT_SHOWN', timeoutMs: 2000 };
      }
    }
  };
}

// ============================================================================
// 9. KEYBOARD SHORTCUT DISPATCHER & INPUT GUARD
// ============================================================================

export function dispatchKeyboardShortcut(target, key, modifiers = {}) {
  const event = new KeyboardEvent('keydown', {
    key,
    bubbles: true,
    cancelable: true,
    ctrlKey: modifiers.ctrlKey || false,
    metaKey: modifiers.metaKey || false,
    shiftKey: modifiers.shiftKey || false,
    altKey: modifiers.altKey || false,
  });

  target.dispatchEvent(event);
  return event;
}

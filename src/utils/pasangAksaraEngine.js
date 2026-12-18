import aksaraDataset from '../data/aksara_dataset.json';

const WREASTRA_MAP = {
  ng: '\u1B17',
  ny: '\u1B1C',
  h: '\u1B33',
  n: '\u1B26',
  c: '\u1B18',
  r: '\u1B2D',
  k: '\u1B13',
  d: '\u1B24',
  t: '\u1B22',
  s: '\u1B32',
  w: '\u1B2F',
  l: '\u1B2E',
  m: '\u1B2B',
  g: '\u1B15',
  b: '\u1B29',
  p: '\u1B27',
  j: '\u1B1A',
  y: '\u1B2C'
};

const VOWEL_MARKS = {
  a: '',
  i: '\u1B36',
  u: '\u1B38',
  e: '\u1B3E',
  é: '\u1B3E',
  ě: '\u1B42',
  ê: '\u1B42',
  o: '\u1B40',
  ā: '\u1B35',
  aa: '\u1B35'
};

const BALI_DIGITS = {
  '0': '\u1B50',
  '1': '\u1B51',
  '2': '\u1B52',
  '3': '\u1B53',
  '4': '\u1B54',
  '5': '\u1B55',
  '6': '\u1B56',
  '7': '\u1B57',
  '8': '\u1B58',
  '9': '\u1B59'
};

const PEPET_WORDS = {
  semeng: [true, true],
  rahajeng: [false, false, true],
  melajah: [true, false],
  melaib: [true, false],
  semeton: [true, true, false],
  kemanten: [true, true],
  keneh: [true, true],
  beneh: [true, true],
  teka: [true, false],
  pules: [false, true],
  sirep: [false, true],
  besik: [true, false],
  enem: [true, true],
  seket: [true, false],
  cenik: [true, false],
  bedik: [true, false],
  jegeg: [true, false],
  kedas: [true, false],
  selem: [true, false],
  seger: [true, false],
  sekar: [true, false],
  peteng: [true, false]
};

// Established spellings that the letter-by-letter converter cannot infer.
const ATTESTED_WORD_FORMS = new Map([
  ['gangga', 'ᬕᬗ᭄ᬕ'],
  ['cihna', 'ᬘᬶᬳ᭄ᬦ'],
  ['om', 'ᬒᬁ'],
  ['tiang', 'ᬢᬶᬬᬂ'],
  ['aksara', 'ᬅᬓ᭄ᬱᬭ']
]);

const SIGUG_REGEX = /[\u1B17\u1B2D\u1B33](?:\s+\u1B44|\u1B44(?![\u1B13-\u1B33]))/;
const BALI_DIGIT_REGEX = /[\u1B50-\u1B59]/;
const STANDALONE_BALI_INTEGER_REGEX = /^\s*[\u1B50-\u1B59]+\s*$/;
const CARIK_SIKI = '᭞';
// Accept the previous ASCII bars when checking existing text.
const CARIK_BRACKETED_REGEX = /([᭞|])\s*[\u1B50-\u1B59\s.,/-]+\s*\1/g;

/**
 * Validates Balinese cluster coda against Tengenan Sigug and Medial Adeg-adeg rules.
 * Word-final Nga/Ra/Ha use Cecek/Surang/Bisah. Medial conjuncts are checked separately.
 */
export function validateTengenan(cluster) {
  if (!cluster || typeof cluster !== 'string') {
    return { isValid: true };
  }

  if (SIGUG_REGEX.test(cluster)) {
    return { isValid: false, violation: 'SIGUG' };
  }

  const medialAdegRegex = /\u1B44(?!\s*[\u1B13-\u1B33]|$|[|.,;?!:\u1B5E\u1B5F"'()[\]-])/;
  if (medialAdegRegex.test(cluster)) {
    return { isValid: false, violation: 'MEDIAL_ADEG_ADEG' };
  }

  return { isValid: true };
}

/**
 * Formats numeric string or number into Balinese digits flanked by Carik Siki delimiters.
 */
export function formatAngkaBali(number) {
  if (number === null || number === undefined) return '';
  const str = String(number).trim();
  if (!str) return '';

  let balineseDigits = '';
  for (const ch of str) {
    balineseDigits += BALI_DIGITS[ch] !== undefined ? BALI_DIGITS[ch] : ch;
  }
  return `${CARIK_SIKI}${balineseDigits}${CARIK_SIKI}`;
}

/**
 * Looks up detailed metadata for Wreastra, Gantungan, Gempelan, Pangangge, or Angka.
 */
export function getAksaraDetails(unicodeOrName) {
  if (unicodeOrName === null || unicodeOrName === undefined) return null;
  const query = String(unicodeOrName).trim();
  if (!query) return null;

  const qLower = query.toLowerCase();
  const qHex = query.toUpperCase();

  const isConjunctQuery = query.startsWith('-');
  const collections = isConjunctQuery
    ? [
        aksaraDataset.gantungan || [],
        aksaraDataset.gempelan || [],
        aksaraDataset.wreastra || [],
        aksaraDataset.pangangge || [],
        aksaraDataset.angkaBali || []
      ]
    : [
        aksaraDataset.wreastra || [],
        aksaraDataset.gantungan || [],
        aksaraDataset.gempelan || [],
        aksaraDataset.pangangge || [],
        aksaraDataset.angkaBali || []
      ];

  // Pass 1: Exact matches across prioritized collections
  for (const list of collections) {
    for (const item of list) {
      if (item.unicode === query || item.kombinasi === query) return item;
      if (item.hex && item.hex.toUpperCase() === qHex) return item;
      if (item.id && item.id.toLowerCase() === qLower) return item;
      if (item.nama && item.nama.toLowerCase() === qLower) return item;
      if (item.latin && item.latin.toLowerCase() === qLower) return item;
      if (item.angka !== undefined && String(item.angka) === query) return item;
    }
  }

  // Pass 2: Hyphen-prefixed fallback for queries without dash
  if (!isConjunctQuery) {
    for (const list of collections) {
      for (const item of list) {
        if (item.latin && item.latin.toLowerCase() === '-' + qLower) return item;
      }
    }
  }

  return null;
}

/**
 * Validates a word in Latin or Balinese script for orthographic correctness.
 */
export function validateWord(input) {
  if (!input || typeof input !== 'string') {
    return { isValid: false, tokens: [], errors: ['Input cannot be empty'] };
  }

  const errors = [];
  const tokens = [];

  const tengenanCheck = validateTengenan(input);
  if (!tengenanCheck.isValid) {
    if (tengenanCheck.violation === 'SIGUG') {
      errors.push('Tengenan Sigug violation: untuk -ng, -r, atau -h pada akhir kata, gunakan Cecek (ᬂ), Surang (ᬃ), atau Bisah (ᬄ).');
    } else if (tengenanCheck.violation === 'MEDIAL_ADEG_ADEG') {
      errors.push('Medial Adeg-adeg violation: Adeg-adeg in the middle of a word must be followed by a consonant');
    }
  }

  if (BALI_DIGIT_REGEX.test(input) && !STANDALONE_BALI_INTEGER_REGEX.test(input)) {
    const stripped = input.replace(CARIK_BRACKETED_REGEX, '');
    if (BALI_DIGIT_REGEX.test(stripped)) {
      errors.push('Apit angka Bali dalam teks dengan Carik Siki (᭞…᭞)');
    }
  }

  if (/\u1B36\u1B38|\u1B38\u1B36|\u1B36\u1B42|\u1B42\u1B36|\u1B38\u1B42|\u1B42\u1B38/.test(input)) {
    errors.push('Conflicting vowel diacritics stacked on single consonant');
  }

  let i = 0;
  while (i < input.length) {
    const ch = input[i];
    if (ch === '\u1B44' && i + 1 < input.length && /[\u1B13-\u1B33]/.test(input[i + 1])) {
      const conjunctGlyph = ch + input[i + 1];
      const details = getAksaraDetails(conjunctGlyph);
      tokens.push({
        type: conjunctGlyph === '\u1B44\u1B32' || conjunctGlyph === '\u1B44\u1B27' ? 'gempelan' : 'gantungan',
        value: conjunctGlyph,
        details
      });
      i += 2;
    } else {
      const details = getAksaraDetails(ch);
      let type = 'unknown';
      if (/[\u1B13-\u1B33]/.test(ch)) type = 'wreastra';
      else if (/[\u1B35-\u1B43]/.test(ch)) type = 'suara';
      else if (/[\u1B02-\u1B04\u1B44]/.test(ch)) type = 'tengenan';
      else if (/[\u1B50-\u1B59]/.test(ch)) type = 'angka';
      else if (ch === '|' || ch === '\u1B5E' || ch === '\u1B5F') type = 'carik';
      else if (/\s/.test(ch)) type = 'whitespace';
      else if (/[a-zA-Z]/.test(ch)) type = 'latin';

      tokens.push({ type, value: ch, details });
      i++;
    }
  }

  return {
    isValid: errors.length === 0,
    tokens,
    errors
  };
}

/**
 * Transliterates a single Latin word to Balinese Unicode.
 */
function transliterateSingleWord(word) {
  const w = word.toLowerCase();
  if (ATTESTED_WORD_FORMS.has(w)) return ATTESTED_WORD_FORMS.get(w);
  let result = '';
  let i = 0;
  const len = w.length;
  let syllableIdx = 0;

  const isPepetWord = PEPET_WORDS[w];

  while (i < len) {
    let c = '';
    if (w.startsWith('ng', i)) {
      c = 'ng';
      i += 2;
    } else if (w.startsWith('ny', i)) {
      c = 'ny';
      i += 2;
    } else if (WREASTRA_MAP[w[i]]) {
      c = w[i];
      i += 1;
    }

    if (c) {
      const baseAksara = WREASTRA_MAP[c];

      if (i >= len) {
        if (c === 'ng') result += '\u1B02';
        else if (c === 'r') result += '\u1B03';
        else if (c === 'h') result += '\u1B04';
        else result += baseAksara + '\u1B44';
        break;
      }

      let vowel = '';
      if (w[i] === 'e' || w[i] === 'é' || w[i] === 'ě' || w[i] === 'ê') {
        if (w[i] === 'ě' || w[i] === 'ê') vowel = 'ě';
        else if (w[i] === 'é') vowel = 'e';
        else if (isPepetWord && isPepetWord[syllableIdx]) vowel = 'ě';
        else if (w.startsWith('me', i-1) && len > 4 && syllableIdx === 0) vowel = 'ě';
        else vowel = 'e';
        i++;
      } else if ('aiuo'.includes(w[i])) {
        vowel = w[i];
        i++;
      } else if (w.startsWith('aa', i) || w[i] === 'ā') {
        vowel = 'aa';
        i += (w[i] === 'ā' ? 1 : 2);
      }

      if (vowel) {
        result += baseAksara + VOWEL_MARKS[vowel];
        syllableIdx++;

        if (w.startsWith('ng', i) && (i + 2 === len || !'aiueoéěêā'.includes(w[i + 2]))) {
          result += '\u1B02';
          i += 2;
        } else if (w[i] === 'r' && (i + 1 === len || !'aiueoéěêā'.includes(w[i + 1]))) {
          result += '\u1B03';
          i += 1;
        } else if (w[i] === 'h' && (i + 1 === len || !'aiueoéěêā'.includes(w[i + 1]))) {
          result += '\u1B04';
          i += 1;
        }
      } else {
        if (c === 'ng') {
          result += '\u1B02';
        } else if (c === 'r') {
          result += '\u1B03';
        } else if (c === 'h') {
          result += '\u1B04';
        } else {
          result += baseAksara + '\u1B44';
        }
      }
    } else if ('aiueoéěê'.includes(w[i])) {
      const v = w[i];
      i++;
      if (v === 'a') result += '\u1B33';
      else if (v === 'i') result += '\u1B33\u1B36';
      else if (v === 'u') result += '\u1B33\u1B38';
      else if (v === 'e' || v === 'é') result += '\u1B33\u1B3E';
      else if (v === 'ě' || v === 'ê') result += '\u1B33\u1B42';
      else if (v === 'o') result += '\u1B33\u1B40';
      syllableIdx++;
    } else {
      result += w[i];
      i++;
    }
  }

  return result;
}

/**
 * Transliterates Latin text to Aksara Bali Unicode with support for words, spaces, and numbers.
 */
export function toAksaraBali(latinText) {
  if (!latinText || typeof latinText !== 'string' || !latinText.trim()) return '';

  const tokens = latinText.split(/(\s+|[0-9]+|[.,!?;:])/);
  return tokens.map(token => {
    if (!token) return '';
    if (/^\s+$/.test(token)) return token;
    if (/^[0-9]+$/.test(token)) return formatAngkaBali(token);
    if (/^[.,!?;:]$/.test(token)) return token;
    return transliterateSingleWord(token);
  }).join('');
}

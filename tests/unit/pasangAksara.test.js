import { describe, it, expect } from 'vitest';
import aksaraDataset from '../../src/data/aksara_dataset.json';
import pasangAksaraExamples from '../../src/data/pasang_aksara_examples.json';
import learningSyllabus from '../../src/data/learning_syllabus.json';
import {
  validateWord,
  toAksaraBali,
  getAksaraDetails,
  validateTengenan,
  formatAngkaBali
} from '../../src/utils/pasangAksaraEngine.js';

describe('Suite 1: Aksara Dataset Completeness & Schema Integrity', () => {
  it('must contain exactly 18 Aksara Wreastra items', () => {
    expect(aksaraDataset.wreastra).toHaveLength(18);
  });

  it('must ensure every Wreastra has id, nama, latin, unicode, hex, kategori, deskripsi, urutanGoresan', () => {
    const requiredKeys = ['id', 'nama', 'latin', 'unicode', 'hex', 'kategori', 'deskripsi', 'urutanGoresan'];
    aksaraDataset.wreastra.forEach(item => {
      requiredKeys.forEach(key => {
        expect(item, `Wreastra ${item.id} missing ${key}`).toHaveProperty(key);
        expect(item[key], `Wreastra ${item.id} has empty ${key}`).toBeTruthy();
      });
    });
  });

  it('must verify all 18 Wreastra Unicode hex codes match official Balinese Block (U+1B13 - U+1B33)', () => {
    const wreastraMap = {
      ha: 'U+1B33', na: 'U+1B26', ca: 'U+1B18', ra: 'U+1B2D', ka: 'U+1B13',
      da: 'U+1B24', ta: 'U+1B22', sa: 'U+1B32', wa: 'U+1B2F', la: 'U+1B2E',
      ma: 'U+1B2B', ga: 'U+1B15', ba: 'U+1B29', nga: 'U+1B17', pa: 'U+1B27',
      ja: 'U+1B1A', ya: 'U+1B2C', nya: 'U+1B1C'
    };
    aksaraDataset.wreastra.forEach(item => {
      expect(item.hex).toBe(wreastraMap[item.id]);
    });
  });

  it('must contain exactly 16 Gantungan items with virama prefix U+1B44 and posisi sor', () => {
    expect(aksaraDataset.gantungan).toHaveLength(16);
    aksaraDataset.gantungan.forEach(g => {
      expect(g.kombinasi.charCodeAt(0)).toBe(0x1B44);
      expect(g.posisi.toLowerCase()).toContain('beten');
      expect(g.latin).toBeTruthy();
    });
  });

  it('must contain exactly 2 Gempelan items (Sa and Pa) with posisi tengen', () => {
    expect(aksaraDataset.gempelan).toHaveLength(2);
    const ids = aksaraDataset.gempelan.map(g => g.id);
    expect(ids).toContain('gempelan_sa');
    expect(ids).toContain('gempelan_pa');
    aksaraDataset.gempelan.forEach(g => {
      expect(g.kombinasi.charCodeAt(0)).toBe(0x1B44);
      expect(g.posisi.toLowerCase()).toContain('tengen');
    });
  });

  it('must verify total conjunct items (16 Gantungan + 2 Gempelan) equals 18, corresponding to 18 Wreastra', () => {
    const totalConjuncts = aksaraDataset.gantungan.length + aksaraDataset.gempelan.length;
    expect(totalConjuncts).toBe(18);
  });

  it('must contain all Pangangge Suara and Pangangge Tengenan including Taling Tedong', () => {
    const ids = aksaraDataset.pangangge.map(p => p.id);
    expect(ids).toContain('tedung');
    expect(ids).toContain('ulu');
    expect(ids).toContain('suku');
    expect(ids).toContain('taling');
    expect(ids).toContain('pepet');
    expect(ids).toContain('surang');
    expect(ids).toContain('cecek');
    expect(ids).toContain('bisah');
    expect(ids).toContain('adeg_adeg');
    expect(ids).toContain('taling_tedong');
  });

  it('must contain 10 Angka Bali items (0-9) mapping to U+1B50 through U+1B59', () => {
    expect(aksaraDataset.angkaBali).toHaveLength(10);
    for (let i = 0; i <= 9; i++) {
      const item = aksaraDataset.angkaBali.find(a => a.angka === i);
      expect(item).toBeDefined();
      expect(item.unicode.charCodeAt(0)).toBe(0x1B50 + i);
    }
  });
});

describe('Suite 2: Pasang Aksara Engine: Character Details Lookup', () => {
  it('should find aksara by Latin phoneme', () => {
    const res = getAksaraDetails('ka');
    expect(res).toBeDefined();
    expect(res.unicode).toBe('ᬓ');
    expect(res.hex).toBe('U+1B13');
  });

  it('should distinguish conjuncts from base consonants when querying hyphenated Latin', () => {
    const gantunganKa = getAksaraDetails('-ka');
    expect(gantunganKa).toBeDefined();
    expect(gantunganKa.id).toBe('gantungan_ka');
    expect(gantunganKa.kombinasi).toBe('᭄ᬓ');

    const gempelanSa = getAksaraDetails('-sa');
    expect(gempelanSa).toBeDefined();
    expect(gempelanSa.id).toBe('gempelan_sa');
    expect(gempelanSa.kombinasi).toBe('᭄ᬲ');

    const baseKa = getAksaraDetails('ka');
    expect(baseKa).toBeDefined();
    expect(baseKa.id).toBe('ka');
    expect(baseKa.kategori).toBe('Aksara Wreastra');

    const gempelanPa = getAksaraDetails('-pa');
    expect(gempelanPa).toBeDefined();
    expect(gempelanPa.id).toBe('gempelan_pa');

    const gantunganHa = getAksaraDetails('-ha');
    expect(gantunganHa).toBeDefined();
    expect(gantunganHa.id).toBe('gantungan_ha');
  });

  it('should return null for negative number queries', () => {
    expect(getAksaraDetails('-1')).toBeNull();
  });

  it('should find aksara by Unicode character', () => {
    const res = getAksaraDetails('ᬳ');
    expect(res).toBeDefined();
    expect(res.id).toBe('ha');
  });

  it('should find aksara by Hex code', () => {
    const res = getAksaraDetails('U+1B32');
    expect(res).toBeDefined();
    expect(res.nama).toBe('Sa');
  });

  it('should return null or undefined gracefully for non-existent query', () => {
    const res = getAksaraDetails('xyz_invalid');
    expect(res).toBeFalsy();
  });
});

describe('Suite 3: Pasang Aksara Engine: Gantungan & Gempelan Conjunct Rules', () => {
  it('should produce Gempelan Sa (᭄ᬲ) when Sa follows a closed consonant', () => {
    const aksara = toAksaraBali('paksi');
    expect(aksara).toContain('ᬓ᭄ᬲ');
  });

  it('should produce Gempelan Pa (᭄ᬧ) when Pa follows a closed consonant', () => {
    const aksara = toAksaraBali('tanpa');
    expect(aksara).toContain('ᬦ᭄ᬧ');
  });

  it('should subjoin Gantungan underneath (sor) for non-Sa/Pa consonants', () => {
    const aksara = toAksaraBali('bakti');
    expect(aksara).toContain('ᬓ᭄ᬢ');
  });

  it('should support Guwung (Gantungan Ra ᭄ᬭ) and Nania (Gantungan Ya ᭄ᬬ)', () => {
    expect(toAksaraBali('cakra')).toContain('ᬓ᭄ᬭ');
    expect(toAksaraBali('satya')).toContain('ᬢ᭄ᬬ');
  });
});

describe('Suite 4: Pasang Aksara Engine: Pangangge Suara & Tengenan Rules', () => {
  it('should attach vowel diacritics correctly to base consonants', () => {
    expect(toAksaraBali('ki')).toBe('ᬓᬶ');
    expect(toAksaraBali('ku')).toBe('ᬓᬸ');
    expect(toAksaraBali('ke')).toBe('ᬓᬾ');
    expect(toAksaraBali('ko')).toBe('ᬓᭀ');
  });

  it('should apply Cecek (ᬂ) for final -ng coda', () => {
    expect(toAksaraBali('wayang')).toBe('ᬯᬬᬂ');
    expect(toAksaraBali('semeng')).toBe('ᬲᭂᬫᭂᬂ');
  });

  it('should apply Surang (ᬃ) for final -r coda', () => {
    expect(toAksaraBali('matur')).toBe('ᬫᬢᬸᬃ');
    expect(toAksaraBali('pasir')).toBe('ᬧᬲᬶᬃ');
  });

  it('should apply Bisah (ᬄ) for final -h coda', () => {
    expect(toAksaraBali('melajah')).toBe('ᬫᭂᬮᬚᬄ');
    expect(toAksaraBali('pasih')).toBe('ᬧᬲᬶᬄ');
  });

  it('should apply Adeg-adeg (᭄) only at the end of word for non-ng/r/h consonants', () => {
    expect(toAksaraBali('jalak')).toBe('ᬚᬮᬓ᭄');
  });

  it('should produce Cecek for initial vowel followed by medial ng before consonant', () => {
    const angkaAksara = toAksaraBali('angka');
    expect(angkaAksara).toBe('ᬳᬂᬓ');
    expect(angkaAksara).toContain('\u1B02');
    expect(angkaAksara).not.toContain('\u1B17\u1B44');
    const angkaCheck = validateWord(angkaAksara);
    expect(angkaCheck.isValid).toBe(true);
    expect(angkaCheck.errors).toHaveLength(0);

    const angklungAksara = toAksaraBali('angklung');
    expect(angklungAksara).toContain('\u1B02');
    expect(validateWord(angklungAksara).isValid).toBe(true);

    const ongkaraAksara = toAksaraBali('ongkara');
    expect(ongkaraAksara).toContain('\u1B02');
    expect(validateWord(ongkaraAksara).isValid).toBe(true);
  });
});

describe('Suite 5: Tengenan Sigug & Orthographic Validation', () => {
  it('must strictly forbid Nga + Adeg-adeg (ᬗ᭄), enforcing Cecek', () => {
    const res = validateTengenan('ᬗ᭄');
    expect(res.isValid).toBe(false);
    expect(res.violation).toBe('SIGUG');
  });

  it('must strictly forbid Ra + Adeg-adeg (ᬭ᭄), enforcing Surang', () => {
    const res = validateTengenan('ᬭ᭄');
    expect(res.isValid).toBe(false);
    expect(res.violation).toBe('SIGUG');
  });

  it('must strictly forbid Ha + Adeg-adeg (ᬳ᭄), enforcing Bisah', () => {
    const res = validateTengenan('ᬳ᭄');
    expect(res.isValid).toBe(false);
    expect(res.violation).toBe('SIGUG');
  });

  it('must detect whitespace-separated Tengenan Sigug bypass attempts', () => {
    expect(validateTengenan('\u1B17 \u1B44').violation).toBe('SIGUG');
    expect(validateTengenan('\u1B2D \u1B44').violation).toBe('SIGUG');
    expect(validateTengenan('\u1B33 \u1B44').violation).toBe('SIGUG');
    expect(validateTengenan('\u1B17\t\u1B44').violation).toBe('SIGUG');
    expect(validateTengenan('\u1B17\n\u1B44').violation).toBe('SIGUG');
  });

  it('must validate correct usage of Cecek, Surang, and Bisah', () => {
    expect(validateTengenan('ᬂ').isValid).toBe(true);
    expect(validateTengenan('ᬃ').isValid).toBe(true);
    expect(validateTengenan('ᬄ').isValid).toBe(true);
  });

  it('must validate words ending in Adeg-adeg followed by punctuation as valid coda', () => {
    expect(validateTengenan('\u1B18\u1B2E\u1B13\u1B44|').isValid).toBe(true);
    expect(validateTengenan('\u1B18\u1B2E\u1B13\u1B44\u1B5E').isValid).toBe(true);
    expect(validateTengenan('\u1B18\u1B2E\u1B13\u1B44\u1B5F').isValid).toBe(true);
    expect(validateTengenan('\u1B18\u1B2E\u1B13\u1B44.').isValid).toBe(true);
    expect(validateTengenan('\u1B18\u1B2E\u1B13\u1B44,').isValid).toBe(true);
    expect(validateTengenan('\u1B18\u1B2E\u1B13\u1B44?').isValid).toBe(true);
  });

  it('must validate multi-word phrases where words end with Adeg-adeg before whitespace or punctuation', () => {
    const omRes = validateWord(toAksaraBali('Om Swastyastu'));
    expect(omRes.isValid).toBe(true);
    expect(omRes.errors).toEqual([]);

    const panakRes = validateWord(toAksaraBali('panak bapa'));
    expect(panakRes.isValid).toBe(true);
    expect(panakRes.errors).toEqual([]);

    const kenkenRes = validateWord(toAksaraBali('Kenken Kabare?'));
    expect(kenkenRes.isValid).toBe(true);
    expect(kenkenRes.errors).toEqual([]);

    const becikRes = validateWord(toAksaraBali('Becik-becik Kemanten'));
    expect(becikRes.isValid).toBe(true);
    expect(becikRes.errors).toEqual([]);

    const anakRes = validateWord(toAksaraBali('anak cenik'));
    expect(anakRes.isValid).toBe(true);
    expect(anakRes.errors).toEqual([]);
  });
});

describe('Suite 6: Angka Bali Formatting with Carik Siki Delimiters', () => {
  it('must enclose single digit with Carik Siki', () => {
    const formatted = formatAngkaBali(1);
    expect(formatted).toBe('᭞᭑᭞');
  });

  it('must format multi-digit numbers correctly', () => {
    expect(formatAngkaBali(2026)).toBe('᭞᭒᭐᭒᭖᭞');
    expect(formatAngkaBali('45')).toBe('᭞᭔᭕᭞');
  });

  it('requires Carik Siki in text and allows standalone digits', () => {
    expect(validateWord('᭑').isValid).toBe(true);
    expect(validateWord('ᬩᬧ ᭞᭑᭞').isValid).toBe(true);
    const check = validateWord('ᬩᬧ ᭑');
    expect(check.isValid).toBe(false);
    expect(check.errors.some(e => e.includes('Carik') || e.includes('delimit'))).toBe(true);
  });
});

describe('Suite 7: Learning Syllabus Architecture & Completeness', () => {
  it('must contain exactly 4 core units in learning_syllabus.json', () => {
    expect(learningSyllabus.units).toHaveLength(4);
    const unitNumbers = learningSyllabus.units.map(u => u.unitNumber);
    expect(unitNumbers).toEqual([1, 2, 3, 4]);
  });

  it('must contain all required greetings in Unit 1', () => {
    const u1 = learningSyllabus.units.find(u => u.unitNumber === 1);
    const terms = u1.items.map(i => i.term);
    expect(terms).toContain('Om Swastyastu');
    expect(terms).toContain('Rahajeng Semeng');
    expect(terms).toContain('Rahajeng Tengai');
    expect(terms).toContain('Rahajeng Sande');
    expect(terms).toContain('Rahajeng Wengi');
    expect(terms).toContain('Matur Suksma');
    expect(terms).toContain('Suksma Mewali');
    expect(terms).toContain('Kenken Kabare?');
  });

  it('must contain family and human body terms in Unit 2', () => {
    const u2 = learningSyllabus.units.find(u => u.unitNumber === 2);
    const ids = u2.items.map(i => i.id);
    expect(ids).toContain('fam_bapa');
    expect(ids).toContain('fam_meme');
    expect(ids).toContain('fam_panak');
    expect(ids).toContain('fam_pekak');
    expect(ids).toContain('fam_dadong');
    expect(ids).toContain('fam_mbok');
    expect(ids).toContain('fam_beli');
    expect(ids).toContain('fam_adi');
    expect(ids).toContain('body_sirah');
    expect(ids).toContain('body_mata');
    expect(ids).toContain('body_karna');
    expect(ids).toContain('body_cangkem');
    expect(ids).toContain('body_lima');
    expect(ids).toContain('body_cokor');
  });

  it('must contain daily verbs, places, and numerals in Unit 3', () => {
    const u3 = learningSyllabus.units.find(u => u.unitNumber === 3);
    expect(u3.verbs).toBeDefined();
    expect(u3.places).toBeDefined();
    expect(u3.numerals).toBeDefined();
    const numeralValues = u3.numerals.map(n => n.val);
    expect(numeralValues).toContain(1);
    expect(numeralValues).toContain(10);
    expect(numeralValues).toContain(25);
    expect(numeralValues).toContain(50);
    expect(numeralValues).toContain(100);
    expect(numeralValues).toContain(1000);
  });

  it('must explain all 4 Sor Singgih levels (ASI, ASO, AMA, Andap) with rules in Unit 4', () => {
    const u4 = learningSyllabus.units.find(u => u.unitNumber === 4);
    const codes = u4.levels.map(l => l.code);
    expect(codes).toContain('ASI');
    expect(codes).toContain('ASO');
    expect(codes).toContain('AMA');
    expect(codes).toContain('Andap');
    expect(u4.syntaxPatterns).toBeDefined();
    expect(u4.syntaxPatterns.elements).toHaveLength(4);
  });
});

describe('Suite 8: Antislop Copywriting & Cultural Compliance', () => {
  it('must not contain em dashes in user-facing text in datasets', () => {
    const datasetString = JSON.stringify(aksaraDataset);
    const syllabusString = JSON.stringify(learningSyllabus);
    expect(datasetString).not.toMatch(/—| - /);
    expect(syllabusString).not.toMatch(/—| - /);
  });

  it('must not contain generic AI buzzwords in datasets', () => {
    const regex = /(AI Powered|Cutting Edge|Revolutionary|Seamless|Next Generation)/i;
    expect(JSON.stringify(aksaraDataset)).not.toMatch(regex);
    expect(JSON.stringify(learningSyllabus)).not.toMatch(regex);
  });
});


describe('Contoh Pasang Aksara Bali 2023', () => {
  it.each(pasangAksaraExamples.examples)('$latin: $topic', ({ latin, aksara, catalogId }) => {
    expect(toAksaraBali(latin)).toBe(aksara);
    expect(validateWord(aksara).errors).toEqual([]);
    if (catalogId) {
      const cards = [...aksaraDataset.gantungan, ...aksaraDataset.gempelan, ...aksaraDataset.pangangge];
      expect(cards.find(card => card.id === catalogId)?.contoh).toMatchObject({ kata: latin, aksara });
    }
  });
});


describe('Keselarasan tantangan kalimat', () => {
  it.each(aksaraDataset.sentenceChallenges)('$latin', ({ latin, aksaraFull, tiles }) => {
    const placedGlyphs = [...tiles].sort((a, b) => a.order - b.order).map(tile => tile.glyph).join('');
    expect(placedGlyphs).toBe(aksaraFull.replace(/\s/g, ''));
    expect(toAksaraBali(latin)).toBe(aksaraFull);
    const greeting = learningSyllabus.units[0].items.find(item => item.term === latin);
    if (greeting) expect(greeting.aksara).toBe(aksaraFull);
  });
});

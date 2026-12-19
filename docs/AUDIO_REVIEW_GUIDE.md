# Panduan Review Pelafalan & Naskah Rekaman Basa Bali

Dokumen ini digunakan oleh penutur asli Basa Bali untuk meninjau ketepatan pelafalan serta merekam berkas audio otentik (`.ogg` atau `.mp3`) yang akan diputar otomatis oleh aplikasi **Pasraman Aksara Bali**. Bila suatu `audioId` belum memiliki berkas rekaman di [manifest.json](file:///d:/Aplikasi%20Bali/public/audio/manifest.json), aplikasi otomatis fallback ke *Web Speech API* (`ban` lalu `id-ID`).

---

## 1. Spesifikasi Rekaman
- **Format:** `.ogg` (Opus, disarankan karena ukuran kecil & tajam) atau `.mp3` (mono, 64–96 kbps, 44.1 kHz).
- **Ruangan:** Minim gema/noise, normalisasi volume rata sekitar `-16 LUFS`.
- **Intonasi:** Wajar, tenang, jelas, kecepatan sedikit pelan untuk pembelajar pemula.
- **Lokasi simpan:** `public/audio/<nama-file>`

---

## 2. Prioritas Utama — Unit 4 (Sor Singgih & Pola Lengkara)

| `audioId` | Nama File Target | Teks Latin | Aksara Bali | Catatan Fonetik untuk Reviewer |
|---|---|---|---|---|
| `unit4_asi` | `unit4_asi.ogg` | Ida sampun marayunan. | ᬳᬶᬤ ᬲᬫ᭄ᬧᬸᬦ᭄ ᬫᬭᬬᬸᬦᬦ᭄᭟ | Periksa tekanan *marayunan*, vokal *a* akhir/pepet, serta jeda wajar. |
| `unit4_aso` | `unit4_aso.ogg` | Titiang jagi budal. | ᬢᬶᬢᬶᬬᬂ ᬚᬕᬶ ᬩᬸᬤᬮ᭄᭟ | Periksa bunyi *-ng* akhir pada *titiang* dan *-l* jelas pada *budal*. |
| `unit4_ama` | `unit4_ama.ogg` | Tiang ampun nunas. | ᬢᬶᬬᬂ ᬳᬫ᭄ᬧᬸᬦ᭄ ᬦᬸᬦᬲ᭄᭟ | Periksa bunyi *-ng* pada *tiang* dan *-s* akhir pada *nunas*. |
| `unit4_andap` | `unit4_andap.ogg` | Ia lakar teka. | ᬳᬶᬬ ᬮᬓᬃ ᬢᭂᬓ᭟ | Perhatikan vokal **pepet** (`ə`) pada *teka* (`təkə`), bukan *é* taling. |
| `unit4_syntax` | `unit4_syntax.ogg` | I Bapa mamula padi di carik. | ᬳᬶ ᬩᬧ ᬫᬫᬸᬮ ᬧᬤᬶ ᬤᬶ ᬘᬭᬶᬓ᭄᭟ | Jeda alami antarklausa: *I Bapa / mamula padi / di carik*. |

---

## 3. Prioritas Lanjutan — Panyapa & Contoh Utama (Unit 1–2)

| `audioId` | Nama File Target | Teks Latin | Catatan Fonetik untuk Reviewer |
|---|---|---|---|
| `panyapa_om_swastyastu` | `panyapa_om_swastyastu.ogg` | Om Swastyastu | Pengucapan sakral yang tenang, *-tu* jelas. |
| `panyapa_rahajeng_semeng` | `panyapa_rahajeng_semeng.ogg` | Rahajeng Semeng | **Pepet** pada *-jeng* dan *se-meng*, bunyi *-ng* halus di akhir. |
| `panyapa_rahajeng_tengai` | `panyapa_rahajeng_tengai.ogg` | Rahajeng Tengai | **Pepet** pada *te-ngai*, perhatikan diftong *-ai*. |
| `panyapa_rahajeng_sande` | `panyapa_rahajeng_sande.ogg` | Rahajeng Sande | Vokal **é** taling pada *sandé* (berbeda dari pepet). |
| `panyapa_rahajeng_wengi` | `panyapa_rahajeng_wengi.ogg` | Rahajeng Wengi | **Pepet** pada *we-ngi* (`wəŋi`). |
| `panyapa_matur_suksma` | `panyapa_matur_suksma.ogg` | Matur Suksma | Bunyi akhir *-a* melemah alami (`suksmə`). |
| `panyapa_suksma_mewali` | `panyapa_suksma_mewali.ogg` | Suksma Mewali | Vokal **é** taling pada *méwali*. |
| `place_umah` | `place_umah.ogg` | Umah | Contoh bunyi *-h* akhir (Bisah). |
| `place_pasih` | `place_pasih.ogg` | Pasih | Contoh bunyi *-h* akhir (Bisah). |

Daftar `audioId` lengkap untuk seluruh kartu Unit 1–3 mengikuti field `id` pada [src/data/learning_syllabus.json](file:///d:/Aplikasi%20Bali/src/data/learning_syllabus.json) (dan `<id>_contoh` untuk tombol audio contoh kalimat).

---

## 4. Cara Mendaftarkan Rekaman ke Aplikasi
1. Letakkan file audio hasil rekaman (mis. `unit4_asi.ogg`) ke folder `public/audio/`.
2. Daftarkan pasangan `audioId` → nama file di [public/audio/manifest.json](file:///d:/Aplikasi%20Bali/public/audio/manifest.json):
   ```json
   {
     "version": 1,
     "basePath": "./audio/",
     "files": {
       "unit4_asi": "unit4_asi.ogg",
       "unit4_aso": "unit4_aso.ogg",
       "unit4_ama": "unit4_ama.ogg",
       "unit4_andap": "unit4_andap.ogg",
       "unit4_syntax": "unit4_syntax.ogg"
     }
   }
   ```
3. Jalankan `npm.cmd run build` (dan `npx.cmd cap sync` bila merilis Android/iOS). Aplikasi akan langsung memutar rekaman tersebut saat tombol 🔊 ditekan.

---

## 5. Lembar Catatan Reviewer
- **Nama Reviewer / Asal Dialek:** `................................`
- **Tanggal Review:** `................................`
- **Catatan Revisi Pelafalan / Ejaan:**
  - `................................`

![Pasraman Aksara Bali](store-assets/banner-github.png)

# 🏛️ Pasraman Aksara Bali — Aplikasi Malajah Nyurat & Sastra Lontar

Aplikasi mobile interaktif berbasis **React + Vite** anggen malajah nyurat, ngwacen, miwah ngerakit **Aksara Bali** antuk atmosfer **Basa Bali Alus** sakadi ring pasraman lontar Bali.

## ✨ Fitur Utama
- **📜 Cakepan Sastra Jangkep:** 18 Aksara Wreastra (Ha–Nya), 16 Gantungan, 2 Gempelan, 10 tanda Pangangge, dan 10 digit Bali (0–9) di katalog.
- **✍️ Sanggar Nyurat Lontar:** Kanvas interaktif antuk validasi koridor piksel presisi, pilihan mangsi lontar (*Tingkih*, *Prada Mas*, *Arang*), miwah uger-uger urutan goresan pengrupak.
- **⚔️ Kalangan Pasanggihan (4 Mode):**
  1. **Ngerakit Keping Lengkara:** Nyusun kecap aksara dados lengkara jangkep.
  2. **Nyurat Lengkara Lontar:** Nyurat kecap aksara saka siki ring luur ental.
  3. **Uji Gancaran (5 Pitaken):** Pitaken becat Wreastra & Gantungan.
  4. **Labuh Galah (45 Detik):** Mode kecepatan antuk *combo multiplier* XP.
- **🎵 Synthesizer Tabuh Rindik Bali (100% Offline):** Menggunakan Web Audio API murni antuk laras *Pelog Selisir* tanpa berkas MP3 eksternal.
- **🎭 Kanti Pasraman Interaktif:** **Bagus Sastra** & **Sekar Laksmi** lengkap antuk ekspresi SVG dinamis miwah suara pandu (*Web Speech API*).
- **🔒 Keamanan & Penyimpanan Per-Akun:** Sandi pengguna di-*hash* dengan *salted cryptographic digest* (tanpa *plaintext*), zona waktu akurat **WITA (`Asia/Makassar`)**, serta isolasi progres per akun.

## Rujukan materi

- Kaidah aksara, angka dalam kalimat, dan ejaan Latin mengikuti contoh pada Bab II dan III [Pedoman Pasang Aksara Bali dan Ejaan Huruf Latin Bahasa Bali, Dinas Kebudayaan Provinsi Bali (2023)](https://id.scribd.com/document/999648220/Pedoman-Pasang-Aks-Bali-Pasamuhan-Agung-2023-1). Angka dalam kalimat diapit Carik Siki (᭞), yang dikodekan sebagai [U+1B5E dalam Unicode](https://unicode.org/Public/18.0.0/charts/nameslist/1b00/).
- Rujukan kosakata dan tingkat tutur meliputi [Kamus Bali–Indonesia Edisi ke-3, Balai Bahasa Bali](https://repositori.kemendikdasmen.go.id/16215/) dan [Struktur Bahasa Bali, bagian tingkat tutur](https://repositori.kemendikdasmen.go.id/3843/).

- [Contoh acuan Cakepan dan Nyalin Aksara](src/data/pasang_aksara_examples.json) memuat teks Latin, Aksara Bali, dan halaman rujukan tiap contoh. Contoh bilangan menerapkan kaidah pedoman.

- Ejaan Omkara dan *aksara* pada contoh tantangan merujuk pada [Balinese Orthography Notes](https://r12a.github.io/scripts/bali/ban.html). Audio pelajaran mengutamakan suara sintetis Basa Bali (ban) jika perangkat menyediakannya. Jika tidak tersedia, aplikasi meminta suara Indonesia (id-ID).

### Rujukan Sor Singgih

| Bagian | Rujukan |
|---|---|
| Alus Singgih, Alus Sor, Alus Madia, dan Andap | [Suwija, 2017, hlm. 17–20](https://doi.org/10.21744/ijllc.v3n6.2) dan [Jurnal Pendidikan Bahasa Bali Undiksha, hlm. 88](https://ejournal.undiksha.ac.id/index.php/JJPBB/article/view/21244/13234). |
| Makan, tidur, dan berjalan di Unit 3 | [Suwija, 2017, hlm. 17–19](https://doi.org/10.21744/ijllc.v3n6.2) dan [Bawa dan Jendra, Struktur Bahasa Bali, hlm. 3–5](https://repositori.kemendikdasmen.go.id/3843/). |
| Contoh tata kalimat dan Carik Parérén | [Sintaksis Bahasa Bali, hlm. 7](https://repositori.kemendikdasmen.go.id/3577/) dan [Pedoman Dinas Kebudayaan Provinsi Bali, 2023, hlm. 39](https://id.scribd.com/document/999648220/Pedoman-Pasang-Aks-Bali-Pasamuhan-Agung-2023-1). |

Untuk peninjauan pelafalan, gunakan tombol audio pada keempat kartu Unit 4. Dengarkan terutama perbedaan é dan pepet, bunyi akhir -ng/-h, serta jeda antar kata. Ketepatan pelafalan masih menunggu peninjauan penutur Basa Bali.

## 📸 Pratinjau Aplikasi

![Pratinjau Pasraman Aksara Bali](store-assets/screenshots/preview_showcase_sheet.png)

## 🚀 Cara Menjalankan
```bash
npm install
npm run dev
```

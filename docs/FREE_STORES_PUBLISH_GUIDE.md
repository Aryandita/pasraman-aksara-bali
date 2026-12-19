# Panduan Publikasi Gratis (US$0) — Pasraman Aksara Bali

Dokumen ini merangkum cara mempublikasikan **Pasraman Aksara Bali (`v1.2.0`)** ke berbagai platform **100% gratis** tanpa biaya registrasi developer.

---

## Aset & Tautan Resmi Siap Pakai
- **Web App / PWA (Offline Ready):** `https://aryandita.cv/pasraman-aksara-bali/`
- **Kebijakan Privasi (HTTPS):** `https://aryandita.cv/pasraman-aksara-bali/privacy-policy.html`
- **Halaman GitHub Releases (APK, AAB, Windows `.exe`):** `https://github.com/Aryandita/pasraman-aksara-bali/releases`
- **Ikon (`512×512` PNG):** `public/app-icon.png`
- **Banner / Cover (`1024×500` PNG):** `store-assets/banner-google-play.png`
- **Screenshot Mobile (`824×1830` PNG):** `store-assets/screenshots/01_mobile_home.png` s.d. `07_mobile_profil_dark.png`

---

## 1. PWA di GitHub Pages (Android, iPhone/iOS, Desktop — Gratis)
- Aplikasi web di `https://aryandita.cv/pasraman-aksara-bali/` sudah dilengkapi `manifest.webmanifest` dan Service Worker (`sw.js`) sehingga dapat dipasang seperti aplikasi native dan berjalan offline setelah dibuka sekali:
  - **Android (Chrome):** buka tautan → ketuk menu **⋮** → **Instal aplikasi / Tambahkan ke Layar Utama**.
  - **iPhone / iPad (Safari):** buka tautan → ketuk tombol **Bagikan (Share)** → **Tambah ke Layar Utama**.
  - **Windows / Mac (Chrome / Edge):** buka tautan → klik ikon **Install** di bilah alamat.

---

## 2. GitHub Releases (Signed APK Android & Windows `.exe` — Gratis)
Setiap push tag versi baru (mis. `git tag -a v1.2.0 -m "..." && git push origin v1.2.0`), workflow [.github/workflows/android-release-aab.yml](file:///d:/Aplikasi%20Bali/.github/workflows/android-release-aab.yml) otomatis merakit dan mengunggah:
- `Pasraman-Aksara-Bali-signed.apk` (Android, ditandatangani dengan keystore rilis & SHA-1 Firebase).
- `app-release.aab` (siap untuk Play Store bila nanti mendaftar).
- `Pasraman Aksara Bali Setup 1.2.0.exe` dan `Pasraman Aksara Bali 1.2.0.exe` (Windows NSIS & Portable).

---

## 3. itch.io (Web, Android APK, Windows `.exe` — Gratis)
1. Buka `https://itch.io/game/new` (login atau daftar akun gratis).
2. Isi formulir proyek:
   - **Title:** `Pasraman Aksara Bali`
   - **Classification:** `Games` atau `Tools` / `Other` (atau `Interactive educational app`)
   - **Kind of project:** `Downloadable` *(untuk mengunggah APK & Windows `.exe`)* — atau buat versi `HTML` terpisah jika ingin dimainkan langsung di halaman itch.io.
   - **Pricing:** `No payments` (Gratis).
   - **Cover image:** unggah `store-assets/banner-google-play.png`.
   - **Screenshots:** unggah 3–5 file dari `store-assets/screenshots/`.
   - **Uploads:** unggah `Pasraman-Aksara-Bali-signed.apk` (centang *Android*) dan `Pasraman Aksara Bali Setup 1.2.0.exe` (centang *Windows*) dari halaman GitHub Releases `v1.2.0`.
   - **Description:** salin deskripsi dari README/Play Kit dan sertakan tautan Kebijakan Privasi `https://aryandita.cv/pasraman-aksara-bali/privacy-policy.html`.
3. Ubah **Visibility & access** ke **Public**, lalu klik **Save**.

---

## 4. Samsung Galaxy Store (Android — Gratis)
1. Buka `https://seller.samsungapps.com/` dan daftar akun developer **gratis** (gunakan akun Samsung).
2. Setelah akun aktif, klik **Add New Application** → **Android**:
   - **Default Language:** `Indonesian`
   - **App Name:** `Pasraman Aksara Bali`
   - **Binary:** unggah **`Pasraman-Aksara-Bali-signed.apk`** dari GitHub Releases `v1.2.0` *(Google Sign-In langsung berjalan karena SHA-1 upload key sudah terdaftar di Firebase Console)*.
   - **Icon (`512×512`):** `public/app-icon.png`
   - **Screenshots:** 4–7 file dari `store-assets/screenshots/`
   - **Privacy Policy URL:** `https://aryandita.cv/pasraman-aksara-bali/privacy-policy.html`
   - **Price:** `Free`, Category: `Education`.
3. Kirim untuk review (gratis, tanpa biaya tahunan atau biaya pendaftaran).

---

## 5. Amazon Appstore (Android — Gratis)
1. Daftar gratis di `https://developer.amazon.com/apps-and-games`.
2. Buat aplikasi Android baru (`com.pasraman.aksarabali`), unggah **`Pasraman-Aksara-Bali-signed.apk`**, banner `store-assets/banner-google-play.png`, ikon `public/app-icon.png`, screenshot, dan Privacy Policy URL `https://aryandita.cv/pasraman-aksara-bali/privacy-policy.html`.

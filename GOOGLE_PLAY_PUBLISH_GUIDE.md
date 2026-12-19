# 🚀 Panduan Lengkap Publikasi Google Play Store & Apple App Store
## Aplikasi: Pasraman Aksara Bali (`com.pasraman.aksarabali`)

Dokumen ini adalah panduan teknis langkah demi langkah untuk mempublikasikan aplikasi **Pasraman Aksara Bali** ke **Google Play Store (Android)** dan **Apple App Store (iPhone/iOS)**, lengkap dengan autentikasi akun Google resmi dan sinkronisasi Cloud.

---

## 📋 Daftar Isi
1. [Status Kesiapan Aplikasi (Production Checklist)](#1-status-kesiapan-aplikasi)
2. [Menyiapkan Autentikasi Akun Google & Firebase](#2-menyiapkan-autentikasi-akun-google--firebase)
3. [Generate Keystore & Build Android App Bundle (.aab)](#3-generate-keystore--build-android-app-bundle-aab)
4. [Langkah Pengunggahan ke Google Play Console](#4-langkah-pengunggahan-ke-google-play-console)
5. [Pengisian Data Safety Questionnaire Google Play](#5-pengisian-data-safety-questionnaire-google-play)
6. [Langkah Publikasi ke Apple App Store (iPhone)](#6-langkah-publikasi-ke-apple-app-store-iphone)
7. [Perintah Praktis (Command Cheat Sheet)](#7-perintah-praktis-command-cheat-sheet)

---

## 1. Status Kesiapan Aplikasi
Aplikasi ini telah dikonfigurasi dan memenuhi seluruh standar rilis Google Play Store & App Store:
- ✅ **Platform Native Siap Pakai:** Folder native `android/` dan `ios/` sudah dibuat menggunakan Capacitor 8.
- ✅ **Target SDK Android:** `targetSdkVersion = 36` (Melebihi syarat wajib Google Play tahun 2024-2026 yang minimal Target SDK 34).
- ✅ **Autentikasi Google Sign-In & Email:** Terintegrasi dengan Firebase Auth + Firestore, dengan fallback offline cerdas (aplikasi tetap berjalan mulus tanpa crash meskipun sedang tidak ada internet).
- ✅ **Kepatuhan Privasi (Google Play Policy Compliance):**
  - Terdapat tombol **"🗑️ Hapus Akun"** di menu Profil (wajib untuk aplikasi yang memiliki login pengguna).
  - Berkas hukum resmi [PRIVACY_POLICY.md](file:///d:/Aplikasi%20Bali/PRIVACY_POLICY.md) dan modal Kebijakan Privasi di dalam aplikasi.
  - Bebas pelacak iklan pihak ketiga (Zero Ad-Trackers).
- ✅ **UX Mobile Native:**
  - Status Bar otomatis bertema Bali Lontar (`#2B1810`).
  - Splash Screen tema resmi Bali Lontar (`#1A0F0A`).
  - Penanganan tombol Back fisik Android (menutup modal aktif sebelum keluar aplikasi).
  - Dukungan Notch kamera Android dan Dynamic Island iPhone (`viewport-fit=cover` & safe-area insets).
  - Ikon aplikasi adaptive beresolusi tinggi di seluruh direktori `mipmap`.

---

## 2. Menyiapkan Autentikasi Akun Google & Firebase

Untuk mengaktifkan login Google secara live bagi pengguna:

### Langkah 1: Buat Project Firebase
1. Buka [Firebase Console](https://console.firebase.google.com/) dan buat project baru (misal: `pasraman-aksara-bali`).
2. Masuk ke menu **Build** > **Authentication** > Klik **Get Started**.
3. Di tab **Sign-in method**, aktifkan:
   - **Google** (masukkan email support pengembang).
   - **Email/Password**.
4. Di menu **Build** > **Firestore Database**, klik **Create Database** (pilih lokasi terdekat seperti `asia-southeast2` Jakarta).

### Langkah 2: Daftarkan Web App & Dapatkan Kredensial
1. Di halaman Project Overview, klik ikon **Web (</>)** untuk menambahkan aplikasi web.
2. Salin objek konfigurasi `firebaseConfig`:
   ```javascript
   const firebaseConfig = {
     apiKey: "AIzaSy...",
     authDomain: "pasraman-aksara-bali.firebaseapp.com",
     projectId: "pasraman-aksara-bali",
     storageBucket: "pasraman-aksara-bali.appspot.com",
     messagingSenderId: "123456789...",
     appId: "1:123456789:web:abcdef..."
   };
   ```
3. Anda dapat langsung memasukkan konfigurasi ini dengan **2 cara mudah**:
   - **Cara A (Langsung di Aplikasi):** Buka aplikasi di browser / HP > Menu **Profil** > Klik **"⚙️ Setelan Cloud Firebase"** > Pilih tab **"📋 Tempel JSON Firebase Langsung"** > Tempel JSON tersebut lalu klik Simpan.
   - **Cara B (Lewat Berkas `.env`):** Buat berkas `.env` dari contoh [.env.example](file:///d:/Aplikasi%20Bali/.env.example) dan isi variabelnya.

### Langkah 3: Tambahkan Aplikasi Android di Firebase (PENTING untuk Google Sign-In di Android)
1. Di Firebase Console, klik **Add App** > Pilih ikon **Android**.
2. Masukkan **Package name**: `com.pasraman.aksarabali`.
3. Masukkan **SHA-1 Fingerprint** (didapatkan dari keystore Anda, lihat bab 3).
4. Unduh berkas **`google-services.json`** dan letakkan di folder:
   ```
   d:\Aplikasi Bali\android\app\google-services.json
   ```

---

## 3. Generate Keystore & Build Android App Bundle (.aab)

Google Play Store mewajibkan format **Android App Bundle (.aab)** yang ditandatangani dengan kunci rilis (keystore).

### Langkah 1: Buat Kunci Keystore Rilis
Jalankan perintah ini di PowerShell atau Terminal:
```powershell
keytool -genkey -v -keystore pasraman-release-key.jks -alias pasraman-key -keyalg RSA -keysize 2048 -validity 10000
```
> Simpan berkas `pasraman-release-key.jks` dan catat kata sandi yang Anda buat di tempat yang aman!

### Langkah 2: Konfigurasi Signing di `android/app/build.gradle`
Buka berkas [android/app/build.gradle](file:///d:/Aplikasi%20Bali/android/app/build.gradle) dan sesuaikan blok `android`:
```groovy
android {
    ...
    signingConfigs {
        release {
            storeFile file('pasraman-release-key.jks')
            storePassword 'PASSWORD_KEYSTORE_ANDA'
            keyAlias 'pasraman-key'
            keyPassword 'PASSWORD_ALIAS_ANDA'
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
            minifyEnabled false
            proguardFiles getDefaultProguardFile('proguard-android.txt'), 'proguard-rules.pro'
        }
    }
}
```
*(Letakkan file `pasraman-release-key.jks` di dalam folder `d:\Aplikasi Bali\android\app\`)*

### Langkah 3: Eksekusi Kompilasi AAB Rilis
Jalankan perintah berikut:
```powershell
# 1. Pastikan aset web terbaru sudah tersinkronisasi
npm run cap:sync

# 2. Masuk ke direktori android dan build bundle rilis
cd android
./gradlew bundleRelease
```
Setelah proses selesai, berkas siap unggah Anda akan berada di:
📁 `d:\Aplikasi Bali\android\app\build\outputs\bundle\release\app-release.aab`

### Opsi Cloud Build via GitHub Actions (Tanpa Instal Android Studio / JDK Lokal)
Jika komputer lokal belum terpasang Java (`keytool`) atau Android SDK, gunakan workflow [.github/workflows/android-release-aab.yml](file:///d:/Aplikasi%20Bali/.github/workflows/android-release-aab.yml):
1. Buat keystore di Google Cloud Shell (atau mesin mana pun dengan JDK):
   ```bash
   keytool -genkey -v -keystore pasraman-release-key.jks -alias pasraman-key -keyalg RSA -keysize 2048 -validity 10000
   base64 -w 0 pasraman-release-key.jks
   ```
2. Simpan **GitHub Repository Secrets** (`Settings > Secrets and variables > Actions`):
   - Wajib untuk signing `.aab`: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, `ANDROID_KEY_PASSWORD`.
   - Opsional untuk Firebase & Google Sign-In: `GOOGLE_SERVICES_JSON_BASE64`, `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_GOOGLE_WEB_CLIENT_ID`.
3. Jalankan workflow **Android Release AAB** melalui tab **Actions** (`workflow_dispatch`, opsional isi `version_code` & `version_name`) atau buat tag git `v1.2.1`.
4. Unduh artifact `android-release-aab` (`app-release.aab`) lalu unggah ke Google Play Console.

### URL Publik Kebijakan Privasi (GitHub Pages)
Workflow [.github/workflows/deploy-pages.yml](file:///d:/Aplikasi%20Bali/.github/workflows/deploy-pages.yml) otomatis mempublikasikan Web App (`dist/`) dan halaman Kebijakan Privasi di:
```
https://<username>.github.io/<nama-repo>/privacy-policy.html
```

---

## 4. Langkah Pengunggahan ke Google Play Console

1. Buka [Google Play Console](https://play.google.com/console).
2. Klik **Create app**:
   - **App name:** `Pasraman Aksara Bali`
   - **Default language:** `Indonesian (id)`
   - **App or game:** `App`
   - **Free or paid:** `Free`
3. Selesaikan tugas-tugas di menu **Set up your app**:
   - **Privacy Policy:** Masukkan link ke dokumen [PRIVACY_POLICY.md](file:///d:/Aplikasi%20Bali/PRIVACY_POLICY.md) (bisa di-host di GitHub Pages, Google Sites, atau website Anda).
   - **App Access:** Pilih *All functionality is available without special access* (karena mode tamu dapat digunakan langsung tanpa wajib login).
   - **Ads:** Pilih *No, my app does not contain ads*.
   - **Content Rating:** Isi kuesioner rating umur (kategori Pendidikan / Budaya, rating Semua Umur / 3+).
   - **Target Audience:** Pilih kategori umum (misal: 13 tahun ke atas / seluruh keluarga).
4. Masuk ke menu **Release** > **Production** (atau **Open Testing** / **Internal Testing**):
   - Klik **Create new release**.
   - Unggah berkas `app-release.aab`.
   - Berikan nama rilis: `1.2.0 (1)`.
   - Tulis catatan rilis:
     ```
     Om Swastyastu! Rilis perdana Pasraman Aksara Bali:
     - 18 Aksara Wreastra, Gantungan, Gempelan, Pangangge, dan Angka Bali.
     - Sanggar Nyurat Lontar interaktif.
     - 4 Mode Kalangan Pasanggihan.
     - Tabuh Rindik Bali sintetis offline & Kanti Pasraman (Bagus Sastra & Sekar Laksmi).
     - Sinkronisasi Cloud Google & keamanan akun.
     ```
   - Klik **Review release** dan kirimkan untuk peninjauan (Review Google biasanya 1–3 hari kerja).

---

## 5. Pengisian Data Safety Questionnaire Google Play

Saat mengisi bagian **Data Safety (Keamanan Data)** di Google Play Console:
1. **Apakah aplikasi mengumpulkan atau membagikan data pengguna?**
   - Jawab: **Ya** (karena ada Google Sign-In & penyimpanan progres cloud).
2. **Apakah seluruh data dienkripsi saat transit?**
   - Jawab: **Ya** (menggunakan HTTPS / TLS).
3. **Apakah pengguna dapat meminta penghapusan data mereka?**
   - Jawab: **Ya** (aplikasi menyediakan tombol penghapusan akun langsung di dalam menu Profil).
4. **Data types yang dipilih:**
   - **Personal info:** *Name* & *Email address* (untuk autentikasi akun).
   - **App activity:** *App interactions* (progres latihan aksara & skor pasanggihan).
5. **Tujuan penggunaan data:**
   - Pilih *App functionality* dan *Account management*.
   - Centang opsi: *Data is NOT shared with third parties* dan *Data is NOT used for advertising or marketing*.

---

## 6. Langkah Publikasi ke Apple App Store (iPhone)

Untuk merilis versi iPhone / iPad di App Store:
1. Pastikan Anda memiliki akun [Apple Developer Program](https://developer.apple.com/).
2. Jalankan perintah di komputer macOS:
   ```bash
   npm run cap:sync
   npx cap open ios
   ```
3. Proyek akan terbuka di **Xcode**:
   - Di tab **Signing & Capabilities**, pilih Team Apple Developer Anda.
   - Atur Bundle Identifier: `com.pasraman.aksarabali`.
   - Pilih target perangkat: **Any iOS Device (arm64)**.
   - Menu **Product** > **Archive**.
4. Setelah build selesai, klik **Distribute App** > pilih **App Store Connect** untuk mengunggah otomatis.
5. Lengkapi deskripsi, tangkapan layar (screenshots), dan Kebijakan Privasi di [App Store Connect](https://appstoreconnect.apple.com/).

---

## 7. Perintah Praktis (Command Cheat Sheet)

| Perintah | Fungsi |
|---|---|
| `npm run dev` | Menjalankan server pengujian web lokal |
| `npm run build` | Melakukan build bundler Vite ke folder `dist` |
| `npm run cap:sync` | Membuild web dan menyinkronkan seluruh aset ke Android & iOS |
| `npm run cap:android` | Membuka proyek Android di Android Studio |
| `npm run cap:ios` | Membuka proyek iOS di Xcode (macOS) |

---
*Mugi-mugi aplikasi Pasraman Aksara Bali puniki prasida mawiguna majeng ring krama sami lan lestari sastra lontar Baline!* 🌺🏛️

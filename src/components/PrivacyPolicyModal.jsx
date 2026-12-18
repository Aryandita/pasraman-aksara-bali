import React, { useEffect } from 'react';
import { sound } from '../utils/audio';
import { registerShortcutHandler } from '../utils/keyboardManager';

export default function PrivacyPolicyModal({ onClose }) {
  useEffect(() => {
    const unregister = registerShortcutHandler({
      onEsc: () => {
        onClose();
        return true;
      }
    });
    return () => unregister();
  }, [onClose]);
  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card privacy-policy-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="policy-badge">📜 Katentuan & Hak Cipta</div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Sineb">✕</button>
        </div>

        <h3 className="policy-title">Kebijakan Privasi Pasraman Aksara Bali</h3>
        <p className="policy-subtitle">
          Panitah resmi indik panganggenan data pengguna, keamanan akun Google, miwah privasi malajah manut uger-uger Google Play Store & Apple App Store.
        </p>

        <div className="policy-body-scroll">
          <section className="policy-section">
            <h4>1. Pikenoh Aplikasi (Tujuan Layanan)</h4>
            <p>
              Aplikasi <strong>Pasraman Aksara Bali</strong> kawangun antuk tetujon nglestariang miwah ngajahin sastra lontar, aksara Wreastra, gantungan, gempelan, miwah pasanggihan budaya Bali majeng ring krama sami ring saluruh jagat sacara interaktif tur aman.
            </p>
          </section>

          <section className="policy-section">
            <h4>2. Data Sane Kapupulang (Data yang Dikumpulkan)</h4>
            <ul>
              <li><strong>Informasi Profil (Google / Email):</strong> Nama, alamat email, dan foto avatar yang diberikan secara sukarela saat masuk menggunakan Google Sign-In atau pendaftaran email pasraman.</li>
              <li><strong>Kemajuan Belajar:</strong> Poin XP, tingkat (level), geni jemet (streak harian), aksara yang telah dipelajari, pencapaian lencana (pratima), dan riwayat latihan nyurat.</li>
              <li><strong>Penyimpanan Lokal & Cloud:</strong> Data disimpan di memori perangkat pengguna dan disinkronkan ke server cloud aman (Firebase Google) jika pengguna mengaktifkan mode cloud.</li>
            </ul>
          </section>

          <section className="policy-section">
            <h4>3. Panganggenan Data (Penggunaan & Keamanan Data)</h4>
            <p>
              Kami menjunjung tinggi privasi Anda:
            </p>
            <ul>
              <li>Data kemajuan hanya digunakan untuk menghitung progres belajar aksara Bali Anda.</li>
              <li><strong>TIDAK ADA IKLAN PIHAK KETIGA:</strong> Aplikasi ini bebas dari pelacak iklan pihak ketiga (no advertising trackers).</li>
              <li><strong>TIDAK DIJUAL:</strong> Data Anda tidak akan pernah dijual atau dibagikan ke pihak eksternal.</li>
              <li><strong>Enkripsi Sandi:</strong> Kata sandi akun email diproteksi dengan <em>salted cryptographic digest</em> sehingga tidak tersimpan dalam bentuk teks polos (plaintext).</li>
            </ul>
          </section>

          <section className="policy-section">
            <h4>4. Hak Pengguna & Penghapusan Akun (Google Play Compliance)</h4>
            <p>
              Sesuai kebijakan Google Play Store & Apple App Store, Anda memiliki hak penuh untuk:
            </p>
            <ul>
              <li>Melihat dan menyinkronkan data profil Anda kapan saja.</li>
              <li><strong>Menghapus Akun dan Seluruh Data Secara Permanen:</strong> Anda dapat menekan tombol <em>"Hapus Akun & Data"</em> di menu Profil untuk menghapus profil, autentikasi Firebase, dan seluruh rekaman belajar seketika tanpa syarat.</li>
            </ul>
          </section>

          <section className="policy-section">
            <h4>5. Kontak & Bantuan</h4>
            <p>
              Yening wenten pitaken utawi pituduh ngeninin privasi, durusang hubungi panglimbak (developer) Pasraman Aksara Bali ring:
              <br />
              <strong>Email:</strong> support@aksarabali.app / pasraman.aksara.bali@gmail.com
            </p>
          </section>
        </div>

        <div className="policy-footer">
          <button
            type="button"
            className="btn-primary-policy"
            onClick={() => {
              sound.playTap();
              onClose();
            }}
          >
            ✓ Tiang Sampun Ngresep (Saya Mengerti)
          </button>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { sound } from '../utils/audio';
import { calculateLevel } from '../utils/storage';
import { syncUserDataToCloud, deleteAccountAndData, isFirebaseConfigured } from '../utils/cloudSync';
import MascotAvatar from '../components/MascotAvatar';
import MascotBuddy from '../components/MascotBuddy';
import AppIcon from '../components/AppIcon';
import PrivacyPolicyModal from '../components/PrivacyPolicyModal';
import FirebaseConfigModal from '../components/FirebaseConfigModal';

export default function ProfileView({ 
  userData, 
  currentUser,
  mascotReaction,
  onMascotInterject,
  isBgmPlaying,
  onToggleBgm,
  onOpenAuthModal,
  onLogoutUser,
  onUpdateReminder, 
  onTriggerTestNotification,
  onOpenMascotSelector,
  onOpenPrivacyModal,
  onOpenFirebaseConfigModal
}) {
  const { level, currentLevelXp, nextLevelXp } = calculateLevel(userData.xp);
  const xpPercent = Math.min(100, Math.round((currentLevelXp / nextLevelXp) * 100));
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncNotice, setSyncNotice] = useState(null);
  const [bgmVol, setBgmVol] = useState(Math.round(sound.bgmVolume * 100));
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const mascotId = userData.selectedMascot || 'bagus';
  const isSekar = mascotId === 'sekar';

  const handleDeleteAccount = async () => {
    sound.playTap();
    const confirmed = window.confirm(
      'Pikobet Penting: Napi Semeton yakti pacang ngapus akun miwah samian data malajah sacara permanen saking Cloud & memori piranti? Data sane sampun kahapus nenten prasida kabalikang malih.'
    );
    if (!confirmed) return;

    try {
      setIsDeleting(true);
      await deleteAccountAndData(currentUser?.id);
      sound.playIncorrect();
      if (onLogoutUser) onLogoutUser();
      alert('Akun miwah catetan malajah Semeton sampun kahapus permanen manut uger-uger privasi Google Play.');
    } catch (err) {
      alert(err.message || 'Gagal ngapus akun.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSyncNow = async () => {
    sound.playTap();
    setIsSyncing(true);
    setSyncNotice(null);
    const res = await syncUserDataToCloud(userData, currentUser);
    setIsSyncing(false);
    sound.playQuestReward();
    setSyncNotice(`Kasimpen ka cloud ring galah ${res.syncedAt}`);
    if (onMascotInterject) {
      onMascotInterject({
        expr: 'cheer',
        badge: '☁️',
        text: isSekar
          ? `Beres! Samian XP (${userData.xp}) lan lencana Semeton sampun kasimpen aman ring cloud (${res.syncedAt})!`
          : `Catetan pamargin malajah Semeton sampun masimpen becik ring cloud ring galah ${res.syncedAt}.`
      });
    }
  };

  const handleVolumeChange = (e) => {
    const val = parseInt(e.target.value, 10);
    setBgmVol(val);
    sound.setBgmVolume(val / 100);
    if (onMascotInterject) {
      if (val >= 80) {
        onMascotInterject('bgm_vol_high');
      } else if (val <= 20) {
        onMascotInterject('bgm_vol_low');
      }
    }
  };

  const badges = [
    {
      id: 'langkah_pertama',
      title: 'Tindak Kawitan',
      desc: 'Mungkah kori pasraman lan ngawitin ngenalin aksara Bali.',
      icon: '🌱',
      unlocked: userData.unlockedBadges.includes('langkah_pertama')
    },
    {
      id: 'ahli_wreastra',
      title: 'Waged Wreastra',
      desc: 'Sampun tatas malajahin aksara dasar Wreastra.',
      icon: '📜',
      unlocked: userData.unlockedBadges.includes('ahli_wreastra') || userData.xp >= 150
    },
    {
      id: 'juru_tulis',
      title: 'Pangawi Lontar',
      desc: 'Sampun prasida nyurat aksara ring kanvas ental.',
      icon: '✍️',
      unlocked: userData.drawingsCompleted > 0 || userData.unlockedBadges.includes('juru_tulis')
    },
    {
      id: 'api_konsistensi',
      title: 'Geni Satya',
      desc: 'Nyaga geni jemet malajah 3 rahina maturut-turut.',
      icon: '🔥',
      unlocked: userData.streak >= 3 || userData.unlockedBadges.includes('api_konsistensi')
    },
    {
      id: 'jawara_kuis',
      title: 'Manggala Pasanggihan',
      desc: 'Muputang uji kawagedan ring Kalangan Pasanggihan.',
      icon: '⚔️',
      unlocked: userData.quizzesCompleted > 0 || userData.unlockedBadges.includes('jawara_kuis')
    },
    {
      id: 'sang_pradnyan',
      title: 'Sang Pradnyan',
      desc: 'Munggah ka Undagan 3 antuk pupulan langkung saking 300 XP.',
      icon: '👑',
      unlocked: level >= 3
    }
  ];

  return (
    <div className="view-container profile-view" id="profile-view">
      {/* Kanti Pasraman Ikut Mengomentari Profil, Volume & Lencana */}
      <MascotBuddy
        mascotId={mascotId}
        expression={mascotReaction?.expr || 'proud'}
        reactionBadge={mascotReaction?.badge || '🏆'}
        speechText={
          mascotReaction?.text ||
          `Semeton mangkin magenah ring Undagan ${level}! Tulsuk pratima lencana ring sor anggen nyingakin syaratnyane.`
        }
        onOpenSelector={onOpenMascotSelector}
        size="sm"
      />

      {/* Kartu Akun Semeton & Status Cloud Sync */}
      <div className="section-card cloud-account-card">
        {currentUser ? (
          <div className="account-logged-in-wrap">
            <div className="account-top-row">
              <div className={`account-avatar-circle ${currentUser.provider ? `provider-${currentUser.provider}` : ''}`}>
                <span>{currentUser.provider === 'google' ? '🌐' : currentUser.avatar}</span>
              </div>
              <div className="account-user-info">
                <div className="account-badge-row">
                  <span className="badge-cloud-active">✓ Cloud Masambung</span>
                  <span className={`badge-provider-tag tag-${currentUser.provider || 'email'}`}>
                    {currentUser.provider === 'google' && '🌐 Google'}
                    {currentUser.provider === 'apple' && '🍏 Apple ID'}
                    {currentUser.provider === 'facebook' && '📘 Facebook'}
                    {currentUser.provider === 'email' && '✉️ Email'}
                    {currentUser.provider === 'guest' && '👤 Tamu'}
                  </span>
                </div>
                <h3 className="account-name">{currentUser.name}</h3>
                <span className="account-email">{currentUser.email}</span>
              </div>
            </div>

            <div className="cloud-sync-action-row">
              <span className="sync-timestamp-text">
                {syncNotice || `Pungkuran masimpen: ${currentUser.lastSyncedAt || 'Wau pisan'}`}
              </span>
              <div className="account-btns-group">
                <button 
                  className="btn-sync-now"
                  onClick={handleSyncNow}
                  disabled={isSyncing}
                >
                  {isSyncing ? '⏳ Nyimpen...' : '☁️ Simpen Mangkin'}
                </button>
                <button 
                  className="btn-logout"
                  onClick={() => {
                    sound.playTap();
                    onLogoutUser();
                  }}
                >
                  Medal
                </button>
                <button 
                  className="btn-delete-account"
                  onClick={handleDeleteAccount}
                  disabled={isDeleting}
                  title="Hapus akun dan seluruh data belajar secara permanen (Google Play Policy)"
                >
                  {isDeleting ? '⏳ Ngapus...' : '🗑️ Hapus Akun'}
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="account-guest-wrap">
            <div className="guest-info-row">
              <AppIcon size={48} />
              <div className="guest-text">
                <h4 className="guest-heading">Simpen Pamargin Malajah</h4>
                <p className="guest-sub">
                  Ngranjing nganggen Google, Apple, utawi Email mangda XP ({userData.xp}) miwah geni jemet ({userData.streak} rahina) tetep aman kasimpen.
                </p>
              </div>
            </div>
            <button 
              className="btn-open-login"
              onClick={() => {
                sound.playTap();
                onOpenAuthModal();
              }}
              id="btn-login-profile"
            >
              🌐 Ngranjing Antuk Google & Tiosan
            </button>
          </div>
        )}
      </div>

      {/* Hero Undagan Pasraman Bali dengan Ikon Aplikasi Resmi */}
      <div className="profile-hero-card">
        <AppIcon size={60} />
        <div className="profile-info">
          <h2 className="profile-name">
            {currentUser ? currentUser.name : 'Pangawi Anyar'}
          </h2>
          <span className="profile-rank">Undagan {level}: Pangulati Sastra</span>
        </div>
      </div>

      {/* Level & XP Progress Card */}
      <div className="section-card xp-progress-card">
        <div className="xp-row-top">
          <span className="xp-label">Pamargin Undagan {level}</span>
          <span className="xp-fraction">{currentLevelXp} / {nextLevelXp} XP</span>
        </div>
        <div className="xp-track">
          <div className="xp-fill" style={{ width: `${xpPercent}%` }} />
        </div>
        <p className="xp-footnote">
          Pupulang malih {nextLevelXp - currentLevelXp} XP mangda munggah ka Undagan {level + 1}!
        </p>
      </div>

      {/* Kanti Malajah ring Pasraman (Maskot Budaya Bali) */}
      <div className="section-card mascot-settings-card">
        <div className="section-header">
          <div className="section-title-wrap">
            <span className="section-icon">🎭</span>
            <h3 className="section-title">Kanti Malajah ring Pasraman</h3>
          </div>
          <button 
            className="btn-switch-mascot-pill"
            onClick={() => {
              sound.playTap();
              if (onOpenMascotSelector) onOpenMascotSelector();
            }}
          >
            🔄 Gentosin Kanti
          </button>
        </div>

        <div className="mascot-profile-row">
          <div className="mascot-profile-avatar-wrap">
            <MascotAvatar
              mascotId={userData.selectedMascot || 'bagus'}
              expression="happy"
              size="sm"
            />
          </div>
          <div className="mascot-profile-info">
            <h4 className="mascot-profile-name">
              {userData.selectedMascot === 'sekar' ? 'Sekar Laksmi' : 'Bagus Sastra'}
            </h4>
            <p className="mascot-profile-role">
              {userData.selectedMascot === 'sekar' ? 'Kanti Pasraman Bali • Sumringah & Jemet' : 'Pangenter Sastra Lontar • Alus & Wicaksana'}
            </p>
          </div>
          <button
            className="btn-test-voice-pill"
            onClick={() => {
              sound.playTap();
              const msg = userData.selectedMascot === 'sekar'
                ? 'Om Swastyastu! Tiang Sekar Laksmi, sayaga ngancangin Semeton malajah nyurat!'
                : 'Om Swastyastu! Tiang Bagus Sastra, ngiring sareng-sareng ngwerdiang sastra lontar Bali!';
              sound.speakMascot(msg, userData.selectedMascot || 'bagus');
              if (onMascotInterject) {
                onMascotInterject({
                  expr: 'cheer',
                  badge: '🔊',
                  text: msg
                });
              }
            }}
            title="Pirengang suaran kanti pasraman"
          >
            🔊 Pireng
          </button>
        </div>
      </div>

      {/* Pengaturan Audio Tabuh Rindik Pasraman */}
      <div className="section-card bgm-settings-card">
        <div className="section-header">
          <div className="section-title-wrap">
            <span className="section-icon">🎵</span>
            <h3 className="section-title">Tabuh Rindik Pasraman (BGM)</h3>
          </div>
          <button 
            className={`btn-bgm-toggle-switch ${isBgmPlaying ? 'active' : ''}`}
            onClick={onToggleBgm}
          >
            {isBgmPlaying ? 'Murub' : 'Reren'}
          </button>
        </div>

        <p className="section-subtitle">
          Suaran gamelan rindik tiing Bali sane tis anggen ngancangin Semeton malajah nyurat lontar.
        </p>

        <div className="volume-slider-row">
          <span className="volume-label">Suara: {bgmVol}%</span>
          <input 
            type="range"
            min="0"
            max="100"
            value={bgmVol}
            onChange={handleVolumeChange}
            className="volume-range-input"
          />
        </div>
      </div>

      {/* Statistik Ringkasan */}
      <div className="stats-summary-grid">
        <div className="stat-summary-box">
          <span className="summary-icon">🔥</span>
          <span className="summary-val">{userData.streak} Rahina</span>
          <span className="summary-lbl">Geni Jemet</span>
        </div>
        <div className="stat-summary-box">
          <span className="summary-icon">⚡</span>
          <span className="summary-val">{userData.xp}</span>
          <span className="summary-lbl">Pupulan XP</span>
        </div>
        <div className="stat-summary-box">
          <span className="summary-icon">✍️</span>
          <span className="summary-val">{userData.drawingsCompleted || 0}</span>
          <span className="summary-lbl">Sasuratan Lontar</span>
        </div>
        <div className="stat-summary-box">
          <span className="summary-icon">⚔️</span>
          <span className="summary-val">{userData.quizzesCompleted || 0}</span>
          <span className="summary-lbl">Pasanggihan Puput</span>
        </div>
      </div>

      {/* Pengaturan Panginget Rahina */}
      <div className="section-card reminder-settings-card">
        <div className="section-header">
          <div className="section-title-wrap">
            <span className="section-icon">🔔</span>
            <h3 className="section-title">Galah Panginget Malajah</h3>
          </div>
          <button
            type="button"
            id="btn-toggle-reminder"
            className={`btn-bgm-toggle-switch ${userData.reminderEnabled ? 'active' : ''}`}
            onClick={() => {
              sound.playTap();
              onUpdateReminder({
                reminderEnabled: !userData.reminderEnabled,
                reminderTime: userData.reminderTime
              });
            }}
          >
            {userData.reminderEnabled ? 'Aktif' : 'Nonaktif'}
          </button>
        </div>

        <p className="section-subtitle">
          Suaran kulkul panginget pacang ngaukin Semeton mangda ajeg nyaga geni jemet lan muputang sesana rahina.
        </p>

        <div className="reminder-controls">
          <div className="control-row">
            <label htmlFor="reminder-time-input" className="control-label">Dauh Panginget:</label>
            <input 
              type="time" 
              id="reminder-time-input"
              className="time-picker-input"
              value={userData.reminderTime}
              onChange={(e) => onUpdateReminder({ reminderTime: e.target.value })}
            />
          </div>

          <button 
            className="btn-test-notification"
            onClick={() => {
              sound.playTap();
              onTriggerTestNotification();
            }}
            id="btn-test-notification"
          >
            📲 Indayang Tampilang Panginget Mangkin
          </button>
        </div>
      </div>

      {/* Galeri Pratima & Lencana Kawagedan */}
      <div className="section-card badges-section">
        <div className="section-header">
          <div className="section-title-wrap">
            <span className="section-icon">🏆</span>
            <h3 className="section-title">Pratima & Lencana Kawagedan</h3>
          </div>
          <span className="badges-count">
            {badges.filter(b => b.unlocked).length} / {badges.length} Kaungkab
          </span>
        </div>

        <div className="badges-grid">
          {badges.map((badge) => (
            <div 
              key={badge.id} 
              className={`badge-card ${badge.unlocked ? 'unlocked' : 'locked'}`}
              onClick={() => {
                sound.playTap();
                if (onMascotInterject) {
                  onMascotInterject({
                    expr: badge.unlocked ? 'cheer' : 'encourage',
                    badge: badge.icon,
                    text: badge.unlocked
                      ? `Pratima '${badge.title}' sampun Semeton polihang! (${badge.desc})`
                      : `Pratima '${badge.title}' kantun makunci. Syaratnyane: ${badge.desc}`
                  });
                }
              }}
              style={{ cursor: 'pointer' }}
            >
              <div className="badge-icon-wrap">
                <span className="badge-icon">{badge.icon}</span>
                {!badge.unlocked && <span className="lock-tag">🔒</span>}
              </div>
              <h4 className="badge-name">{badge.title}</h4>
              <p className="badge-desc">{badge.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Setelan Integrasi & Kebijakan Privasi (Google Play & App Store Compliance) */}
      <div className="section-card app-compliance-card">
        <div className="section-header">
          <div className="section-title-wrap">
            <span className="section-icon">🛡️</span>
            <h3 className="section-title">Privasi & Sistem Aplikasi</h3>
          </div>
          <span className="app-version-pill">v1.2.0 • Android & iOS</span>
        </div>

        <p className="section-subtitle">
          Pasraman Aksara Bali manut ring uger-uger privasi resmi Google Play Store & Apple App Store tanpa iklan pihak ketiga miwah proteksi sandi ber-enkripsi.
        </p>

        <div className="compliance-actions-grid">
          <button 
            type="button" 
            className="btn-compliance-item"
            onClick={() => {
              sound.playTap();
              if (onOpenPrivacyModal) {
                onOpenPrivacyModal();
              } else {
                setIsPrivacyOpen(true);
              }
            }}
          >
            <span className="compliance-icon">📜</span>
            <div className="compliance-info">
              <span className="compliance-title">Kebijakan Privasi (Privacy Policy)</span>
              <span className="compliance-desc">Panitah resmi pangreksa data & uger-uger hak cipta</span>
            </div>
            <span className="compliance-arrow">➔</span>
          </button>

          <button 
            type="button" 
            className="btn-compliance-item"
            onClick={() => {
              sound.playTap();
              if (onOpenFirebaseConfigModal) {
                onOpenFirebaseConfigModal();
              } else {
                setIsConfigOpen(true);
              }
            }}
          >
            <span className="compliance-icon">⚙️</span>
            <div className="compliance-info">
              <span className="compliance-title">Setelan Cloud Firebase</span>
              <span className="compliance-desc">
                {isFirebaseConfigured() ? '🟢 Terhubung ka Google Project' : '⚪ Mode Mandiri / Lokal'}
              </span>
            </div>
            <span className="compliance-arrow">➔</span>
          </button>
        </div>
      </div>

      {isPrivacyOpen && (
        <PrivacyPolicyModal onClose={() => setIsPrivacyOpen(false)} />
      )}

      {isConfigOpen && (
        <FirebaseConfigModal onClose={() => setIsConfigOpen(false)} />
      )}
    </div>
  );
}

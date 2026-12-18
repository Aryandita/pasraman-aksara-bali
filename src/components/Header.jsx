import React from 'react';
import { sound } from '../utils/audio';
import AppIcon from './AppIcon';

export default function Header({ 
  userData, 
  currentUser,
  isBgmPlaying,
  onToggleBgm,
  onToggleTheme, 
  onOpenNotificationModal,
  onOpenAuthModal,
  onOpenMascotModal
}) {
  const isDark = userData.theme === 'dark';
  const isSekar = userData.selectedMascot === 'sekar';

  return (
    <header className="app-header" id="main-header">
      <div className="header-brand">
        <AppIcon size={40} />
        <div className="brand-text">
          <h1 className="brand-title">Aksara Bali</h1>
          <span className="brand-subtitle">
            {currentUser ? `Rahajeng, ${currentUser.name}` : 'Pasraman Lontar & Sesana'}
          </span>
        </div>
      </div>

      <div className="header-actions">
        {/* Kanti Pasraman Pill */}
        <button
          className="stat-pill mascot-pill"
          id="btn-header-mascot"
          onClick={() => {
            sound.playTap();
            onOpenMascotModal();
          }}
          title={`Kanti Malajah: ${isSekar ? 'Sekar Laksmi' : 'Bagus Sastra'}. Tulsuk anggen ngentosin.`}
        >
          <span className="pill-icon">{isSekar ? '🌺' : '👳'}</span>
          <span className="pill-label">{isSekar ? 'Sekar' : 'Bagus'}</span>
        </button>

        {/* Tombol Tabuh Rindik Bali (BGM) */}
        <button
          className={`icon-btn bgm-btn ${isBgmPlaying ? 'playing' : ''}`}
          id="btn-toggle-bgm"
          onClick={() => {
            onToggleBgm();
          }}
          aria-label={isBgmPlaying ? 'Rerenang Tabuh Rindik' : 'Putar Tabuh Rindik Bali'}
          title={isBgmPlaying ? 'Rerenang Tabuh Rindik Bali' : 'Putar Tabuh Rindik Bali'}
        >
          {isBgmPlaying ? '🎵' : '🔇'}
        </button>

        {/* Geni Jemet (Streak Counter) */}
        <div 
          className="stat-pill streak-pill" 
          title={`Geni Jemet Semeton: ${userData.streak} rahina maturut-turut`}
          onClick={() => {
            sound.playTap();
            onOpenNotificationModal();
          }}
        >
          <span className="pill-icon">🔥</span>
          <span className="pill-value">{userData.streak}</span>
        </div>

        {/* Cloud User Profile Pill */}
        <button
          className={`stat-pill user-pill ${currentUser?.provider ? `provider-${currentUser.provider}` : ''}`}
          id="btn-header-user"
          onClick={() => {
            sound.playTap();
            onOpenAuthModal();
          }}
          title={
            currentUser 
              ? `Akun: ${currentUser.name} (${currentUser.providerName || 'Cloud'})` 
              : 'Ngranjing antuk Google utawi tiosan'
          }
        >
          <span className="pill-icon">
            {currentUser?.provider === 'google' ? '🌐' : currentUser ? currentUser.avatar : '👤'}
          </span>
          <span className="pill-label">
            {currentUser ? currentUser.name.split(' ')[0] : 'Ngranjing'}
          </span>
        </button>

        {/* Theme Toggle Button */}
        <button 
          className="icon-btn theme-btn" 
          id="btn-toggle-theme"
          onClick={() => {
            sound.playTap();
            onToggleTheme();
          }}
          aria-label={isDark ? 'Gentosin ka rupa galang' : 'Gentosin ka rupa peteng'}
          title={isDark ? 'Rupa Rahina (Galang)' : 'Rupa Wengi (Peteng)'}
        >
          {isDark ? '☀️' : '🌙'}
        </button>
      </div>
    </header>
  );
}

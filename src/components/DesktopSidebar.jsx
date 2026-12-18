import React from 'react';
import AppIcon from './AppIcon';
import { sound } from '../utils/audio';

export default function DesktopSidebar({ activeTab, onSelectTab }) {
  const navItems = [
    { id: 'home', label: 'Bale Utama', icon: '🏛️', desc: 'Beranda pasraman' },
    { id: 'learn', label: 'Cakepan', icon: '📜', desc: 'Sastra & aksara Bali' },
    { id: 'draw', label: 'Nyurat', icon: '✍️', desc: 'Studio kanvas lontar' },
    { id: 'quiz', label: 'Pasanggihan', icon: '⚔️', desc: 'Uji kawagedan kuis' },
    { id: 'profile', label: 'Angga', icon: '🏆', desc: 'Catetan & paica' }
  ];

  return (
    <aside 
      className="desktop-sidebar" 
      id="app-desktop-sidebar"
      data-testid="desktop-sidebar"
      aria-label="Navigasi Pasraman Desktop"
    >
      {/* Brand Header */}
      <div className="sidebar-brand-section">
        <AppIcon size={42} animated={false} />
        <div className="sidebar-brand-text">
          <h1 className="sidebar-brand-title">Aksara Bali</h1>
          <span className="sidebar-brand-sub">Pasraman Lontar & Sesana</span>
        </div>
      </div>

      {/* Cultural Motto Banner */}
      <div className="sidebar-motto-card">
        <span className="motto-motif">᭚</span>
        <span className="motto-text">Ungkab Cakepan, Rawat Sastra Bali</span>
      </div>

      {/* Navigation List */}
      <nav className="sidebar-nav-container" role="tablist" aria-orientation="vertical">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              id={`sidebar-nav-${item.id}`}
              data-testid={`sidebar-nav-${item.id}`}
              className={`sidebar-nav-item ${isActive ? 'active' : ''}`}
              role="tab"
              aria-selected={isActive}
              onClick={() => {
                sound.playTap();
                onSelectTab(item.id);
              }}
            >
              <div className="sidebar-nav-icon-box">
                <span className="sidebar-nav-icon">{item.icon}</span>
              </div>
              <div className="sidebar-nav-meta">
                <span className="sidebar-nav-label">{item.label}</span>
                <span className="sidebar-nav-desc">{item.desc}</span>
              </div>
              {isActive && (
                <span className="sidebar-active-indicator" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="sidebar-footer">
        <span className="sidebar-footer-decor">᭞ ᭚ ᭞</span>
        <span className="sidebar-footer-note">Balinese Lontar Adaptive UI</span>
      </div>
    </aside>
  );
}

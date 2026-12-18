import React from 'react';
import { sound } from '../utils/audio';

export default function BottomNav({ activeTab, onSelectTab }) {
  const tabs = [
    { id: 'home', label: 'Bale Utama', icon: '🏛️' },
    { id: 'learn', label: 'Cakepan', icon: '📜' },
    { id: 'draw', label: 'Nyurat', icon: '✍️' },
    { id: 'quiz', label: 'Pasanggihan', icon: '⚔️' },
    { id: 'profile', label: 'Angga', icon: '🏆' }
  ];

  return (
    <nav 
      className="bottom-nav mobile-only" 
      id="app-bottom-nav" 
      data-testid="bottom-nav"
      aria-label="Pamargi Utama Pasraman"
      role="navigation"
    >
      <div className="nav-container" role="tablist">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`nav-tab-${tab.id}`}
              data-testid={`nav-tab-${tab.id}`}
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => {
                sound.playTap();
                onSelectTab(tab.id);
              }}
              aria-selected={isActive}
              role="tab"
            >
              <span className="nav-icon">{tab.icon}</span>
              <span className="nav-label">{tab.label}</span>
              {isActive && <span className="nav-indicator" />}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

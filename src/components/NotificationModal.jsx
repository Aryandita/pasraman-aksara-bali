import React, { useEffect } from 'react';
import { sound } from '../utils/audio';
import AppIcon from './AppIcon';
import { registerShortcutHandler } from '../utils/keyboardManager';

export default function NotificationModal({ userData, onClose, onStartStudyNow }) {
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
      <div className="modal-card notification-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-icon-circle" style={{ background: 'none', border: 'none', marginBottom: 14 }}>
          <AppIcon size={68} animated={true} />
        </div>

        <h3 className="dialog-title">Galah Malajah Nyurat Aksara Bali!</h3>
        <p className="dialog-desc">
          Geni Jemet <strong>{userData.streak} rahina</strong> Semeton kantun murub! Panginget pasraman kapasang ring dauh <strong>{userData.reminderTime} WITA</strong>. Luangang galah 3 menit rahinane mangkin anggen muputang sesana rahina miwah nyaga taksu sastra Bali.
        </p>

        <div className="dialog-quest-preview">
          <span className="preview-label">Sesana Rahinane Mangkin:</span>
          <span className="preview-item">⚡ 1 Sesi Pasanggihan Tebak Aksara (+75 XP)</span>
          <span className="preview-item">✍️ 1 Sasuratan Aksara ring Kanvas Lontar (+30 XP)</span>
        </div>

        <div className="dialog-actions">
          <button 
            className="btn-primary-block"
            onClick={() => {
              sound.playTap();
              onClose();
              onStartStudyNow();
            }}
            id="btn-dialog-study-now"
          >
            🚀 Kawitin Malajah Mangkin
          </button>
          <button 
            className="btn-outline-block"
            onClick={() => {
              sound.playTap();
              onClose();
            }}
          >
            Sineb
          </button>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect } from 'react';
import { sound } from '../utils/audio';
import { triggerHaptic } from '../utils/nativeMobile';
import { registerShortcutHandler } from '../utils/keyboardManager';

export default function ExitConfirmModal({ isOpen, onConfirm, onCancel }) {
  useEffect(() => {
    if (!isOpen) return;
    const unregister = registerShortcutHandler({
      onEsc: () => {
        if (typeof onCancel === 'function') {
          onCancel();
          return true;
        }
        return false;
      }
    });
    return () => unregister();
  }, [isOpen, onCancel]);

  if (!isOpen) return null;

  const handleConfirm = () => {
    triggerHaptic('button');
    if (typeof sound?.playTap === 'function') sound.playTap();
    if (typeof onConfirm === 'function') onConfirm();
  };

  const handleCancel = () => {
    triggerHaptic('button');
    if (typeof sound?.playTap === 'function') sound.playTap();
    if (typeof onCancel === 'function') onCancel();
  };

  return (
    <div
      className="modal-backdrop"
      onClick={handleCancel}
      role="dialog"
      aria-modal="true"
      aria-labelledby="exit-dialog-title"
    >
      <div className="modal-card exit-confirm-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-icon-circle" style={{ fontSize: '2.5rem', marginBottom: 12 }}>
          🏛️
        </div>

        <h3 id="exit-dialog-title" className="dialog-title">
          Mewali Masukap?
        </h3>

        <p className="dialog-desc">
          Pamargin Semeton malajah aksara sampun kasimpen ring catetan lontar. Punapi Semeton jagi medal mangkin saking Pasraman?
        </p>

        <p className="dialog-mascot-speech" style={{ fontSize: '0.85rem', color: 'var(--color-primary-gold, #c5a059)', fontStyle: 'italic', marginBottom: 16 }}>
          Matur suksma sampun nelebang Sastra Bali.
        </p>

        <div className="dialog-actions">
          <button
            type="button"
            className="btn-primary-block"
            onClick={handleConfirm}
            id="btn-confirm-exit"
          >
            Durusang Medal
          </button>
          <button
            type="button"
            className="btn-outline-block"
            onClick={handleCancel}
            id="btn-cancel-exit"
          >
            Kantun Malajah
          </button>
        </div>
      </div>
    </div>
  );
}

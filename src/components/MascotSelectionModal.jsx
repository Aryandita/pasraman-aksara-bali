import React, { useState, useEffect } from 'react';
import MascotAvatar from './MascotAvatar';
import { sound } from '../utils/audio';
import { registerShortcutHandler } from '../utils/keyboardManager';

export default function MascotSelectionModal({
  currentMascot = 'bagus',
  onSelectMascot,
  onClose
}) {
  const [previewSpeaking, setPreviewSpeaking] = useState(null);

  useEffect(() => {
    const unregister = registerShortcutHandler({
      onEsc: () => {
        onClose();
        return true;
      }
    });
    return () => unregister();
  }, [onClose]);

  const playPreviewVoice = (id) => {
    sound.playTap();
    if (previewSpeaking === id) {
      sound.stopSpeaking();
      setPreviewSpeaking(null);
      return;
    }

    setPreviewSpeaking(id);
    const greeting = id === 'bagus'
      ? 'Om Swastyastu! Tiang Bagus Sastra. Ngiring malajah nyurat lan ngwerdiang aksara Bali sareng-sareng!'
      : 'Om Swastyastu! Tiang Sekar Laksmi. Ngiring lebahang limane malajah nyurat aksara Bali sareng tiang!';

    sound.speakMascot(
      greeting,
      id,
      () => setPreviewSpeaking(id),
      () => setPreviewSpeaking(null)
    );
  };

  const handleSelect = (id) => {
    sound.playTap();
    sound.stopSpeaking();
    onSelectMascot(id);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div 
        className="modal-card mascot-selection-modal" 
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="mascot-modal-title"
      >
        <div className="modal-header">
          <div className="modal-title-wrap">
            <span className="modal-icon">🎭</span>
            <h3 id="mascot-modal-title">Pilih Kanti Malajah Semeton</h3>
          </div>
          <button className="btn-close-modal" onClick={onClose} aria-label="Sineb">✕</button>
        </div>

        <p className="mascot-modal-desc">
          Pilih kanti pasraman sane pacang ngancangin Semeton malajah nyurat lontar, ngicenin tuntunan suara, miwah nguripang semangat nyabran rahina.
        </p>

        <div className="mascot-selection-grid">
          {/* Opsi 1: Bagus Sastra */}
          <div className={`mascot-card-option ${currentMascot === 'bagus' ? 'selected' : ''}`}>
            <div className="mascot-preview-area">
              <MascotAvatar
                mascotId="bagus"
                expression={previewSpeaking === 'bagus' ? 'talking' : 'idle'}
                size="lg"
                isSpeaking={previewSpeaking === 'bagus'}
              />
            </div>

            <div className="mascot-info-area">
              <div className="mascot-title-row">
                <h4 className="mascot-name">Bagus Sastra</h4>
                <span className="mascot-gender-tag male">Truna Bali</span>
              </div>
              <p className="mascot-bio">
                Mapayas Safari petak miwah Udeng songket prada mas. Alus, wicaksana, tur tatas ring uger-uger pasang aksara lontar.
              </p>

              <div className="mascot-card-actions">
                <button
                  className={`btn-preview-voice ${previewSpeaking === 'bagus' ? 'playing' : ''}`}
                  onClick={() => playPreviewVoice('bagus')}
                >
                  {previewSpeaking === 'bagus' ? '⏹️ Reren' : '🔊 Pireng Suara'}
                </button>

                {currentMascot === 'bagus' ? (
                  <span className="badge-active-mascot">✓ Mangkin Kapilih</span>
                ) : (
                  <button
                    className="btn-choose-mascot"
                    onClick={() => handleSelect('bagus')}
                  >
                    Pilih Bagus
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Opsi 2: Sekar Laksmi */}
          <div className={`mascot-card-option ${currentMascot === 'sekar' ? 'selected' : ''}`}>
            <div className="mascot-preview-area">
              <MascotAvatar
                mascotId="sekar"
                expression={previewSpeaking === 'sekar' ? 'talking' : 'idle'}
                size="lg"
                isSpeaking={previewSpeaking === 'sekar'}
              />
            </div>

            <div className="mascot-info-area">
              <div className="mascot-title-row">
                <h4 className="mascot-name">Sekar Laksmi</h4>
                <span className="mascot-gender-tag female">Daha Bali</span>
              </div>
              <p className="mascot-bio">
                Mapayas Kebaya kuning kunyit mapuspa jepun Bali ring gelungan. Sumringah, jemet, tur tresna ngancangin malajah.
              </p>

              <div className="mascot-card-actions">
                <button
                  className={`btn-preview-voice ${previewSpeaking === 'sekar' ? 'playing' : ''}`}
                  onClick={() => playPreviewVoice('sekar')}
                >
                  {previewSpeaking === 'sekar' ? '⏹️ Reren' : '🔊 Pireng Suara'}
                </button>

                {currentMascot === 'sekar' ? (
                  <span className="badge-active-mascot">✓ Mangkin Kapilih</span>
                ) : (
                  <button
                    className="btn-choose-mascot"
                    onClick={() => handleSelect('sekar')}
                  >
                    Pilih Sekar
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button 
            className="btn-confirm-selection"
            onClick={onClose}
          >
            Puput Milih Kanti
          </button>
        </div>
      </div>
    </div>
  );
}

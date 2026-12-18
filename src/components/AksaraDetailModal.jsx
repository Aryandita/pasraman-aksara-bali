import React, { useEffect } from 'react';
import { sound } from '../utils/audio';
import { registerShortcutHandler } from '../utils/keyboardManager';

export default function AksaraDetailModal({ item, onClose, onPracticeDraw }) {
  useEffect(() => {
    const unregister = registerShortcutHandler({
      onEsc: () => {
        onClose();
        return true;
      },
      onAudioPlay: () => {
        if (item) {
          sound.playTap();
          sound.speakAksara(item);
        }
      }
    });
    return () => unregister();
  }, [onClose, item]);

  if (!item) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
        <div className="sheet-drag-handle" />

        <div className="modal-header">
          <div className="modal-header-text">
            <span className="modal-category-badge">{item.kategori || item.group || item.categoryLabel}</span>
            <h2 className="modal-aksara-title">{item.nama}</h2>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Sineb">✕</button>
        </div>

        <div className="modal-glyph-box">
          <span className="modal-large-glyph aksara-glyph">{item.unicode}</span>
          <button 
            className="modal-audio-btn"
            onClick={() => {
              sound.playTap();
              sound.speakAksara(item);
            }}
            id="btn-modal-speak"
          >
            🔊 Pirengang Suaran Aksara
          </button>
        </div>

        <div className="modal-body-scroll">
          {/* Teges & Uger-Uger Sastra */}
          <div className="detail-section">
            <h4 className="detail-heading">📖 Teges & Uger-Uger Sastra</h4>
            <p className="detail-text">
              {item.deskripsi || item.fungsi || item.aturanKhusus || item.bunyi || 'Aksara utama ring tata sasuratan lontar Bali.'}
            </p>
            {item.posisi && (
              <p className="detail-position-rule">
                <strong>Genah Nyurat:</strong> {item.posisi}
              </p>
            )}
          </div>

          {/* Conto Kruna ring Lontar */}
          {item.contoh && (
            <div className="detail-section">
              <h4 className="detail-heading">🌿 Conto Kruna ring Lontar</h4>
              <div className="examples-list">
                {Array.isArray(item.contoh) ? (
                  item.contoh.map((ex, idx) => (
                    <div key={idx} className="example-item-card">
                      <div className="example-top">
                        <span className="example-latin">{ex.kata}</span>
                        <span className="example-meaning">{ex.arti}</span>
                      </div>
                      <span className="example-glyph aksara-glyph">{ex.aksara}</span>
                    </div>
                  ))
                ) : typeof item.contoh === 'string' ? (
                  <div className="example-item-card">
                    <span className="example-glyph aksara-glyph">{item.contoh}</span>
                  </div>
                ) : (
                  <div className="example-item-card">
                    <div className="example-top">
                      <span className="example-latin">{item.contoh.kata}</span>
                      {item.contoh.kombinasi_gantungan && (
                        <span className="example-meaning">{item.contoh.kombinasi_gantungan}</span>
                      )}
                    </div>
                    <span className="example-glyph aksara-glyph">{item.contoh.aksara}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tuntunan Nyurat Pengrupak */}
          {item.urutanGoresan && (
            <div className="detail-section">
              <h4 className="detail-heading">✍️ Tuntunan Nyurat Pengrupak</h4>
              <ol className="modal-stroke-list">
                {item.urutanGoresan.map((step, idx) => (
                  <li key={idx} className="modal-stroke-step">
                    <span className="step-badge">{idx + 1}</span>
                    <span className="step-desc">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {/* Action Button */}
        <div className="modal-footer">
          <button 
            className="btn-practice-draw"
            onClick={() => {
              sound.playTap();
              onClose();
              onPracticeDraw(item);
            }}
            id="btn-goto-practice"
          >
            ✍️ Malajah Nyurat Aksara Puniki ring Lontar
          </button>
        </div>
      </div>
    </div>
  );
}

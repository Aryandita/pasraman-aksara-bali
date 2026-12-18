import React, { useState, useEffect } from 'react';
import { sound } from '../utils/audio';
import { registerShortcutHandler } from '../utils/keyboardManager';

export default function BeginnerGuideModal({ guides, onClose, onFinishTutorial }) {
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    const unregister = registerShortcutHandler({
      onEsc: () => {
        onClose();
        return true;
      }
    });
    return () => unregister();
  }, [onClose]);

  const guideList = guides || [];
  const activeGuide = guideList[currentStep] || guideList[0];
  const totalSteps = guideList.length;

  const handleNext = () => {
    sound.playTap();
    if (currentStep + 1 < totalSteps) {
      setCurrentStep(s => s + 1);
    } else {
      sound.playQuestReward();
      onClose();
      if (onFinishTutorial) onFinishTutorial();
    }
  };

  const handlePrev = () => {
    sound.playTap();
    if (currentStep > 0) {
      setCurrentStep(s => s - 1);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card beginner-dialog" onClick={(e) => e.stopPropagation()}>
        {/* Header Langkah */}
        <div className="beginner-dialog-header">
          <div className="step-tracker-pill">
            Undagan {currentStep + 1} saking {totalSteps}
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Sineb tuntunan">✕</button>
        </div>

        {/* Progress Bar Langkah */}
        <div className="beginner-progress-track">
          <div 
            className="beginner-progress-fill" 
            style={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }} 
          />
        </div>

        {/* Judul & Ringkasan */}
        <div className="beginner-content-body">
          <h3 className="beginner-title">{activeGuide?.judul}</h3>
          <p className="beginner-summary">{activeGuide?.ringkasan}</p>

          {/* Undagan 1: Kecap Suara Silabis */}
          {activeGuide?.step === 1 && (
            <div className="beginner-visual-card">
              <div className="compare-column">
                <span className="compare-badge">Aksara Latin</span>
                <span className="compare-math">K + A</span>
                <span className="compare-note">Kalih huruf mapisah</span>
              </div>
              <div className="compare-vs">vs</div>
              <div className="compare-column highlight">
                <span className="compare-badge">Aksara Bali</span>
                <span className="compare-glyph aksara-glyph">ᬓ</span>
                <span className="compare-note">Awiji aksara = kecap "Ka"</span>
              </div>
            </div>
          )}

          {/* Undagan 2: Diagram Angga Aksara Visual */}
          {activeGuide?.step === 2 && (
            <div className="anatomy-diagram-container">
              <div className="anatomy-visual-row">
                <div className="anatomy-char-box">
                  <span className="anatomy-display-glyph aksara-glyph">ᬳ</span>
                </div>

                <div className="anatomy-callouts-list">
                  <div className="callout-item top-part">
                    <div className="callout-line" />
                    <div className="callout-pill top-pill">
                      <span className="callout-num">1</span>
                      <div className="callout-text-wrap">
                        <strong className="callout-name">Ulun (Prabu/Sirah)</strong>
                        <span className="callout-sub">Lengkungan mahkota ring baduur</span>
                      </div>
                    </div>
                  </div>

                  <div className="callout-item mid-part">
                    <div className="callout-line" />
                    <div className="callout-pill mid-pill">
                      <span className="callout-num">2</span>
                      <div className="callout-text-wrap">
                        <strong className="callout-name">Awak (Angga Tengah)</strong>
                        <span className="callout-sub">Lekukan bunder ring tengah aksara</span>
                      </div>
                    </div>
                  </div>

                  <div className="callout-item bot-part">
                    <div className="callout-line" />
                    <div className="callout-pill bot-pill">
                      <span className="callout-num">3</span>
                      <div className="callout-text-wrap">
                        <strong className="callout-name">Bitis (Cokor/Ikuh)</strong>
                        <span className="callout-sub">Tarikan garis jegeg panyangga ring sor</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Undagan 3: Uger Gantungan & Gempelan */}
          {activeGuide?.step === 3 && (
            <div className="gantungan-demo-wrap">
              <div className="beginner-visual-card stack-visual">
                <div className="stack-box">
                  <span className="stack-label">Aksara Induk (Ka)</span>
                  <span className="stack-char aksara-glyph">ᬓ</span>
                </div>
                <span className="stack-plus">+</span>
                <div className="stack-box">
                  <span className="stack-label">Gantungan (Na)</span>
                  <span className="stack-char aksara-glyph">᭄ᬦ</span>
                </div>
                <span className="stack-arrow">➔</span>
                <div className="stack-result">
                  <span className="stack-char aksara-glyph">ᬓ᭄ᬦ</span>
                  <span className="stack-result-desc">Kawacen "Kna" (suara 'a' ring Ka padem)</span>
                </div>
              </div>

              <div className="gempelan-sub-example">
                <span className="gempelan-sub-badge">Uger Khusus Gempelan:</span>
                <p className="gempelan-sub-desc">
                  Wantah aksara Sa (ᬲ) miwah Pa (ᬧ) nenten magantung ring sor, nanging ngempel ring tengen:
                  <strong className="gempelan-word aksara-glyph"> ᬧᬓ᭄ᬲᬶ</strong> (Paksi).
                </p>
              </div>
            </div>
          )}

          {/* Undagan 4: Pangangge */}
          {activeGuide?.step === 4 && (
            <div className="pangangge-grid-preview">
              {activeGuide.daftarVokal?.map((v, i) => (
                <div key={i} className="vokal-chip">
                  <span className="chip-glyph aksara-glyph">{v.contoh}</span>
                  <span className="chip-name">{v.tanda}</span>
                  <span className="chip-pos">Genah: {v.letak}</span>
                </div>
              ))}
            </div>
          )}

          {/* Undagan 5: Angka Bali (Kahapit Carik Siki) */}
          {activeGuide?.step === 5 && (
            <div className="numbers-highlight-box">
              <div className="carik-illustration">
                <span className="carik-bar aksara-glyph">᭞</span>
                <span className="carik-number aksara-glyph">᭒᭐᭒᭖</span>
                <span className="carik-bar aksara-glyph">᭞</span>
              </div>
              <span className="carik-caption">Warsa 2026 (angka ring kalimat kahapit Carik Siki)</span>
              
              <div className="number-compare-grid">
                <div className="num-compare-item">
                  <span className="num-val">Angka 1 (Siki):</span>
                  <span className="num-glyph aksara-glyph">᭑</span>
                  <span className="num-diff">Bina saking Ya: <span className="aksara-glyph">ᬬ</span></span>
                </div>
                <div className="num-compare-item">
                  <span className="num-val">Angka 4 (Papat):</span>
                  <span className="num-glyph aksara-glyph">᭔</span>
                  <span className="num-diff">Mirib sareng Ba: <span className="aksara-glyph">ᬩ</span></span>
                </div>
              </div>
            </div>
          )}

          {activeGuide?.tips && (
            <div className="beginner-tips-box">
              <span className="tips-icon">💡</span>
              <p className="tips-text">{activeGuide.tips}</p>
            </div>
          )}
        </div>

        {/* Tombol Aksi */}
        <div className="beginner-dialog-actions">
          {currentStep > 0 && (
            <button 
              className="btn-outline-prev"
              onClick={handlePrev}
            >
              Mawali
            </button>
          )}
          <button 
            className="btn-primary-next"
            onClick={handleNext}
          >
            {currentStep + 1 === totalSteps ? 'Puput & Kawitin Malajah' : 'Lantur ➔'}
          </button>
        </div>
      </div>
    </div>
  );
}

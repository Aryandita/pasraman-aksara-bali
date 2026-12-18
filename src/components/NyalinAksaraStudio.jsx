import React, { useState, useMemo } from 'react';
import {
  toAksaraBali,
  validateWord,
  getAksaraDetails
} from '../utils/pasangAksaraEngine';
import { sound } from '../utils/audio';
import pasangAksaraExamples from '../data/pasang_aksara_examples.json';
import { triggerHaptic } from '../utils/nativeMobile';

const PRESET_SAMPLES = pasangAksaraExamples.examples;

const ORTHOGRAPHY_TEST_SAMPLES = [
  { label: 'Benar: ᬗ᭄ -> ᬂ (Tengenan)', value: 'ᬲᬂ ᬕᬸᬭᬸ' },
  { label: 'Uji Sigug: ᬗ᭄ (Salah)', value: 'ᬲᬗ᭄' },
  { label: 'Uji Angka ring Teks Tanpa Carik', value: 'ᬩᬧ ᭑᭐' },
  { label: 'Angka Apit Carik: ᭞᭑᭐᭞', value: 'ᬩᬧ ᭞᭑᭐᭞' }
];

const TOKEN_TYPE_LABELS = {
  wreastra: 'Aksara Wreastra',
  gantungan: 'Gantungan',
  gempelan: 'Gempelan',
  suara: 'Pangangge Suara',
  tengenan: 'Tengenan',
  angka: 'Angka Bali',
  carik: 'Carik Siki',
  latin: 'Latin',
  unknown: 'Simbol'
};

/**
 * Interactive Latin-to-Aksara transliterator and orthographic validator studio.
 */
export default function NyalinAksaraStudio({
  dataset,
  userData,
  onPracticeDraw,
  onMascotInterject
}) {
  const [studioTab, setStudioTab] = useState('transliterate'); // 'transliterate' | 'validate'
  const [latinInput, setLatinInput] = useState(PRESET_SAMPLES[0].latin);
  const [baliInput, setBaliInput] = useState('ᬲᬂ ᬕᬸᬭᬸ');
  const [copyStatus, setCopyStatus] = useState('idle'); // 'idle' | 'copied' | 'error'

  const mascotId = userData?.selectedMascot || 'bagus';
  const isSekar = mascotId === 'sekar';

  const aksaraOutput = useMemo(() => {
    if (!latinInput.trim()) return '';
    return toAksaraBali(latinInput);
  }, [latinInput]);

  const translitAnalysis = useMemo(() => {
    if (!aksaraOutput) return { isValid: true, tokens: [], errors: [] };
    return validateWord(aksaraOutput);
  }, [aksaraOutput]);

  const directValidation = useMemo(() => {
    if (!baliInput.trim()) return null;
    return validateWord(baliInput);
  }, [baliInput]);

  const activeTokens = useMemo(() => {
    const source = studioTab === 'transliterate' ? translitAnalysis.tokens : (directValidation?.tokens || []);
    return source.filter((t) => t.type !== 'whitespace');
  }, [studioTab, translitAnalysis, directValidation]);

  const drawableFirstItem = useMemo(() => {
    const firstWreastra = activeTokens.find((t) => t.type === 'wreastra' && t.details);
    if (!firstWreastra) return null;
    const allDrawable = [
      ...(dataset?.wreastra || []),
      ...(dataset?.gantungan || []),
      ...(dataset?.gempelan || [])
    ];
    return allDrawable.find((d) => d.id === firstWreastra.details.id) || firstWreastra.details;
  }, [activeTokens, dataset]);

  const handleCopyAksara = async () => {
    if (!aksaraOutput) return;
    sound.playTap();
    triggerHaptic('button');
    try {
      if (navigator?.clipboard?.writeText) {
        await navigator.clipboard.writeText(aksaraOutput);
      }
      setCopyStatus('copied');
      setTimeout(() => setCopyStatus('idle'), 2200);
      if (onMascotInterject) {
        onMascotInterject({
          expr: 'cheer',
          badge: '📋',
          text: isSekar
            ? 'Aksara Balinyane sampun kasalin! Mangkin dados tempel ring pesen utawi catatan Semeton!'
            : 'Aksara Bali sampun kasalin ka papan klip perangkat Semeton.'
        });
      }
    } catch {
      setCopyStatus('error');
      setTimeout(() => setCopyStatus('idle'), 2200);
    }
  };

  const handleSpeakOutput = () => {
    const textToSpeak = studioTab === 'transliterate' ? latinInput : baliInput;
    if (!textToSpeak.trim()) return;
    sound.playTap();
    triggerHaptic('button');
    sound.speakAksara(textToSpeak);
  };

  return (
    <div className="nyalin-studio-container" id="nyalin-aksara-studio" data-testid="nyalin-aksara-studio">
      <div className="page-header">
        <h2 className="page-title">Nyalin Aksara & Uger-uger</h2>
        <p className="page-desc">
          Salin kruna Latin dados Aksara Bali utawi tureksa uger-uger dasar. Kanggen conto ring sor anggen malajah.
        </p>
      </div>

      {/* Mode Switcher Studio Nyalin */}
      <div className="unit3-subtabs" role="tablist">
        <button
          type="button"
          role="tab"
          data-testid="nyalin-tab-transliterate"
          aria-selected={studioTab === 'transliterate'}
          className={`cat-pill ${studioTab === 'transliterate' ? 'active' : ''}`}
          onClick={() => {
            sound.playTap();
            setStudioTab('transliterate');
          }}
        >
          Latin ke Aksara Bali
        </button>
        <button
          type="button"
          role="tab"
          data-testid="nyalin-tab-validate"
          aria-selected={studioTab === 'validate'}
          className={`cat-pill ${studioTab === 'validate' ? 'active' : ''}`}
          onClick={() => {
            sound.playTap();
            setStudioTab('validate');
          }}
        >
          Tureksa Ejaan Aksara
        </button>
      </div>

      {studioTab === 'transliterate' ? (
        <div className="nyalin-workspace">
          {/* Input Panel */}
          <div className="nyalin-input-card">
            <div className="nyalin-card-header">
              <label htmlFor="input-latin-nyalin" className="nyalin-label">
                Ketik Kruna utawi Lengkara Latin
              </label>
              {latinInput && (
                <button
                  type="button"
                  className="nyalin-clear-btn"
                  data-testid="btn-clear-latin"
                  onClick={() => {
                    sound.playTap();
                    setLatinInput('');
                  }}
                >
                  Usap
                </button>
              )}
            </div>

            <textarea
              id="input-latin-nyalin"
              data-testid="input-latin-nyalin"
              className="nyalin-textarea"
              rows={3}
              placeholder="Ketik kruna Bali (upami: Sampi, Cihna, Bapa 2026)..."
              value={latinInput}
              onChange={(e) => setLatinInput(e.target.value)}
            />

            <div className="nyalin-preset-row">
              <span className="preset-label">Conto gelis:</span>
              {PRESET_SAMPLES.map((sample) => (
                <button
                  key={sample.latin}
                  type="button"
                  className="preset-chip"
                  onClick={() => {
                    sound.playTap();
                    triggerHaptic('button');
                    setLatinInput(sample.latin);
                  }}
                >
                  {sample.latin}
                </button>
              ))}
            </div>
          </div>

          {/* Output Panel */}
          <div className="nyalin-output-card" data-testid="nyalin-output-card">
            {!latinInput.trim() ? (
              <div className="empty-state" data-testid="nyalin-empty-state">
                <span className="empty-icon">✍️</span>
                <p className="empty-title">Durung wenten kruna sane kasalin</p>
                <p className="empty-desc">Ketik kruna ring kotak baduur utawi pilih conto gelis mangda aksarane medal.</p>
              </div>
            ) : (
              <>
                <div className="nyalin-output-head">
                  <span className="nyalin-output-badge">Pikolih Aksara Bali</span>
                  <div className="nyalin-output-actions">
                    <button
                      type="button"
                      className="btn-outline-small"
                      data-testid="btn-nyalin-speak"
                      onClick={handleSpeakOutput}
                    >
                      🔊 Pirengang
                    </button>
                    <button
                      type="button"
                      className="btn-primary-small"
                      data-testid="btn-nyalin-copy"
                      onClick={handleCopyAksara}
                    >
                      {copyStatus === 'copied'
                        ? '✓ Sampun Kasalin'
                        : copyStatus === 'error'
                        ? 'Gagal Salin'
                        : '📋 Salin Aksara'}
                    </button>
                    {drawableFirstItem && onPracticeDraw && (
                      <button
                        type="button"
                        className="btn-outline-small"
                        data-testid="btn-nyalin-draw"
                        onClick={() => {
                          sound.playTap();
                          onPracticeDraw(drawableFirstItem);
                        }}
                      >
                        ✍️ Latih Nyurat ({drawableFirstItem.nama})
                      </button>
                    )}
                  </div>
                </div>

                <div className="nyalin-glyph-display" data-testid="nyalin-glyph-output">
                  <span className="aksara-glyph">{aksaraOutput}</span>
                </div>

                {/* Status Validasi Orthografi */}
                <div
                  className={`validation-banner ${translitAnalysis.isValid ? 'valid' : 'invalid'}`}
                  data-testid="nyalin-validation-banner"
                >
                  {translitAnalysis.isValid ? (
                    <span>✓ Sasuratan sampun manut uger-uger Pasang Aksara Bali.</span>
                  ) : (
                    <ul className="validation-error-list">
                      {translitAnalysis.errors.map((err, idx) => (
                        <li key={idx}>{err}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="nyalin-workspace">
          {/* Direct Balinese Orthography Validator */}
          <div className="nyalin-input-card">
            <div className="nyalin-card-header">
              <label htmlFor="input-bali-validate" className="nyalin-label">
                Tempel utawi Ketik Aksara Bali Unicode
              </label>
              {baliInput && (
                <button
                  type="button"
                  className="nyalin-clear-btn"
                  onClick={() => {
                    sound.playTap();
                    setBaliInput('');
                  }}
                >
                  Usap
                </button>
              )}
            </div>

            <textarea
              id="input-bali-validate"
              data-testid="input-bali-validate"
              className="nyalin-textarea aksara-glyph"
              rows={2}
              placeholder="Tempel aksara Bali (upami: ᬲᬂ ᬕᬸᬭᬸ utawi ᬲᬗ᭄)..."
              value={baliInput}
              onChange={(e) => setBaliInput(e.target.value)}
            />

            <div className="nyalin-preset-row">
              <span className="preset-label">Uji kasus ejaan:</span>
              {ORTHOGRAPHY_TEST_SAMPLES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  className="preset-chip"
                  onClick={() => {
                    sound.playTap();
                    triggerHaptic('button');
                    setBaliInput(sample.value);
                  }}
                >
                  {sample.label}
                </button>
              ))}
            </div>
          </div>

          <div className="nyalin-output-card" data-testid="validate-result-card">
            {!directValidation ? (
              <div className="empty-state" data-testid="validate-empty-state">
                <span className="empty-icon">⚖️</span>
                <p className="empty-title">Kotak uji ejaan kantun puyung</p>
                <p className="empty-desc">Pilih conto uji ejaan baduur anggen ningalin uger-uger Tengenan Sigug miwah Carik Siki.</p>
              </div>
            ) : (
              <div
                className={`validation-banner ${directValidation.isValid ? 'valid' : 'invalid'}`}
                data-testid="direct-validation-banner"
              >
                {directValidation.isValid ? (
                  <span>✓ Cek dasar puput: Tengenan Sigug, Adeg-adeg tengah, miwah Carik Siki.</span>
                ) : (
                  <ul className="validation-error-list">
                    {directValidation.errors.map((err, idx) => (
                      <li key={idx}>{err}</li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Breakdown Rincian Kecap / Token */}
      {activeTokens.length > 0 && (
        <section className="nyalin-breakdown-section" data-testid="nyalin-breakdown">
          <h3 className="nyalin-breakdown-title">Rincian Kecap & Unsur Aksara ({activeTokens.length} Unsur)</h3>
          <div className="nyalin-tokens-grid">
            {activeTokens.map((tok, idx) => {
              const info = tok.details || getAksaraDetails(tok.value);
              return (
                <div key={`${tok.value}-${idx}`} className="nyalin-token-chip">
                  <span className="token-glyph aksara-glyph">{tok.value}</span>
                  <div className="token-meta">
                    <span className="token-type">{TOKEN_TYPE_LABELS[tok.type] || tok.type}</span>
                    <span className="token-name">
                      {info ? `${info.nama}${info.latin ? ` (${info.latin})` : ''}` : tok.value}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}

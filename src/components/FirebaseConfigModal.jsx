import React, { useState, useEffect } from 'react';
import { sound } from '../utils/audio';
import { getFirebaseConfig, saveCustomFirebaseConfig, isFirebaseConfigured } from '../utils/firebase';
import { registerShortcutHandler } from '../utils/keyboardManager';

export default function FirebaseConfigModal({ onClose, onConfigSaved }) {
  useEffect(() => {
    const unregister = registerShortcutHandler({
      onEsc: () => {
        onClose();
        return true;
      }
    });
    return () => unregister();
  }, [onClose]);
  const current = getFirebaseConfig();
  const [apiKey, setApiKey] = useState(current.apiKey || '');
  const [authDomain, setAuthDomain] = useState(current.authDomain || '');
  const [projectId, setProjectId] = useState(current.projectId || '');
  const [storageBucket, setStorageBucket] = useState(current.storageBucket || '');
  const [messagingSenderId, setMessagingSenderId] = useState(current.messagingSenderId || '');
  const [appId, setAppId] = useState(current.appId || '');
  const [webClientId, setWebClientId] = useState(current.webClientId || '');
  const [jsonInput, setJsonInput] = useState('');
  const [mode, setMode] = useState('fields'); // 'fields' | 'json'
  const [message, setMessage] = useState(null);

  const handleParseJson = () => {
    try {
      // Membersihkan format const firebaseConfig = { ... }; jika dicopy langsung dari konsol Firebase
      let cleaned = jsonInput.trim();
      if (cleaned.includes('{')) {
        const start = cleaned.indexOf('{');
        const end = cleaned.lastIndexOf('}');
        cleaned = cleaned.substring(start, end + 1);
      }
      // Konversi key tanpa tanda petik ke JSON valid
      const sanitized = cleaned
        .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
        .replace(/'/g, '"');
      const parsed = JSON.parse(sanitized);

      if (parsed.apiKey) setApiKey(parsed.apiKey);
      if (parsed.authDomain) setAuthDomain(parsed.authDomain);
      if (parsed.projectId) setProjectId(parsed.projectId);
      if (parsed.storageBucket) setStorageBucket(parsed.storageBucket);
      if (parsed.messagingSenderId) setMessagingSenderId(parsed.messagingSenderId);
      if (parsed.appId) setAppId(parsed.appId);
      if (parsed.webClientId) setWebClientId(parsed.webClientId);

      setMode('fields');
      setMessage({ type: 'success', text: 'Konfigurasi Firebase berhasil dibaca dari teks JSON!' });
    } catch {
      setMessage({ type: 'error', text: 'Format teks JSON nenten patut. Durusang teliti malih.' });
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    sound.playTap();

    if (!apiKey.trim() || !projectId.trim()) {
      setMessage({ type: 'error', text: 'Kolom API Key miwah Project ID patut kadagingin.' });
      return;
    }

    const newConfig = {
      apiKey: apiKey.trim(),
      authDomain: authDomain.trim(),
      projectId: projectId.trim(),
      storageBucket: storageBucket.trim(),
      messagingSenderId: messagingSenderId.trim(),
      appId: appId.trim(),
      webClientId: webClientId.trim()
    };

    saveCustomFirebaseConfig(newConfig);
    sound.playQuestReward();
    if (onConfigSaved) onConfigSaved(newConfig);
    onClose();
  };

  const handleReset = () => {
    sound.playTap();
    saveCustomFirebaseConfig(null);
    setApiKey('');
    setAuthDomain('');
    setProjectId('');
    setStorageBucket('');
    setMessagingSenderId('');
    setAppId('');
    setWebClientId('');
    setMessage({ type: 'info', text: 'Konfigurasi kasimpen sampun kabersihang (Mawali ka mode lokal).' });
    if (onConfigSaved) onConfigSaved(null);
  };

  const isConfigured = isFirebaseConfigured();

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card firebase-config-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="policy-badge">⚙️ Setelan Cloud Firebase & Google Auth</div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Sineb">✕</button>
        </div>

        <h3 className="policy-title">Integrasi Autentikasi Google Play & Firebase</h3>
        <p className="policy-subtitle">
          Hubungkan aplikasi Pasraman Aksara Bali dengan project Firebase Anda agar Google Sign-In dan sinkronisasi Firestore berjalan secara live di Android, iOS, dan Web.
        </p>

        <div className={`firebase-status-banner ${isConfigured ? 'active' : 'offline'}`}>
          <div className="status-indicator-dot"></div>
          <div className="status-indicator-text">
            <strong>{isConfigured ? '🟢 Firebase Cloud Terhubung Aktif' : '⚪ Mode Mandiri / Penyimpanan Lokal Aktif'}</strong>
            <span>
              {isConfigured
                ? `Project: ${projectId || 'Aktif'}: Google Sign-In & Firestore sayaga kaanggen.`
                : 'Aplikasi berjalan lancar secara offline. Hubungkan Firebase untuk Google Sign-In live.'}
            </span>
          </div>
        </div>

        {message && (
          <div className={`auth-msg-banner ${message.type}`} role="alert">
            <span>{message.text}</span>
          </div>
        )}

        <div className="config-tabs-toggle">
          <button
            type="button"
            className={`config-toggle-btn ${mode === 'fields' ? 'active' : ''}`}
            onClick={() => setMode('fields')}
          >
            Formulir Isian
          </button>
          <button
            type="button"
            className={`config-toggle-btn ${mode === 'json' ? 'active' : ''}`}
            onClick={() => setMode('json')}
          >
            📋 Tempel JSON Firebase Langsung
          </button>
        </div>

        {mode === 'json' ? (
          <div className="json-input-box">
            <label className="form-label">
              Tempel potongan kode <code>const firebaseConfig = &#123; ... &#125;</code> saking Firebase Console:
            </label>
            <textarea
              className="form-textarea-json"
              rows={6}
              placeholder={'{\n  "apiKey": "AIzaSy...",\n  "authDomain": "projek.firebaseapp.com",\n  "projectId": "projek-bali",\n  "appId": "1:..."\n}'}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
            />
            <button type="button" className="btn-secondary-action" onClick={handleParseJson}>
              📥 Impor & Terapkan Konfigurasi
            </button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="config-fields-grid">
            <div className="form-group">
              <label className="form-label">API Key: *</label>
              <input
                type="text"
                className="form-input"
                placeholder="AIzaSy..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Project ID: *</label>
              <input
                type="text"
                className="form-input"
                placeholder="pasraman-aksara-bali"
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Auth Domain:</label>
              <input
                type="text"
                className="form-input"
                placeholder="pasraman-aksara-bali.firebaseapp.com"
                value={authDomain}
                onChange={(e) => setAuthDomain(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">App ID:</label>
              <input
                type="text"
                className="form-input"
                placeholder="1:123456789:web:abcdef..."
                value={appId}
                onChange={(e) => setAppId(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Google Web Client ID (opsional, untuk Android/iOS):</label>
              <input
                type="text"
                className="form-input"
                placeholder="123456789012-xxxx.apps.googleusercontent.com"
                value={webClientId}
                onChange={(e) => setWebClientId(e.target.value)}
              />
            </div>

            <div className="form-actions-row">
              <button type="submit" className="btn-save-config">
                💾 Simpan & Aktifkan Firebase
              </button>
              {isConfigured && (
                <button type="button" className="btn-reset-config" onClick={handleReset}>
                  🗑️ Reset ke Offline
                </button>
              )}
            </div>
          </form>
        )}

        <div className="config-help-box">
          <small>
            💡 <strong>Tip Publikasi Google Play:</strong> Anda juga dapat mendefinisikan variabel ini di berkas <code>.env</code> proyek (misal: <code>VITE_FIREBASE_API_KEY</code>). Di Android Native, Anda cukup menaruh berkas <code>google-services.json</code> di folder <code>android/app/</code>.
          </small>
        </div>
      </div>
    </div>
  );
}

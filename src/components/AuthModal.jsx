import React, { useState, useEffect } from 'react';
import { sound } from '../utils/audio';
import {
  loginUser,
  registerUser,
  loginWithSocialProvider,
  loginWithGoogleAuth,
  isFirebaseConfigured,
  SOCIAL_PRESETS
} from '../utils/cloudSync';
import FirebaseConfigModal from './FirebaseConfigModal';
import { registerShortcutHandler } from '../utils/keyboardManager';

export default function AuthModal({ onClose, onAuthSuccess }) {
  useEffect(() => {
    const unregister = registerShortcutHandler({
      onEsc: () => {
        onClose();
        return true;
      }
    });
    return () => unregister();
  }, [onClose]);
  const [tab, setTab] = useState('social'); // 'social' | 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [avatar, setAvatar] = useState('🌺');
  const [errorMessage, setErrorMessage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConfigOpen, setIsConfigOpen] = useState(false);

  // Sub-modal untuk Dialog OAuth Akun (Google / Apple / Facebook)
  const [activeSocialDialog, setActiveSocialDialog] = useState(null);
  const [customSocialName, setCustomSocialName] = useState('');
  const [customSocialEmail, setCustomSocialEmail] = useState('');
  const [isCustomSocialInput, setIsCustomSocialInput] = useState(false);
  const [appleHideEmail, setAppleHideEmail] = useState(false);

  const avatarOptions = [
    { icon: '🌺', label: 'Jepun' },
    { icon: '🪷', label: 'Padma' },
    { icon: '👳', label: 'Udeng' },
    { icon: '🧕', label: 'Gelung' }
  ];

  const hasFirebase = isFirebaseConfigured();

  const handleGoogleClick = async () => {
    sound.playTap();
    setErrorMessage(null);

    // Jika Firebase sudah dikonfigurasi, langsung buka Google Sign-In asli
    if (hasFirebase) {
      setIsSubmitting(true);
      try {
        const user = await loginWithGoogleAuth();
        sound.playQuestReward();
        onAuthSuccess(user, `Rahajeng rauh, ${user.name}! Akun Google kasambungang becik.`);
        onClose();
      } catch (err) {
        sound.playIncorrect();
        setErrorMessage(err.message || 'Gagal ngranjing nganggen Akun Google.');
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Jika belum ada Firebase, buka dialog preset/input dengan opsi konfigurasi
    setActiveSocialDialog('google');
    setIsCustomSocialInput(false);
  };

  const handleSubmitEmail = async (e) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);
    sound.playTap();

    try {
      if (tab === 'login') {
        if (!email.trim() || !password) {
          throw new Error('Durusang dagingin alamat email miwah kruna sandi.');
        }
        const user = await loginUser(email.trim(), password);
        sound.playQuestReward();
        onAuthSuccess(user, 'Rahajeng! Pamargin malajah sampun masambung ka cloud.');
        onClose();
      } else {
        if (!name.trim() || !email.trim() || !password) {
          throw new Error('Samian kolom wajib kadagingin.');
        }
        if (password.length < 6) {
          throw new Error('Kruna sandi pinih kidik 6 aksara/karakter mangda aman.');
        }
        const user = await registerUser(name.trim(), email.trim(), password, avatar);
        sound.playQuestReward();
        onAuthSuccess(user, 'Akun pasraman sampun kawangun! Pamargin malajah kasimpen aman.');
        onClose();
      }
    } catch (err) {
      sound.playIncorrect();
      setErrorMessage(err.message || 'Wenten pikobet rikala ngamecikang akun.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSelectPreset = (provider, preset) => {
    sound.playTap();
    setIsSubmitting(true);

    setTimeout(() => {
      try {
        const finalEmail =
          provider === 'apple' && appleHideEmail
            ? `relay.${preset.id}@privaterelay.appleid.com`
            : preset.email;

        const user = loginWithSocialProvider(provider, {
          name: preset.name,
          email: finalEmail,
          avatar: preset.avatar
        });
        sound.playQuestReward();
        onAuthSuccess(
          user,
          `Masambung antuk ${user.providerName}! Akun ${user.name} sampun aktif.`
        );
        onClose();
      } catch (err) {
        sound.playIncorrect();
        setErrorMessage(err.message || 'Gagal ngranjing nganggen akun sosial.');
      } finally {
        setIsSubmitting(false);
      }
    }, 500);
  };

  const handleCustomSocialSubmit = (e) => {
    e.preventDefault();
    if (!customSocialName.trim() || !customSocialEmail.trim()) {
      setErrorMessage('Durusang dagingin parab miwah alamat email.');
      return;
    }

    sound.playTap();
    setIsSubmitting(true);

    setTimeout(() => {
      try {
        const finalEmail =
          activeSocialDialog === 'apple' && appleHideEmail
            ? `private.${customSocialEmail.trim().split('@')[0]}@privaterelay.appleid.com`
            : customSocialEmail.trim();

        const user = loginWithSocialProvider(activeSocialDialog, {
          name: customSocialName.trim(),
          email: finalEmail,
          avatar: activeSocialDialog === 'google' ? '🌺' : activeSocialDialog === 'apple' ? '🍏' : '📘'
        });
        sound.playQuestReward();
        onAuthSuccess(
          user,
          `Sampun ngranjing saking ${user.providerName}! Rahajeng rauh, ${user.name}.`
        );
        onClose();
      } catch (err) {
        sound.playIncorrect();
        setErrorMessage(err.message || 'Gagal ngranjing nganggen akun sosial.');
      } finally {
        setIsSubmitting(false);
      }
    }, 550);
  };

  const handleGuestLogin = () => {
    sound.playTap();
    setIsSubmitting(true);
    setTimeout(() => {
      const user = loginWithSocialProvider('guest', {
        name: 'Pangulati Sastra',
        email: `tamu_${Math.floor(1000 + Math.random() * 9000)}@aksarabali.app`,
        avatar: '👤'
      });
      sound.playQuestReward();
      onAuthSuccess(user, 'Ngranjing dados Tamu Pasraman. Pamargin kasimpen ring perangkat.');
      onClose();
    }, 300);
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-card auth-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="auth-dialog-header">
          <button
            type="button"
            className={`auth-brand-badge-clickable ${hasFirebase ? 'online' : 'offline'}`}
            onClick={() => setIsConfigOpen(true)}
            title="Klik anggen ngatur koneksi Firebase / Google Auth"
          >
            {hasFirebase ? '🟢 Firebase Cloud Online' : '⚙️ Setel Firebase'}
          </button>
          <button className="modal-close-btn" onClick={onClose} aria-label="Sineb">✕</button>
        </div>

        <h3 className="auth-title">
          {tab === 'social' ? 'Ngranjing ka Pasraman Aksara' : tab === 'login' ? 'Ngranjing Nganggen Email' : 'Daptar Akun Anyar'}
        </h3>
        <p className="auth-subtitle">
          Sambungang akun Semeton mangda geni jemet, XP, pratima lencana, miwah catetan malajah aksara Bali tetep aman.
        </p>

        {errorMessage && (
          <div className="auth-error-alert" role="alert">
            <span>⚠️ {errorMessage}</span>
          </div>
        )}

        {tab === 'social' && (
          <div className="social-auth-container">
            <button
              type="button"
              className="btn-social btn-google"
              onClick={handleGoogleClick}
              disabled={isSubmitting}
              id="btn-login-google"
            >
              <svg className="social-icon-svg" viewBox="0 0 24 24" width="22" height="22">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
              </svg>
              <span>{isSubmitting ? 'Sedek Ngranjing...' : hasFirebase ? 'Ngranjing Langsung Antuk Google' : 'Ngranjing Antuk Akun Google'}</span>
            </button>

            <button
              type="button"
              className="btn-social btn-apple"
              onClick={() => {
                sound.playTap();
                setActiveSocialDialog('apple');
                setIsCustomSocialInput(false);
                setErrorMessage(null);
              }}
              disabled={isSubmitting}
              id="btn-login-apple"
            >
              <svg className="social-icon-svg" viewBox="0 0 170 170" width="20" height="20" fill="currentColor">
                <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.08-7.74-7.87-12.14-14.37-6.73-9.9-11.83-20.9-15.31-33-3.48-12.1-5.22-23.47-5.22-34.1 0-14.58 3.73-26.68 11.2-36.31 7.46-9.62 16.89-14.54 28.28-14.77 5.08 0 10.51 1.35 16.3 4.05 5.79 2.7 9.53 4.12 11.22 4.26 1.48-.14 5.37-1.63 11.66-4.47 6.29-2.84 11.96-4.14 17.02-3.9 12.87.64 23.36 5.43 31.48 14.37-11.39 6.89-17 16.38-16.84 28.46.17 9.87 3.99 18.06 11.46 24.58 7.46 6.52 16.32 10.15 26.58 10.89-2.13 6.36-4.66 12.63-7.59 18.8zM119.22 31.85c0-7.29 2.58-14.15 7.74-20.58 5.16-6.43 11.66-10.42 19.5-11.97.74 7.29-1.69 14.28-7.28 20.97-5.59 6.69-12.24 10.57-19.96 11.58z" />
              </svg>
              <span>Ngranjing Antuk Apple ID</span>
            </button>

            <button
              type="button"
              className="btn-social btn-facebook"
              onClick={() => {
                sound.playTap();
                setActiveSocialDialog('facebook');
                setIsCustomSocialInput(false);
                setErrorMessage(null);
              }}
              disabled={isSubmitting}
              id="btn-login-facebook"
            >
              <svg className="social-icon-svg" viewBox="0 0 24 24" width="22" height="22" fill="#1877F2">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
              <span>Ngranjing Antuk Facebook</span>
            </button>

            <div className="auth-divider">
              <span className="auth-divider-text">utawi nganggen email pasraman</span>
            </div>

            <div className="social-footer-actions">
              <button
                type="button"
                className="btn-link-action"
                onClick={() => {
                  sound.playTap();
                  setTab('login');
                }}
              >
                ✉️ Anggen Alamat Email & Kruna Sandi
              </button>

              <button
                type="button"
                className="btn-guest-action"
                onClick={handleGuestLogin}
                title="Lanturang tanpa akun (pamargin kasimpen lokal)"
              >
                👤 Ngranjing Dados Tamu
              </button>
            </div>
          </div>
        )}

        {(tab === 'login' || tab === 'register') && (
          <>
            <div className="auth-tabs" role="tablist">
              <button 
                type="button"
                className={`auth-tab-btn ${tab === 'login' ? 'active' : ''}`}
                onClick={() => {
                  sound.playTap();
                  setTab('login');
                  setErrorMessage(null);
                }}
              >
                Ngranjing
              </button>
              <button 
                type="button"
                className={`auth-tab-btn ${tab === 'register' ? 'active' : ''}`}
                onClick={() => {
                  sound.playTap();
                  setTab('register');
                  setErrorMessage(null);
                }}
              >
                Daptar Anyar
              </button>
            </div>

            <form onSubmit={handleSubmitEmail} className="auth-form">
              {tab === 'register' && (
                <>
                  <div className="form-group">
                    <label className="form-label" htmlFor="auth-name">Parab / Wasta Jangkep:</label>
                    <input 
                      type="text"
                      id="auth-name"
                      className="form-input"
                      placeholder="Upami: Gusti Ngurah"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Pilih Pratima Avatar:</label>
                    <div className="avatar-options-grid">
                      {avatarOptions.map(opt => (
                        <button
                          type="button"
                          key={opt.icon}
                          className={`avatar-option-btn ${avatar === opt.icon ? 'active' : ''}`}
                          onClick={() => {
                            sound.playTap();
                            setAvatar(opt.icon);
                          }}
                        >
                          <span className="avatar-icon">{opt.icon}</span>
                          <span className="avatar-label">{opt.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <div className="form-group">
                <label className="form-label" htmlFor="auth-email">Alamat Email:</label>
                <input 
                  type="email"
                  id="auth-email"
                  className="form-input"
                  placeholder="semeton@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="auth-password">Kruna Sandi:</label>
                <input 
                  type="password"
                  id="auth-password"
                  className="form-input"
                  placeholder="Pinih kidik 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button 
                type="submit" 
                className="btn-auth-submit"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? 'Sedek Nyimpen...'
                  : tab === 'login'
                  ? '🔐 Ngranjing & Sambungang'
                  : '✨ Wangun Akun & Simpen Cloud'}
              </button>

              <button
                type="button"
                className="btn-back-social"
                onClick={() => {
                  sound.playTap();
                  setTab('social');
                }}
              >
                ⬅️ Mawali ka Pilihan Ngranjing Becat (Google/Apple)
              </button>
            </form>
          </>
        )}

        {/* Dialog Pemilihan Akun Sosial & Preset Cepat */}
        {activeSocialDialog && (
          <div className="social-oauth-overlay" onClick={() => setActiveSocialDialog(null)}>
            <div className="oauth-card" onClick={(e) => e.stopPropagation()}>
              <div className="oauth-header">
                {activeSocialDialog === 'google' && (
                  <div className="oauth-provider-badge google">
                    <svg viewBox="0 0 24 24" width="20" height="20">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                    <span>Google Identity Services</span>
                  </div>
                )}

                {activeSocialDialog === 'apple' && (
                  <div className="oauth-provider-badge apple">
                    <span>🍏 Apple ID Authentication</span>
                  </div>
                )}

                {activeSocialDialog === 'facebook' && (
                  <div className="oauth-provider-badge facebook">
                    <span>📘 Meta Account Center</span>
                  </div>
                )}

                <button 
                  className="oauth-close-btn"
                  onClick={() => setActiveSocialDialog(null)}
                >
                  ✕
                </button>
              </div>

              <h4 className="oauth-title">
                {activeSocialDialog === 'google'
                  ? 'Pilih Akun Google Pasraman'
                  : activeSocialDialog === 'apple'
                  ? 'Anggen Apple ID ring Pasraman Aksara Bali'
                  : 'Lanturang antuk Akun Facebook'}
              </h4>

              <p className="oauth-desc">
                {activeSocialDialog === 'google'
                  ? 'Pilih salah satu akun terverifikasi di bawah atau masukkan email Anda untuk masuk dengan aman.'
                  : activeSocialDialog === 'apple'
                  ? 'Ngranjing becat tur aman nganggen Apple ID Keychain.'
                  : 'Sambungang profil Facebook Semeton anggen nyimpen pratima lencana miwah XP.'}
              </p>

              {!isCustomSocialInput ? (
                <>
                  <div className="oauth-account-list">
                    {(SOCIAL_PRESETS[activeSocialDialog] || []).map((preset) => (
                      <div
                        key={preset.id}
                        className="oauth-account-item"
                        onClick={() => handleSelectPreset(activeSocialDialog, preset)}
                      >
                        <div className="oauth-account-avatar">
                          <span>{preset.avatar}</span>
                        </div>
                        <div className="oauth-account-info">
                          <span className="oauth-account-name">{preset.name}</span>
                          <span className="oauth-account-email">{preset.email}</span>
                        </div>
                        <span className="oauth-badge-verified">✓ {preset.badge}</span>
                      </div>
                    ))}

                    <div 
                      className="oauth-account-item add-custom"
                      onClick={() => setIsCustomSocialInput(true)}
                    >
                      <div className="oauth-account-avatar custom">
                        <span>➕</span>
                      </div>
                      <div className="oauth-account-info">
                        <span className="oauth-account-name">Anggen Akun {activeSocialDialog === 'google' ? 'Google' : activeSocialDialog === 'apple' ? 'Apple ID' : 'Facebook'} Tiosan</span>
                        <span className="oauth-account-email">Surat alamat email Semeton</span>
                      </div>
                    </div>
                  </div>

                  {activeSocialDialog === 'apple' && (
                    <div className="apple-privacy-toggle">
                      <label className="apple-toggle-label">
                        <input
                          type="checkbox"
                          checked={appleHideEmail}
                          onChange={(e) => setAppleHideEmail(e.target.checked)}
                        />
                        <span>🔒 Engkebang Email Tiang (Private Relay)</span>
                      </label>
                    </div>
                  )}

                  {activeSocialDialog === 'google' && (
                    <div className="oauth-footer-help">
                      <button
                        type="button"
                        className="btn-setup-firebase-link"
                        onClick={() => {
                          setActiveSocialDialog(null);
                          setIsConfigOpen(true);
                        }}
                      >
                        ⚙️ Sambungang Firebase Proyék Anget (Koneksi Langsung Google Play)
                      </button>
                    </div>
                  )}
                </>
              ) : (
                <form onSubmit={handleCustomSocialSubmit} className="oauth-custom-form">
                  <div className="form-group">
                    <label className="form-label">Parab Akun:</label>
                    <input
                      type="text"
                      className="form-input"
                      placeholder={activeSocialDialog === 'google' ? 'Parab Akun Google' : 'Parab Jangkep'}
                      value={customSocialName}
                      onChange={(e) => setCustomSocialName(e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Alamat Email:</label>
                    <input
                      type="email"
                      className="form-input"
                      placeholder={activeSocialDialog === 'google' ? 'akun.anda@gmail.com' : 'email@domain.com'}
                      value={customSocialEmail}
                      onChange={(e) => setCustomSocialEmail(e.target.value)}
                      required
                    />
                  </div>

                  <button type="submit" className="btn-oauth-submit">
                    Lanturang Ngranjing ➔
                  </button>

                  <button
                    type="button"
                    className="btn-back-social"
                    onClick={() => setIsCustomSocialInput(false)}
                  >
                    ⬅️ Mawali ka Lis Akun
                  </button>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Modal Konfigurasi Firebase Langsung */}
        {isConfigOpen && (
          <FirebaseConfigModal
            onClose={() => setIsConfigOpen(false)}
            onConfigSaved={() => {
              setIsConfigOpen(false);
            }}
          />
        )}
      </div>
    </div>
  );
}

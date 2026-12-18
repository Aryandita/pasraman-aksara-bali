import React, { useState, useEffect } from 'react';
import MascotAvatar from './MascotAvatar';
import { sound } from '../utils/audio';

/**
 * MascotBuddy: Kanti Pasraman super-aktif yang ikut berkomentar ("ikut campur")
 * terhadap setiap aktivitas pengguna secara real-time.
 */
export default function MascotBuddy({
  mascotId = 'bagus',
  speechText = '',
  expression = 'idle',
  reactionBadge = '✨',
  onOpenSelector = null,
  size = 'md',
  compact = false
}) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [localExpression, setLocalExpression] = useState(expression);
  const [localBadge, setLocalBadge] = useState(reactionBadge);
  const [localSpeech, setLocalSpeech] = useState(speechText);
  const [isPopping, setIsPopping] = useState(false);

  const isSekar = mascotId === 'sekar';
  const mascotName = isSekar ? 'Sekar Laksmi' : 'Bagus Sastra';
  const mascotRole = isSekar ? 'Kanti Pasraman Bali' : 'Pangenter Sastra Lontar';

  // Efek loncat aktif ("ikut campur") setiap kali kalimat atau ekspresi berubah dari aksi user
  useEffect(() => {
    setLocalExpression(expression);
    setLocalBadge(reactionBadge);
    setLocalSpeech(speechText);
    setIsPopping(true);
    const timer = setTimeout(() => setIsPopping(false), 550);
    return () => clearTimeout(timer);
  }, [speechText, expression, reactionBadge]);

  const handleSpeak = (e) => {
    if (e) e.stopPropagation();
    const textToRead = localSpeech || speechText;
    if (!textToRead) return;

    if (isSpeaking) {
      sound.stopSpeaking();
      setIsSpeaking(false);
      setLocalExpression('idle');
      return;
    }

    setIsSpeaking(true);
    setLocalExpression('talking');

    sound.speakMascot(
      textToRead,
      mascotId,
      () => {
        setIsSpeaking(true);
      },
      () => {
        setIsSpeaking(false);
        setLocalExpression(expression || 'idle');
      }
    );
  };

  const handleTapMascot = () => {
    sound.playTap();
    const randomExprs = ['cheer', 'proud', 'teasing', 'happy', 'curious'];
    const randomBadges = ['🌺', '🔥', '✨', '👀', '📜'];
    const chosenExpr = randomExprs[Math.floor(Math.random() * randomExprs.length)];
    const chosenBadge = randomBadges[Math.floor(Math.random() * randomBadges.length)];

    const cheerLines = isSekar
      ? [
          'Mih, jemet pisan Semeton malajah rahinane mangkin! Tiang seneng ngancangin!',
          'Sampunang jejeh iwang nggih, saking latihan tangan pacang lemuh nyurat aksara.',
          'Eits, kok colek-colek tiang? Ayo puputang dumun sesana rahinane mangkin!',
          'Unining Semeton? Aksara Sa lan Pa punika ngempel ring tengen, nenten magantung ring beten!'
        ]
      : [
          'Tetepang kayune. Goresan pengrupak sane alus metu saking manah sane ening.',
          'Sastra Bali punika prana jagat. Tiang setata ngawasin sabilang goresan Semeton!',
          'Ngiring tincapang malih! Ingetang, Angka Bali ring kalimat patut kahapit antuk Carik Siki.',
          'Wih, semangat Semeton murub pisan sakadi api damar pasraman!'
        ];
    const randomLine = cheerLines[Math.floor(Math.random() * cheerLines.length)];

    setLocalExpression(chosenExpr);
    setLocalBadge(chosenBadge);
    setLocalSpeech(randomLine);
    setIsPopping(true);
    setTimeout(() => setIsPopping(false), 550);

    sound.speakMascot(
      randomLine,
      mascotId,
      () => setIsSpeaking(true),
      () => {
        setIsSpeaking(false);
        setLocalExpression(chosenExpr);
      }
    );
  };

  if (compact) {
    return (
      <div
        className={`mascot-buddy-compact ${isPopping ? 'mascot-interject-pop' : ''}`}
        onClick={handleTapMascot}
        title={`Kanti Pasraman: ${mascotName}`}
      >
        <MascotAvatar
          mascotId={mascotId}
          expression={localExpression}
          reactionBadge={localBadge}
          size="sm"
          isSpeaking={isSpeaking}
        />
        <div className="compact-bubble">
          <span className="compact-text">{localSpeech || `Om Swastyastu, tiang ${mascotName}!`}</span>
          <button 
            className="btn-mini-voice"
            onClick={handleSpeak}
            title={isSpeaking ? 'Rerenang Suara' : 'Pirengang Suaran Kanti'}
          >
            {isSpeaking ? '⏹️' : '🔊'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`mascot-buddy-card ${isSekar ? 'sekar-theme' : 'bagus-theme'} ${isPopping ? 'mascot-interject-pop' : ''}`}>
      <div className="buddy-avatar-col" onClick={handleTapMascot} title="Tulsuk kanti pasraman anggen ngobrol!">
        <MascotAvatar
          mascotId={mascotId}
          expression={localExpression}
          reactionBadge={localBadge}
          size={size}
          isSpeaking={isSpeaking}
        />
        <div className="buddy-label-tag">
          <span className="buddy-name">{mascotName}</span>
        </div>
      </div>

      <div className="buddy-content-col">
        <div className="speech-bubble-tail" />
        <div className="speech-bubble-body">
          <div className="bubble-header-row">
            <span className="buddy-role-subtitle">
              <span className="live-pulse-dot" aria-hidden="true" /> {mascotRole}
            </span>
            <div className="bubble-controls">
              {onOpenSelector && (
                <button
                  className="btn-switch-mascot"
                  onClick={(e) => {
                    e.stopPropagation();
                    sound.playTap();
                    onOpenSelector();
                  }}
                  title="Gentosin Kanti Pasraman"
                >
                  🔄 Gentosin
                </button>
              )}
              <button
                className={`btn-voice-trigger ${isSpeaking ? 'speaking' : ''}`}
                onClick={handleSpeak}
                title={isSpeaking ? 'Rerenang Suara' : 'Pirengang Suara'}
              >
                <span>{isSpeaking ? '⏹️ Meneng' : '🔊 Suara'}</span>
              </button>
            </div>
          </div>
          <p className="bubble-speech-text">
            {localSpeech || `Om Swastyastu! Tiang ${mascotName}, sayaga ngancangin Semeton malajah nyurat aksara Bali.`}
          </p>
        </div>
      </div>
    </div>
  );
}

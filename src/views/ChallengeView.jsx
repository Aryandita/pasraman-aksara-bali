import React, { useState, useEffect, useRef } from 'react';
import { sound } from '../utils/audio';
import MascotBuddy from '../components/MascotBuddy';
import { registerShortcutHandler } from '../utils/keyboardManager';
import { triggerHaptic } from '../utils/nativeMobile';

export default function ChallengeView({ 
  dataset, 
  userData,
  mascotReaction,
  onCompleteQuizSession,
  onOpenMascotSelector
}) {
  const [mode, setMode] = useState('menu'); // 'menu', 'sentence_tile', 'sentence_draw', 'standard', 'speed'
  const mascotId = userData?.selectedMascot || 'bagus';
  const isSekar = mascotId === 'sekar';
  const [mascotExpr, setMascotExpr] = useState('cheer');
  const [mascotBadge, setMascotBadge] = useState('⚔️');
  const [mascotSpeech, setMascotSpeech] = useState('');
  
  // State untuk Kuis Standar & Speed
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isAnswerChecked, setIsAnswerChecked] = useState(false);
  const [timeLeft, setTimeLeft] = useState(45);
  const [quizFinished, setQuizFinished] = useState(false);

  const scoreRef = useRef(0);
  const answerTimeoutRef = useRef(null);
  const drawStepTimeoutRef = useRef(null);

  // State untuk Ngerakit Keping Lengkara (Tile Builder)
  const sentenceList = dataset.sentenceChallenges || [];
  const [sentenceIdx, setSentenceIdx] = useState(0);
  const [placedTiles, setPlacedTiles] = useState([]);
  const [availableTiles, setAvailableTiles] = useState([]);
  const [sentenceValidation, setSentenceValidation] = useState(null);

  // State untuk Nyurat Lengkara Lontar (Finger Canvas)
  const [drawSentenceIdx, setDrawSentenceIdx] = useState(0);
  const [drawCharIdx, setDrawCharIdx] = useState(0);
  const canvasRef = useRef(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasDrawnCurrentChar, setHasDrawnCurrentChar] = useState(false);
  const [drawFeedback, setDrawFeedback] = useState(null);

  const activeSentence = sentenceList[sentenceIdx] || sentenceList[0];
  const activeDrawSentence = sentenceList[drawSentenceIdx] || sentenceList[0];
  const targetDrawChars = activeDrawSentence?.tiles || [];
  const currentTargetChar = targetDrawChars[drawCharIdx] || targetDrawChars[0];

  useEffect(() => {
    scoreRef.current = score;
  }, [score]);

  useEffect(() => {
    return () => {
      if (answerTimeoutRef.current) clearTimeout(answerTimeoutRef.current);
      if (drawStepTimeoutRef.current) clearTimeout(drawStepTimeoutRef.current);
    };
  }, []);

  const clearPendingTimers = () => {
    if (answerTimeoutRef.current) {
      clearTimeout(answerTimeoutRef.current);
      answerTimeoutRef.current = null;
    }
    if (drawStepTimeoutRef.current) {
      clearTimeout(drawStepTimeoutRef.current);
      drawStepTimeoutRef.current = null;
    }
  };

  const initSentenceChallenge = (index) => {
    const s = sentenceList[index] || sentenceList[0];
    setSentenceIdx(index);
    setPlacedTiles([]);
    setSentenceValidation(null);
    setMascotExpr('curious');
    setMascotBadge('🧩');
    setMascotSpeech(`Ngiring rakit kepingan kecap aksara ring sor puniki mangda dados lengkara: "${s.latin}"!`);
    const pool = [...s.tiles, ...(s.distractors || [])].sort(() => 0.5 - Math.random());
    setAvailableTiles(pool);
  };

  const startSentenceTileMode = () => {
    sound.playTap();
    clearPendingTimers();
    initSentenceChallenge(0);
    setMode('sentence_tile');
  };

  const startSentenceDrawMode = () => {
    sound.playTap();
    clearPendingTimers();
    setDrawSentenceIdx(0);
    setDrawCharIdx(0);
    setHasDrawnCurrentChar(false);
    setDrawFeedback(null);
    setMascotExpr('proud');
    setMascotBadge('✍️');
    setMascotSpeech('Surat sabilang kecap aksara saking lengkara puniki langsung nganggen jeriji ring luur lontare!');
    setMode('sentence_draw');
  };

  const handlePlaceTile = (tile) => {
    sound.playTap();
    setAvailableTiles(prev => prev.filter(t => t.id !== tile.id));
    setPlacedTiles(prev => [...prev, tile]);
    setSentenceValidation(null);
    setMascotExpr('curious');
    setMascotBadge(tile.glyph || '🧩');
    setMascotSpeech(
      isSekar
        ? `Keping '${tile.label}' (${tile.glyph}) kapasang! Yening iwang, tulsuk malih kepingne anggen ngelesang nggih!`
        : `Keping '${tile.label}' (${tile.glyph}) sampun magenah ring papan rakitan. Jangkepin kecap salanturnyane!`
    );
  };

  const handleRemoveTile = (tile) => {
    sound.playTap();
    setPlacedTiles(prev => prev.filter(t => t.id !== tile.id));
    setAvailableTiles(prev => [...prev, tile]);
    setSentenceValidation(null);
    setMascotExpr('thinking');
    setMascotBadge('🔄');
    setMascotSpeech(`Keping '${tile.label}' kalesang malih. Pilih kecap sane langkung anut!`);
  };

  const handleValidateSentence = () => {
    if (placedTiles.length !== activeSentence.tiles.length) {
      sound.playIncorrect();
      const warn = `Akeh kepingan durung jangkep. Lengkara puniki merluang ${activeSentence.tiles.length} kecap aksara.`;
      setSentenceValidation({
        success: false,
        message: warn
      });
      setMascotExpr('surprised');
      setMascotBadge('⚠️');
      setMascotSpeech(warn);
      sound.speakMascot(warn, mascotId);
      return;
    }

    const isCorrect = placedTiles.every((t, i) => t.order === i);

    if (isCorrect) {
      triggerHaptic('quiz_success');
      sound.playQuestReward();
      const praise = `Lengut pisan! Rakitan aksara '${activeSentence.latin}' sampun patut manut uger-uger pasang aksara Bali.`;
      setSentenceValidation({
        success: true,
        message: praise
      });
      setMascotExpr('cheer');
      setMascotBadge('🏆');
      setMascotSpeech('Wih, becik pisan! Rakitan aksara Semeton sampun patut. Tulsuk tombol lantur anggen lengkara salanturnyane!');
      sound.speakMascot(`Becik pisan! Rakitan aksara '${activeSentence.latin}' sampun anut!`, mascotId);

      if (onCompleteQuizSession) {
        onCompleteQuizSession({
          mode: 'sentence_tile',
          score: activeSentence.xp,
          totalQuestions: 1,
          accuracy: 100
        });
      }
    } else {
      triggerHaptic('quiz_error');
      sound.playIncorrect();
      const retry = 'Urutan keping aksara durung patut. Uratiang genah gantungan, gempelan, miwah pangangge suaranyane!';
      setSentenceValidation({
        success: false,
        message: retry
      });
      setMascotExpr('encourage');
      setMascotBadge('🧐');
      setMascotSpeech(retry);
      sound.speakMascot(retry, mascotId);
    }
  };

  // Logika Kanvas Nyurat Lengkara Lontar
  const clearDrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawnCurrentChar(false);
    setDrawFeedback(null);
  };

  const getCanvasCoords = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const startDrawTouch = (e) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { x, y } = getCanvasCoords(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setIsDrawing(true);
    setHasDrawnCurrentChar(true);
    sound.playBrushStroke();
    setMascotExpr('curious');
    setMascotBadge('👀');
    setMascotSpeech(`Tarik dabdab reringgitan kecap '${currentTargetChar?.label}' (${currentTargetChar?.glyph})...`);
  };

  const moveDrawTouch = (e) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { x, y } = getCanvasCoords(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawTouch = (e) => {
    if (isDrawing) {
      e.preventDefault();
      setIsDrawing(false);
      setMascotExpr('happy');
      setMascotBadge('✨');
      setMascotSpeech(`Sampun puput kecap '${currentTargetChar?.label}'? Tulsuk tombol ring sor anggen nureksa!`);
    }
  };

  const handleValidateDrawnChar = () => {
    const canvas = canvasRef.current;
    if (!canvas || !currentTargetChar) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const userImg = ctx.getImageData(0, 0, w, h);

    let userPixels = 0;
    for (let i = 3; i < userImg.data.length; i += 4) {
      if (userImg.data[i] > 25) userPixels++;
    }

    if (userPixels < 500) {
      sound.playIncorrect();
      const msg = `Goresan pengrupak kantun akidik. Indayang surat reringgitan kecap '${currentTargetChar.label}' mangda tatas!`;
      setDrawFeedback({ success: false, message: msg });
      setMascotExpr('encourage');
      setMascotBadge('✍️');
      setMascotSpeech(msg);
      return;
    }

    const guideCanvas = document.createElement('canvas');
    guideCanvas.width = w;
    guideCanvas.height = h;
    const gCtx = guideCanvas.getContext('2d');
    gCtx.textAlign = 'center';
    gCtx.textBaseline = 'middle';
    gCtx.font = '600 150px "Noto Sans Balinese", serif';
    gCtx.strokeStyle = '#000000';
    gCtx.lineWidth = 36;
    gCtx.lineCap = 'round';
    gCtx.lineJoin = 'round';
    gCtx.strokeText(currentTargetChar.glyph, w / 2, h / 2);
    gCtx.fillText(currentTargetChar.glyph, w / 2, h / 2);
    const guideImg = gCtx.getImageData(0, 0, w, h);

    const coreCanvas = document.createElement('canvas');
    coreCanvas.width = w;
    coreCanvas.height = h;
    const cCtx = coreCanvas.getContext('2d');
    cCtx.textAlign = 'center';
    cCtx.textBaseline = 'middle';
    cCtx.font = '600 150px "Noto Sans Balinese", serif';
    cCtx.lineWidth = 12;
    cCtx.strokeText(currentTargetChar.glyph, w / 2, h / 2);
    cCtx.fillText(currentTargetChar.glyph, w / 2, h / 2);
    const coreImg = cCtx.getImageData(0, 0, w, h);

    let _hitPixels = 0;
    let strayPixels = 0;
    let targetCoreCount = 0;
    let coreHitCount = 0;

    for (let i = 3; i < userImg.data.length; i += 4) {
      const userAlpha = userImg.data[i];
      const guideAlpha = guideImg.data[i];
      const coreAlpha = coreImg.data[i];

      if (coreAlpha > 30) targetCoreCount++;

      if (userAlpha > 25) {
        if (guideAlpha > 20) {
          _hitPixels++;
          if (coreAlpha > 20) coreHitCount++;
        } else {
          strayPixels++;
        }
      }
    }

    const strayRate = userPixels > 0 ? (strayPixels / userPixels) : 1;
    const coverageRate = targetCoreCount > 0 ? (coreHitCount / targetCoreCount) : 1;

    if (strayRate > 0.34) {
      sound.playIncorrect();
      const strayPercent = Math.round(strayRate * 100);
      const msg = `Goresan nglintang (${strayPercent}% medal saking mal). Tulad lekukan '${currentTargetChar.label}' alon-alon!`;
      setDrawFeedback({ success: false, message: msg });
      setMascotExpr('surprised');
      setMascotBadge('📐');
      setMascotSpeech(msg);
      return;
    }

    if (coverageRate < 0.28) {
      sound.playIncorrect();
      const msg = `Reringgitan aksara '${currentTargetChar.label}' durung jangkep. Lanturang nyurat ngantos puput!`;
      setDrawFeedback({ success: false, message: msg });
      setMascotExpr('encourage');
      setMascotBadge('🧐');
      setMascotSpeech(msg);
      return;
    }

    sound.playCorrect();
    if (drawCharIdx + 1 < targetDrawChars.length) {
      const nextChar = targetDrawChars[drawCharIdx + 1];
      const msg = `Sasuratan '${currentTargetChar.label}' lengut pisan! Lantur ka kecap '${nextChar.label}' salanturnyane.`;
      setDrawFeedback({ success: true, message: msg });
      setMascotExpr('cheer');
      setMascotBadge('🎉');
      setMascotSpeech(msg);
      drawStepTimeoutRef.current = setTimeout(() => {
        setDrawCharIdx(i => i + 1);
        clearDrawCanvas();
      }, 900);
    } else {
      sound.playQuestReward();
      const msg = `Sampurna! Semeton sampun muputang nyurat lengkara '${activeDrawSentence.latin}'!`;
      setDrawFeedback({ success: true, message: msg });
      setMascotExpr('cheer');
      setMascotBadge('🏆');
      setMascotSpeech(msg);
      if (onCompleteQuizSession) {
        onCompleteQuizSession({
          mode: 'sentence_draw',
          score: activeDrawSentence.xp + 20,
          totalQuestions: targetDrawChars.length,
          accuracy: 100
        });
      }
    }
  };

  const generateQuestions = (count = 5) => {
    const wreastra = dataset.wreastra || [];
    const gantungan = (dataset.gantungan || []).map(g => ({ ...g, unicode: g.kombinasi }));
    const pool = [...wreastra, ...gantungan];
    if (pool.length < 4) return [];

    const shuffledPool = [...pool].sort(() => 0.5 - Math.random());
    const generated = [];

    for (let i = 0; i < count; i++) {
      const target = shuffledPool[i % shuffledPool.length];
      const wrongOptions = pool
        .filter(item => item.id !== target.id)
        .sort(() => 0.5 - Math.random())
        .slice(0, 3);

      const allOptions = [target, ...wrongOptions].sort(() => 0.5 - Math.random());
      const isGlyphPrompt = Math.random() > 0.4;

      generated.push({
        target,
        isGlyphPrompt,
        questionText: isGlyphPrompt 
          ? `Aksara sane encen masuara '${target.nama}'?`
          : `Napi wastan aksara ring sor puniki?`,
        promptGlyph: isGlyphPrompt ? null : target.unicode,
        options: allOptions
      });
    }

    return generated;
  };

  const startStandardQuiz = () => {
    sound.playTap();
    clearPendingTimers();
    const qList = generateQuestions(5);
    setQuestions(qList);
    setCurrentIdx(0);
    setScore(0);
    scoreRef.current = 0;
    setCombo(0);
    setSelectedAnswer(null);
    setIsAnswerChecked(false);
    setQuizFinished(false);
    setMascotExpr('happy');
    setMascotBadge('🎯');
    setMascotSpeech(
      isSekar
        ? 'Uji Gancaran 5 Pitaken ngawitin! Pilih cawisan sane patut mangda polih akurasi 80% ke atas!'
        : 'Uratiang pitaken kapertama antuk dabdab. Pilih aksara sane anut!'
    );
    setMode('standard');
  };

  const startSpeedQuiz = () => {
    sound.playTap();
    clearPendingTimers();
    const qList = generateQuestions(15);
    setQuestions(qList);
    setCurrentIdx(0);
    setScore(0);
    scoreRef.current = 0;
    setCombo(0);
    setSelectedAnswer(null);
    setIsAnswerChecked(false);
    setTimeLeft(45);
    setQuizFinished(false);
    setMascotExpr('cheer');
    setMascotBadge('⚡');
    setMascotSpeech(
      isSekar
        ? 'Labuh Galah 45 Detik! Becatang limane Semeton, pupulang Combo XP pinih tegeh!'
        : 'Galah 45 detik ngawitin! Jaga fokus lan kecepatan memilih aksara!'
    );
    setMode('speed');
  };

  useEffect(() => {
    if (mode !== 'speed' || quizFinished) return;

    const timer = setInterval(() => {
      setTimeLeft(prevTime => {
        if (prevTime === 11) {
          setMascotExpr('surprised');
          setMascotBadge('⏰');
          setMascotSpeech('Aduh, galahe kantun 10 detik malih! Becatang malih, Semeton!');
        }
        if (prevTime <= 1) {
          clearInterval(timer);
          clearPendingTimers();
          finishQuiz(scoreRef.current);
          return 0;
        }
        return prevTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [mode, quizFinished, scoreRef]);

  const handleSelectAnswer = (option) => {
    if (isAnswerChecked) return;
    triggerHaptic('button');
    setSelectedAnswer(option);
    setIsAnswerChecked(true);

    const currentQ = questions[currentIdx];
    const isCorrect = option.id === currentQ.target.id;
    const earnedXp = isCorrect ? 20 + combo * 5 : 0;
    const nextScore = score + earnedXp;

    if (isCorrect) {
      triggerHaptic('quiz_success');
      sound.playCorrect();
      setScore(nextScore);
      scoreRef.current = nextScore;
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMascotExpr('cheer');
      setMascotBadge(nextCombo > 1 ? `🔥${nextCombo}x` : '✅');
      setMascotSpeech(
        nextCombo > 1
          ? `Wih, Combo ${nextCombo}x! Patut pisan: '${currentQ.target.nama}' (${currentQ.target.unicode})! +${earnedXp} XP!`
          : `Patut pisan! Punika aksara '${currentQ.target.nama}' (${currentQ.target.unicode}). +${earnedXp} XP!`
      );
    } else {
      triggerHaptic('quiz_error');
      sound.playIncorrect();
      setCombo(0);
      setMascotExpr('surprised');
      setMascotBadge('💡');
      setMascotSpeech(
        `Aduh, iwang akidik! Cawisan sane patut inggih punika '${currentQ.target.nama}' (${currentQ.target.unicode}). Ingetang reringgitannyane nggih!`
      );
    }

    answerTimeoutRef.current = setTimeout(() => {
      if (currentIdx + 1 < questions.length && (mode !== 'speed' || timeLeft > 0)) {
        setCurrentIdx(idx => idx + 1);
        setSelectedAnswer(null);
        setIsAnswerChecked(false);
      } else {
        finishQuiz(nextScore);
      }
    }, 1100);
  };

  // Desktop Keyboard Shortcut: Opsi 1-4 untuk menjawab kuis
  useEffect(() => {
    if ((mode !== 'standard' && mode !== 'speed') || quizFinished || isAnswerChecked) {
      return;
    }

    const currentQ = questions[currentIdx];
    const unregister = registerShortcutHandler({
      onQuizOption: (optionNum) => {
        const optionIdx = optionNum - 1;
        if (currentQ?.options && currentQ.options[optionIdx]) {
          handleSelectAnswer(currentQ.options[optionIdx]);
        }
      }
    });

    return () => unregister();
  }, [mode, quizFinished, isAnswerChecked, questions, currentIdx]);

  const finishQuiz = (finalScore) => {
    clearPendingTimers();
    setQuizFinished(true);
    sound.playQuestReward();
    setMascotExpr('cheer');
    setMascotBadge('🏆');
    setMascotSpeech(`Pasanggihan puput! Semeton molihang +${finalScore} XP! Jemet pisan!`);
    if (onCompleteQuizSession) {
      onCompleteQuizSession({
        mode,
        score: finalScore,
        totalQuestions: questions.length,
        accuracy: Math.min(100, Math.round((finalScore / (questions.length * 20)) * 100))
      });
    }
  };

  const handleExitToMenu = () => {
    sound.playTap();
    clearPendingTimers();
    setMascotExpr('happy');
    setMascotBadge('⚔️');
    setMascotSpeech('Mawali ka Kalangan Pasanggihan. Pilih tantangan sane encen malih, Semeton?');
    setMode('menu');
  };

  // ==========================================
  // RENDER: Menu Utama Kalangan Pasanggihan
  // ==========================================
  if (mode === 'menu') {
    return (
      <div className="view-container challenge-view" id="challenge-view">
        <MascotBuddy
          mascotId={mascotId}
          expression={mascotReaction?.expr || mascotExpr}
          reactionBadge={mascotReaction?.badge || mascotBadge}
          speechText={
            mascotSpeech ||
            mascotReaction?.text ||
            'Kalangan Pasanggihan sampun mabukak! Pilih mode tantangan ring sor, tiang pacang ngawasin skor Semeton!'
          }
          onOpenSelector={onOpenMascotSelector}
          size="sm"
        />

        <div className="page-header">
          <h2 className="page-title">Kalangan Pasanggihan Aksara</h2>
          <p className="page-desc">Pilih soroh pasanggihan: saking ngerakit keping lengkara lontar ngantos uji gancaran.</p>
        </div>

        <div className="challenge-mode-card featured-mode" onClick={startSentenceTileMode}>
          <div className="mode-icon-circle sentence-circle">🧩</div>
          <div className="mode-details">
            <div className="mode-badge-wrap">
              <span className="badge-featured">Pasanggihan Utama</span>
            </div>
            <h3 className="mode-title">Ngerakit Keping Lengkara</h3>
            <p className="mode-desc">Susun kepingan kecap aksara Bali mangda dados lengkara jangkep (upami: Om Swastyastu, Matur Suksma).</p>
            <div className="mode-meta">
              <span className="badge-meta">⚡ Ngantos +100 XP</span>
              <span className="badge-meta">📜 Uger Pasang Aksara</span>
            </div>
          </div>
          <button className="btn-start-mode" id="btn-start-sentence-tile">Rakit</button>
        </div>

        <div className="challenge-mode-card draw-sentence-card" onClick={startSentenceDrawMode}>
          <div className="mode-icon-circle draw-circle">✍️</div>
          <div className="mode-details">
            <h3 className="mode-title">Nyurat Lengkara Lontar</h3>
            <p className="mode-desc">Surat kecap aksara saka siki saking lengkara jangkep nganggen jeriji ring luur bidang ental.</p>
            <div className="mode-meta">
              <span className="badge-meta">🎨 Taksu Nyurat</span>
              <span className="badge-meta">✨ Reringgitan Lontar</span>
            </div>
          </div>
          <button className="btn-start-mode" id="btn-start-sentence-draw">Surat</button>
        </div>

        <div className="challenge-mode-card" onClick={startStandardQuiz}>
          <div className="mode-icon-circle">🎯</div>
          <div className="mode-details">
            <h3 className="mode-title">Uji Gancaran (5 Pitaken)</h3>
            <p className="mode-desc">Tebak becat aksara Wreastra miwah Gantungan. Becik pisan anggen muputang Sesana Rahina.</p>
            <div className="mode-meta">
              <span className="badge-meta">⚡ +100 Max XP</span>
              <span className="badge-meta">⏱️ Dabdab</span>
            </div>
          </div>
          <button className="btn-start-mode" id="btn-start-standard">Kawitin</button>
        </div>

        <div className="challenge-mode-card speed-card" onClick={startSpeedQuiz}>
          <div className="mode-icon-circle speed-circle">⚡</div>
          <div className="mode-details">
            <h3 className="mode-title">Labuh Galah (45 Detik)</h3>
            <p className="mode-desc">Cawis pitaken aksara akeh-akehne sadurung galahe telas. Pupulang combo XP pinih tegeh!</p>
            <div className="mode-meta">
              <span className="badge-meta">🔥 Lipet Combo</span>
              <span className="badge-meta">⏱️ 45 Detik</span>
            </div>
          </div>
          <button className="btn-start-mode" id="btn-start-speed">Tantang</button>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER: Ngerakit Keping Lengkara (Tile Builder)
  // ==========================================
  if (mode === 'sentence_tile') {
    return (
      <div className="view-container sentence-builder-view">
        <div className="quiz-top-bar">
          <button className="btn-quit-quiz" onClick={handleExitToMenu}>✕</button>
          <div className="quiz-progress-text">
            Lengkara {sentenceIdx + 1} saking {sentenceList.length}
          </div>
          <div className="quiz-score-pill">
            +{activeSentence.xp} XP
          </div>
        </div>

        <div className="challenge-mascot-wrapper">
          <MascotBuddy
            mascotId={mascotId}
            expression={mascotExpr}
            reactionBadge={mascotBadge}
            speechText={mascotSpeech || `Ngiring rakit kepingan kecap aksara ring sor puniki mangda dados lengkara: "${activeSentence.latin}"!`}
            onOpenSelector={onOpenMascotSelector}
            size="sm"
          />
        </div>

        <div className="sentence-prompt-card">
          <span className="prompt-level-badge">Undagan {activeSentence.level}</span>
          <h2 className="target-latin-title">{activeSentence.latin}</h2>
          <p className="target-meaning-desc">"{activeSentence.arti}"</p>
          <div className="target-full-preview">
            <span className="preview-label">Sasuratan Patut:</span>
            <span className="preview-glyph aksara-glyph">{activeSentence.aksaraFull}</span>
          </div>
        </div>

        <div className="sentence-slots-container">
          <div className="slots-header">
            <span>Papan Rakitan Lengkara (Tulsuk keping anggen ngelesang):</span>
          </div>
          <div className="slots-dropzone">
            {placedTiles.length === 0 ? (
              <div className="slot-empty-notice">Tulsuk keping aksara ring sor anggen ngerakit lengkara</div>
            ) : (
              placedTiles.map((tile) => (
                <button
                  key={tile.id}
                  className="placed-tile-btn"
                  onClick={() => handleRemoveTile(tile)}
                >
                  <span className="placed-glyph aksara-glyph">{tile.glyph}</span>
                  <span className="placed-label">{tile.label}</span>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="available-tiles-container">
          <div className="tiles-header">
            <span>Pilihan Keping Kecap Aksara:</span>
          </div>
          <div className="tiles-grid">
            {availableTiles.map((tile) => (
              <button
                key={tile.id}
                className="available-tile-btn"
                onClick={() => handlePlaceTile(tile)}
              >
                <span className="tile-glyph aksara-glyph">{tile.glyph}</span>
                <span className="tile-label">{tile.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="sentence-action-buttons">
          {sentenceValidation?.success ? (
            <button 
              className="btn-next-sentence-celebrate"
              onClick={() => {
                sound.playTap();
                initSentenceChallenge((sentenceIdx + 1) % sentenceList.length);
              }}
              id="btn-next-sentence"
            >
              🎉 Lantur ka Lengkara Salanturnyane ➔ (+{activeSentence.xp} XP)
            </button>
          ) : (
            <>
              <button 
                className="btn-check-sentence"
                onClick={handleValidateSentence}
                disabled={placedTiles.length === 0}
                id="btn-validate-sentence"
              >
                ✨ Tureksa Rakitan Lengkara
              </button>

              <button 
                className="btn-reset-tiles"
                onClick={() => {
                  sound.playTap();
                  initSentenceChallenge(sentenceIdx);
                }}
                disabled={placedTiles.length === 0}
                title="Waliang samian keping ka papan pilihan"
              >
                🔄 Waliang Keping
              </button>
            </>
          )}
        </div>

        {sentenceValidation && (
          <div className={`validation-alert ${sentenceValidation.success ? 'success' : 'error'}`}>
            <span className="alert-icon">{sentenceValidation.success ? '🎉' : '⚠️'}</span>
            <div className="alert-text">
              <strong>{sentenceValidation.success ? 'Anut Uger-Uger!' : 'Tureksa Malih'}</strong>
              <p>{sentenceValidation.message}</p>
              {sentenceValidation.success && (
                <p className="kaidah-note"><strong>Uger Sastra:</strong> {activeSentence.kaidahInfo}</p>
              )}
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // RENDER: Nyurat Lengkara Lontar (Finger Canvas)
  // ==========================================
  if (mode === 'sentence_draw') {
    return (
      <div className="view-container sentence-draw-view">
        <div className="quiz-top-bar">
          <button className="btn-quit-quiz" onClick={handleExitToMenu}>✕</button>
          <div className="quiz-progress-text">
            Kecap {drawCharIdx + 1} / {targetDrawChars.length}
          </div>
          <div className="quiz-score-pill">
            +{activeDrawSentence.xp} XP
          </div>
        </div>

        <MascotBuddy
          mascotId={mascotId}
          expression={mascotExpr}
          reactionBadge={mascotBadge}
          speechText={mascotSpeech}
          onOpenSelector={onOpenMascotSelector}
          size="sm"
          compact={true}
        />

        <div className="sentence-draw-header-card">
          <h3 className="draw-sentence-title">{activeDrawSentence.latin}</h3>
          <p className="draw-sentence-meaning">"{activeDrawSentence.arti}"</p>
          
          <div className="sentence-char-timeline">
            {targetDrawChars.map((item, idx) => (
              <span 
                key={item.id} 
                className={`timeline-char-pill ${idx === drawCharIdx ? 'active' : idx < drawCharIdx ? 'done' : ''}`}
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>

        <div className="canvas-wrapper sentence-canvas-wrap">
          <div className="canvas-watermark" aria-hidden="true">
            <span className="watermark-glyph aksara-glyph">{currentTargetChar?.glyph}</span>
          </div>

          <canvas
            ref={canvasRef}
            width={380}
            height={280}
            className="interactive-canvas"
            onMouseDown={startDrawTouch}
            onMouseMove={moveDrawTouch}
            onMouseUp={stopDrawTouch}
            onMouseLeave={stopDrawTouch}
            onTouchStart={startDrawTouch}
            onTouchMove={moveDrawTouch}
            onTouchEnd={stopDrawTouch}
          />
        </div>

        <div className="sentence-draw-actions">
          <button 
            className="btn-clear-draw"
            onClick={() => {
              sound.playTap();
              clearDrawCanvas();
              setMascotExpr('encourage');
              setMascotBadge('🧹');
              setMascotSpeech('Lontar sampun kausap bersih. Surat malih kecap aksarane alon-alon!');
            }}
          >
            🗑️ Usap
          </button>
          <button 
            className="btn-submit-drawn-char"
            onClick={handleValidateDrawnChar}
            disabled={!hasDrawnCurrentChar}
            id="btn-validate-drawn-char"
          >
            {drawCharIdx + 1 === targetDrawChars.length ? '✨ Puputang Lengkara' : 'Lantur Kecap ➔'}
          </button>
        </div>

        {drawFeedback && (
          <div className={`validation-alert ${drawFeedback.success ? 'success' : 'error'}`}>
            <span className="alert-icon">{drawFeedback.success ? '🎉' : '⚠️'}</span>
            <div className="alert-text">
              <strong>{drawFeedback.success ? 'Sasuratan Becik!' : 'Indayang Jumunin'}</strong>
              <p>{drawFeedback.message}</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==========================================
  // RENDER: Pikolih Pasanggihan Standar/Speed
  // ==========================================
  if (quizFinished) {
    return (
      <div className="view-container quiz-result-view">
        <MascotBuddy
          mascotId={mascotId}
          expression="cheer"
          reactionBadge="🏆"
          speechText={mascotSpeech || `Wih, angayu bagia! Semeton molihang +${score} XP ring pasanggihan puniki!`}
          onOpenSelector={onOpenMascotSelector}
          size="sm"
        />

        <div className="result-card">
          <div className="result-trophy">🏆</div>
          <h2 className="result-title">Pasanggihan Puput!</h2>
          <p className="result-subtitle">Semeton sampun ngasah kawagedan sastra Aksara Bali rahinane mangkin.</p>

          <div className="result-stats-row">
            <div className="result-stat-box">
              <span className="stat-num">+{score}</span>
              <span className="stat-label">Pupulan XP Katampi</span>
            </div>
            <div className="result-stat-box">
              <span className="stat-num">{combo > 0 ? `${combo}x` : '1x'}</span>
              <span className="stat-label">Combo Pinih Tegeh</span>
            </div>
          </div>

          <div className="result-actions">
            <button 
              className="btn-primary-block"
              onClick={mode === 'speed' ? startSpeedQuiz : startStandardQuiz}
              id="btn-play-again"
            >
              🔄 Jumunin Malih
            </button>
            <button 
              className="btn-outline-block"
              onClick={handleExitToMenu}
              id="btn-back-menu"
            >
              ⬅️ Mawali ka Kalangan Pasanggihan
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // RENDER: Uji Gancaran / Labuh Galah Aktif
  // ==========================================
  const currentQ = questions[currentIdx];

  return (
    <div className="view-container active-quiz-view">
      <div className="quiz-top-bar">
        <button 
          className="btn-quit-quiz"
          onClick={handleExitToMenu}
          title="Medal saking pasanggihan"
        >
          ✕
        </button>

        <div className="quiz-progress-text">
          Pitaken {currentIdx + 1} / {questions.length}
        </div>

        {mode === 'speed' ? (
          <div className="quiz-timer-pill">⏱️ {timeLeft}s</div>
        ) : (
          <div className="quiz-score-pill">⚡ {score} XP</div>
        )}
      </div>

      {/* Maskot Ikut Campur Langsung di Atas Soal Kuis! */}
      <MascotBuddy
        mascotId={mascotId}
        expression={mascotExpr}
        reactionBadge={mascotBadge}
        speechText={mascotSpeech}
        onOpenSelector={onOpenMascotSelector}
        size="sm"
        compact={true}
      />

      {combo > 1 && (
        <div className="combo-banner">
          🔥 COMBO {combo}X (+{combo * 5} Paica XP)
        </div>
      )}

      <div className="question-card">
        <h3 className="question-text">{currentQ?.questionText}</h3>
        {currentQ?.promptGlyph && (
          <div className="question-glyph-box">
            <span className="prompt-glyph aksara-glyph">{currentQ.promptGlyph}</span>
          </div>
        )}
      </div>

      <div className="options-grid">
        {currentQ?.options.map((option, idx) => {
          let optionClass = 'quiz-option-btn';
          if (isAnswerChecked) {
            if (option.id === currentQ.target.id) {
              optionClass += ' correct';
            } else if (selectedAnswer?.id === option.id) {
              optionClass += ' incorrect';
            }
          }

          return (
            <button
              key={option.id}
              className={optionClass}
              onClick={() => handleSelectAnswer(option)}
              disabled={isAnswerChecked}
            >
              <span className="shortcut-badge-num">[{idx + 1}]</span>
              {currentQ.isGlyphPrompt ? (
                <span className="option-glyph aksara-glyph">{option.unicode}</span>
              ) : (
                <span className="option-name">{option.nama}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

import React, { useRef, useState, useEffect, useCallback } from 'react';
import { sound } from '../utils/audio';
import MascotBuddy from '../components/MascotBuddy';
import { getReactionForKey } from '../utils/mascotReactions';
import { registerShortcutHandler } from '../utils/keyboardManager';
import { triggerHaptic } from '../utils/nativeMobile';

export default function DrawView({ 
  dataset, 
  preselectedAksara, 
  userData,
  onCompleteDrawing,
  onOpenMascotSelector
}) {
  const canvasRef = useRef(null);
  const canvasWrapperRef = useRef(null);
  const [selectedId, setSelectedId] = useState(preselectedAksara?.id || 'ha');
  const [strokeColor, setStrokeColor] = useState('#8B4513');
  const [lineWidth] = useState(10);
  const [, setIsDrawing] = useState(false);
  const [showGuide, setShowGuide] = useState(true);
  const [validationResult, setValidationResult] = useState(null);
  const [hasDrawn, setHasDrawn] = useState(false);

  // Vector stroke undo stack
  const [strokes, setStrokes] = useState([]);
  const strokesRef = useRef([]);
  strokesRef.current = strokes;

  // Real-time drawing refs to avoid lag
  const isDrawingRef = useRef(false);
  const currentStrokeRef = useRef(null);

  const [strokeCount, setStrokeCount] = useState(0);
  const [maxStrokes, setMaxStrokes] = useState(1);
  const [strokeNotice, setStrokeNotice] = useState(null);

  const mascotId = userData?.selectedMascot || 'bagus';
  const isSekar = mascotId === 'sekar';
  const [mascotExpr, setMascotExpr] = useState('proud');
  const [mascotBadge, setMascotBadge] = useState('✍️');
  const [mascotSpeech, setMascotSpeech] = useState(
    'Tegarang surat alon-alon nulad reringgitan ring luur lontare. Siki goresan kemanten mangda polih +30 XP jangkep!'
  );

  const drawableList = [
    ...(dataset.wreastra || []).map(i => ({ ...i, group: 'Wreastra' })),
    ...(dataset.gantungan || []).map(i => ({ ...i, unicode: i.kombinasi, group: 'Gantungan' })),
    ...(dataset.gempelan || []).map(i => ({ ...i, unicode: i.kombinasi, group: 'Gempelan' }))
  ];

  const currentAksara = drawableList.find(i => i.id === selectedId) || drawableList[0];

  // Helper to redraw all strokes from vector stack
  const redrawAllStrokes = useCallback((strokeList) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.restore();

    strokeList.forEach(stroke => {
      if (!stroke.points || stroke.points.length === 0) return;
      ctx.beginPath();
      ctx.strokeStyle = stroke.color;
      ctx.lineWidth = stroke.lineWidth || 10;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      if (stroke.points.length === 1) {
        ctx.lineTo(stroke.points[0].x, stroke.points[0].y);
      } else {
        for (let i = 1; i < stroke.points.length; i++) {
          ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
        }
      }
      ctx.stroke();
    });
  }, []);

  // Backing store scaling with devicePixelRatio
  const setupCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    const wrapper = canvasWrapperRef.current;
    if (!canvas) return;

    const rect = wrapper ? wrapper.getBoundingClientRect() : canvas.getBoundingClientRect();
    const width = rect.width > 0 ? rect.width : (canvas.clientWidth || 380);
    const height = rect.height > 0 ? rect.height : (canvas.clientHeight || 320);

    const dpr = window.devicePixelRatio || 1;
    const targetW = Math.round(width * dpr);
    const targetH = Math.round(height * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      const ctx = canvas.getContext('2d');
      if (ctx && ctx.setTransform) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      redrawAllStrokes(strokesRef.current);
    }
  }, [redrawAllStrokes]);

  useEffect(() => {
    setupCanvasSize();

    let resizeObserver = null;
    let rafId = null;
    if (typeof ResizeObserver !== 'undefined' && canvasWrapperRef.current) {
      resizeObserver = new ResizeObserver(() => {
        if (rafId !== null) cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(() => {
          rafId = null;
          setupCanvasSize();
        });
      });
      resizeObserver.observe(canvasWrapperRef.current);
    }

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [setupCanvasSize]);

  useEffect(() => {
    if (preselectedAksara) {
      setSelectedId(preselectedAksara.id);
    }
  }, [preselectedAksara]);

  const clearCanvas = useCallback((withChatter = true) => {
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
      }
    }
    setStrokes([]);
    strokesRef.current = [];
    currentStrokeRef.current = null;
    isDrawingRef.current = false;
    setIsDrawing(false);
    setValidationResult(null);
    setHasDrawn(false);
    setStrokeCount(0);
    setMaxStrokes(1);
    setStrokeNotice(null);
    if (withChatter) {
      const r = getReactionForKey('canvas_clear', mascotId);
      setMascotExpr(r.expr);
      setMascotBadge(r.badge);
      setMascotSpeech(r.text);
    }
  }, [mascotId]);

  useEffect(() => {
    clearCanvas(false);
    const target = drawableList.find(i => i.id === selectedId) || drawableList[0];
    if (target) {
      setMascotExpr('curious');
      setMascotBadge(target.unicode || '✍️');
      setMascotSpeech(
        isSekar
          ? `Siap nyurat '${target.nama}' (${target.unicode})! Kawitin saking sisi kiwa baduur, tiang ngawasin saking iriki nggih!`
          : `Aksara '${target.nama}' (${target.unicode}) sampun sayaga ring luur lontar. Tarik pengrupak antuk dabdab.`
      );
    }
  }, [selectedId, clearCanvas, isSekar]);

  // Stroke-by-stroke undo
  const handleUndo = useCallback(() => {
    if (strokes.length === 0) return;
    sound.playTap();
    const newStrokes = strokes.slice(0, -1);
    setStrokes(newStrokes);
    strokesRef.current = newStrokes;
    setStrokeCount(newStrokes.length);
    setHasDrawn(newStrokes.length > 0);
    setValidationResult(null);
    redrawAllStrokes(newStrokes);

    setMascotExpr('curious');
    setMascotBadge('↩️');
    setMascotSpeech('Goresan pinih ungkur kawangdeang. Durusang jumunin malih.');
  }, [strokes, redrawAllStrokes]);

  // Global Ctrl+Z / Cmd+Z shortcut listener via keyboardManager
  useEffect(() => {
    const unregister = registerShortcutHandler({
      onCanvasUndo: () => {
        handleUndo();
      }
    });

    return () => unregister();
  }, [handleUndo]);

  const getPointerCoords = (e, canvas) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handlePointerDown = (e) => {
    e.preventDefault();
    triggerHaptic('stroke');
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (strokeCount >= maxStrokes) {
      sound.playIncorrect();
      setStrokeNotice(`Wates ${maxStrokes} goresan sampun telas. Wewehin goresan ring tombol beten utawi tureksa pikolih nyurat!`);
      setMascotExpr('surprised');
      setMascotBadge('🛑');
      const limitMsg = isSekar
        ? `Eits, jatah ${maxStrokes} goresan sampun telas, Semeton! Tulsuk '+ Weweh Goresan' yening durung puput!`
        : `Jatah ${maxStrokes} goresan sampun kaanggen. Tulsuk tombol '+ Weweh Goresan' yening jagi nglanturang reringgitan!`;
      setMascotSpeech(limitMsg);
      return;
    }

    if (canvas.setPointerCapture) {
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {
        // Ignore in test or unsupported environments
      }
    }

    const { x, y } = getPointerCoords(e, canvas);
    const ctx = canvas.getContext('2d');

    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    currentStrokeRef.current = {
      color: strokeColor,
      lineWidth,
      points: [{ x, y }]
    };

    isDrawingRef.current = true;
    setIsDrawing(true);
    setHasDrawn(true);
    setStrokeNotice(null);
    sound.playBrushStroke();

    const r = getReactionForKey('canvas_drawing', mascotId);
    setMascotExpr(r.expr);
    setMascotBadge(r.badge);
    setMascotSpeech(r.text);
  };

  const handlePointerMove = (e) => {
    if (!isDrawingRef.current || !currentStrokeRef.current) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;

    const { x, y } = getPointerCoords(e, canvas);
    const points = currentStrokeRef.current.points;
    const lastPoint = points[points.length - 1];
    points.push({ x, y });

    const ctx = canvas.getContext('2d');
    ctx.beginPath();
    ctx.moveTo(lastPoint.x, lastPoint.y);
    ctx.lineTo(x, y);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();
  };

  const handlePointerUp = (e) => {
    if (isDrawingRef.current && currentStrokeRef.current) {
      e.preventDefault();
      const canvas = canvasRef.current;
      if (canvas && canvas.releasePointerCapture) {
        try {
          canvas.releasePointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
      }

      const completedStroke = currentStrokeRef.current;
      currentStrokeRef.current = null;
      isDrawingRef.current = false;
      setIsDrawing(false);

      const nextStrokes = [...strokes, completedStroke];
      setStrokes(nextStrokes);
      strokesRef.current = nextStrokes;
      const nextCount = nextStrokes.length;
      setStrokeCount(nextCount);

      if (nextCount < maxStrokes) {
        setMascotExpr('happy');
        setMascotBadge('🖌️');
        setMascotSpeech(`Goresan kaping ${nextCount} puput! Semeton kantun madue sisa ${maxStrokes - nextCount} goresan malih.`);
      } else {
        setMascotExpr('proud');
        setMascotBadge('✨');
        setMascotSpeech(
          isSekar
            ? `Nah, goresan (${nextCount}/${maxStrokes}) sampun puput! Wani tulsuk 'Tureksa Goresan' mangkin utawi tambah goresan?`
            : `Goresan puput (${nextCount}/${maxStrokes}). Durusang tureksa mangkin utawi wewehin goresan yening durung jangkep.`
        );
      }
    }
  };

  const handleAddStroke = () => {
    if (maxStrokes >= 5) return;
    sound.playTap();
    const nextMax = maxStrokes + 1;
    setMaxStrokes(nextMax);
    setStrokeNotice(null);
    setMascotExpr('happy');
    setMascotBadge('➕');
    const msg = `Wates goresan kawewehin dados ${nextMax} goresan (Pinih akeh 5). Durusang jangkepin reringgitan aksarane!`;
    setMascotSpeech(msg);
    sound.speakMascot(msg, mascotId);
  };

  const handleSelectInk = (colorHex, reactionKey) => {
    sound.playTap();
    setStrokeColor(colorHex);
    const r = getReactionForKey(reactionKey, mascotId);
    setMascotExpr(r.expr);
    setMascotBadge(r.badge);
    setMascotSpeech(r.text);
  };

  const handleToggleGuide = () => {
    sound.playTap();
    const nextGuide = !showGuide;
    setShowGuide(nextGuide);
    const r = getReactionForKey(nextGuide ? 'guide_on' : 'guide_off', mascotId);
    setMascotExpr(r.expr);
    setMascotBadge(r.badge);
    setMascotSpeech(r.text);
  };

  const calculateXpReward = (stkCount) => {
    if (stkCount <= 1) return 30;
    if (stkCount === 2) return 25;
    if (stkCount === 3) return 22;
    return 20;
  };

  const handleValidateDrawing = () => {
    const canvas = canvasRef.current;
    if (!canvas || !currentAksara) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setValidationResult({ success: false, score: 0, message: 'Canvas nenten sayaga.' });
      return;
    }
    
    const w = canvas.width;
    const h = canvas.height;
    
    let userImg;
    try {
      userImg = ctx.getImageData(0, 0, w, h);
    } catch (err) {
      console.warn('[Canvas] getImageData error:', err);
      setValidationResult({ success: false, score: 0, message: 'Nenten mrasidayang maos goresan kanvas.' });
      return;
    }

    let userPixels = 0;
    for (let i = 3; i < userImg.data.length; i += 4) {
      if (userImg.data[i] > 25) userPixels++;
    }

    if (userPixels < 350) {
      sound.playIncorrect();
      setValidationResult({
        success: false,
        score: 0,
        message: 'Goresan pengrupak kantun akidik pisan. Tulad reringgitan mal aksara ring luur lontare!'
      });
      setMascotExpr('encourage');
      setMascotBadge('🧐');
      const msg = 'Pepetan pengrupake kantun tipis pisan. Indayang surat malih mangda tatas kanten!';
      setMascotSpeech(msg);
      sound.speakMascot(msg, mascotId);
      return;
    }

    const guideCanvas = document.createElement('canvas');
    guideCanvas.width = w;
    guideCanvas.height = h;
    const gCtx = guideCanvas.getContext('2d');
    if (!gCtx) return;
    
    gCtx.textAlign = 'center';
    gCtx.textBaseline = 'middle';
    gCtx.font = '600 170px "Noto Sans Balinese", serif';
    gCtx.strokeStyle = '#000000';
    gCtx.lineWidth = 44;
    gCtx.lineCap = 'round';
    gCtx.lineJoin = 'round';
    gCtx.strokeText(currentAksara.unicode, w / 2, h / 2);
    gCtx.fillText(currentAksara.unicode, w / 2, h / 2);
    const guideImg = gCtx.getImageData(0, 0, w, h);

    const coreCanvas = document.createElement('canvas');
    coreCanvas.width = w;
    coreCanvas.height = h;
    const cCtx = coreCanvas.getContext('2d');
    if (!cCtx) return;
    
    cCtx.textAlign = 'center';
    cCtx.textBaseline = 'middle';
    cCtx.font = '600 170px "Noto Sans Balinese", serif';
    cCtx.lineWidth = 14;
    cCtx.strokeText(currentAksara.unicode, w / 2, h / 2);
    cCtx.fillText(currentAksara.unicode, w / 2, h / 2);
    const coreImg = cCtx.getImageData(0, 0, w, h);

    let hitPixels = 0;
    let strayPixels = 0;
    let targetCoreCount = 0;
    let coreHitCount = 0;

    for (let i = 3; i < userImg.data.length; i += 4) {
      const userAlpha = userImg.data[i];
      const guideAlpha = guideImg.data[i];
      const coreAlpha = coreImg.data[i];

      if (coreAlpha > 25) targetCoreCount++;

      if (userAlpha > 25) {
        if (guideAlpha > 20) {
          hitPixels++;
          if (coreAlpha > 20) coreHitCount++;
        } else {
          strayPixels++;
        }
      }
    }

    const strayRate = userPixels > 0 ? (strayPixels / userPixels) : 1;
    const precision = userPixels > 0 ? (hitPixels / userPixels) : 0;
    const coverageRate = targetCoreCount > 0 ? (coreHitCount / targetCoreCount) : 1;

    if (strayRate > 0.48) {
      sound.playIncorrect();
      const strayPercent = Math.round(strayRate * 100);
      setValidationResult({
        success: false,
        score: Math.max(10, Math.round(precision * 100)),
        message: `Goresan nglintang saking mal (${strayPercent}% medal saking uger-uger). Jaga mangda limane tetep anut ring mal aksara!`
      });
      setMascotExpr('surprised');
      setMascotBadge('📐');
      const msg = 'Goresane wenten sane nglintang saking uger-uger lontar. Usap dumun, raris jumunin alon-alon nggih!';
      setMascotSpeech(msg);
      sound.speakMascot(msg, mascotId);
      return;
    }

    if (coverageRate < 0.14) {
      sound.playIncorrect();
      const covPercent = Math.round(coverageRate * 100);
      setValidationResult({
        success: false,
        score: Math.max(15, Math.round(coverageRate * 100)),
        message: `Reringgitan aksara durung jangkep (${covPercent}% kapasang). Wewehin goresan anggen nyangkepin ulun, awak, miwah bitisnyane!`
      });
      setMascotExpr('encourage');
      setMascotBadge('✍️');
      const msg = 'Reringgitan aksarane durung puput. Tulsuk "+ Weweh Goresan" anggen nyangkepin!';
      setMascotSpeech(msg);
      sound.speakMascot(msg, mascotId);
      return;
    }

    if (precision < 0.45) {
      sound.playIncorrect();
      setValidationResult({
        success: false,
        score: Math.round(precision * 100),
        message: 'Goresan durung asah. Tegarang tarik garis alon-alon nututin lekukan mal lontar!'
      });
      setMascotExpr('encourage');
      setMascotBadge('💪');
      const msg = 'Limane kantun obah akidik. Tegarang tarik garis dabdab nututin mal aksara.';
      setMascotSpeech(msg);
      sound.speakMascot(msg, mascotId);
      return;
    }

    const earnedXp = calculateXpReward(strokeCount);
    const score = Math.min(100, Math.round((precision * 0.6 + coverageRate * 0.4) * 100));
    sound.playCorrect();

    setValidationResult({
      success: true,
      score,
      earnedXp,
      message: `Lengut pisan! Sasuratan ${currentAksara.nama} puput antuk ${strokeCount || 1} goresan (Katatasan: ${score}%). Paica +${earnedXp} XP katampi!`
    });

    setMascotExpr('cheer');
    setMascotBadge('🏆');
    const cheerMsg = `Wih, lengut pisan! Reringgitan aksarane sampun anut lan becik. Puniki paica +${earnedXp} XP kanggen Semeton!`;
    setMascotSpeech(cheerMsg);
    sound.speakMascot(cheerMsg, mascotId);

    if (onCompleteDrawing) {
      onCompleteDrawing({ ...currentAksara, earnedXp });
    }
  };

  const currentRewardPreview = calculateXpReward(strokeCount || 1);

  return (
    <div className="view-container draw-view" id="draw-view" data-testid="draw-view">
      <div className="page-header">
        <h2 className="page-title">Studio Nyurat Aksara Bali</h2>
        <p className="page-desc">Melatih goresan aksara ring lontar kanvas antuk kursor pengrupak lan panuntun tri angga.</p>
      </div>

      <div className="studio-split-container">
        {/* Left Column: Canvas + Controls + Validation */}
        <div className="canvas-column">
          <div className="canvas-wrapper" ref={canvasWrapperRef} data-testid="canvas-wrapper">
            {showGuide && (
              <div className="canvas-guides-overlay" aria-hidden="true" data-testid="canvas-guides-overlay">
                {/* Triple Lontar Guide Lines */}
                <div className="guide-line ulun-line" data-testid="ulun-line">
                  <span className="guide-label">Ulun (22%)</span>
                </div>
                <div className="guide-line awak-line" data-testid="awak-line">
                  <span className="guide-label">Awak (52%)</span>
                </div>
                <div className="guide-line bitis-line" data-testid="bitis-line">
                  <span className="guide-label">Bitis (80%)</span>
                </div>

                {/* Ghost Font Tracing Template */}
                <div className="canvas-watermark">
                  <span className="watermark-glyph aksara-glyph">{currentAksara?.unicode}</span>
                </div>
              </div>
            )}

            <canvas
              ref={canvasRef}
              className="interactive-canvas cursor-pengrupak"
              style={{ touchAction: 'none' }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
            />
          </div>

          <div className="canvas-toolbar">
            <div className="tool-group">
              <button 
                className={`color-dot sienna ${strokeColor === '#8B4513' ? 'active' : ''}`}
                onClick={() => handleSelectInk('#8B4513', 'ink_sienna')}
                title="Mangsi Lontar Coklat"
                aria-label="Mangsi Coklat"
              />
              <button 
                className={`color-dot gold ${strokeColor === '#C98A0C' ? 'active' : ''}`}
                onClick={() => handleSelectInk('#C98A0C', 'ink_gold')}
                title="Mangsi Prada Mas"
                aria-label="Mangsi Prada Mas"
              />
              <button 
                className={`color-dot black ${strokeColor === '#1A1208' ? 'active' : ''}`}
                onClick={() => handleSelectInk('#1A1208', 'ink_black')}
                title="Mangsi Tingkih Selem"
                aria-label="Mangsi Selem"
              />
            </div>

            <div className="tool-group">
              <button
                className="tool-btn btn-undo"
                data-testid="btn-undo"
                id="btn-undo-stroke"
                onClick={handleUndo}
                disabled={strokes.length === 0}
                title="Batalang goresan pinih ungkur (Ctrl+Z)"
              >
                ↩️ Batalang
              </button>
              <button 
                className={`tool-btn ${showGuide ? 'active' : ''}`}
                onClick={handleToggleGuide}
                data-testid="btn-toggle-guide"
                title="Tampilang utawi engkebang mal aksara"
              >
                👁️ Mal Pola
              </button>
              <button 
                className="tool-btn danger"
                onClick={() => {
                  sound.playTap();
                  clearCanvas(true);
                }}
                data-testid="btn-clear-canvas"
                title="Usap lontar lan jumunin"
              >
                🗑️ Usap & Jumunin
              </button>
            </div>
          </div>

          <button 
            className="btn-validate-stroke" 
            onClick={handleValidateDrawing}
            disabled={!hasDrawn}
            id="btn-validate-stroke"
          >
            ✨ Tureksa Goresan (+{currentRewardPreview} XP)
          </button>

          {validationResult && (
            <div className={`validation-alert ${validationResult.success ? 'success' : 'error'}`}>
              <span className="alert-icon">{validationResult.success ? '🎉' : '⚠️'}</span>
              <div className="alert-text">
                <strong>{validationResult.success ? 'Sampun Anut!' : 'Indayang Jumunin'}</strong>
                <p>{validationResult.message}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Tools & Mentor */}
        <div className="tools-column">
          <div className="section-card aksara-select-card">
            <label htmlFor="select-aksara-target" className="section-title">
              Pilih Aksara sane Jagi Kasurat
            </label>
            <select 
              id="select-aksara-target"
              className="aksara-dropdown"
              value={selectedId}
              onChange={(e) => {
                sound.playTap();
                setSelectedId(e.target.value);
              }}
            >
              {drawableList.map(item => (
                <option key={item.id} value={item.id}>
                  {item.nama} ({item.group}): {item.unicode}
                </option>
              ))}
            </select>
          </div>

          <div className="stroke-status-bar">
            <div className="stroke-badge-info">
              <span className="stroke-counter-tag">
                🖌️ Goresan: <strong>{strokeCount} / {maxStrokes}</strong>
              </span>
              <span className="stroke-xp-tag">
                ⚡ Paica: <strong>+{currentRewardPreview} XP</strong>
              </span>
            </div>

            <button
              className="btn-add-stroke"
              onClick={handleAddStroke}
              disabled={maxStrokes >= 5}
              title="Wewehin wates goresan yening perlu goresan tiosan (pinih akeh 5x)"
            >
              <span>+ Weweh Goresan ({maxStrokes}/5)</span>
            </button>
          </div>

          {strokeNotice && (
            <div className="stroke-notice-alert">
              <span>⚠️ {strokeNotice}</span>
            </div>
          )}

          <div className="draw-mascot-wrapper">
            <MascotBuddy
              mascotId={mascotId}
              expression={mascotExpr}
              reactionBadge={mascotBadge}
              speechText={mascotSpeech}
              onOpenSelector={onOpenMascotSelector}
              size="sm"
            />
          </div>

          <div className="section-card stroke-guide-card">
            <h4 className="guide-heading">✍️ Tata Urutan Nyurat: {currentAksara?.nama}</h4>
            {currentAksara?.urutanGoresan ? (
              <ol className="stroke-step-list">
                {currentAksara.urutanGoresan.map((step, idx) => (
                  <li
                    key={idx}
                    className="stroke-step-item"
                    onClick={() => {
                      sound.playTap();
                      setMascotExpr('curious');
                      setMascotBadge(`${idx + 1}`);
                      setMascotSpeech(`Undagan goresan kaping ${idx + 1}: ${step}`);
                    }}
                    style={{ cursor: 'pointer' }}
                  >
                    <span className="step-num">{idx + 1}</span>
                    <span className="step-text">{step}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="guide-placeholder">
                {currentAksara?.aturanKhusus || currentAksara?.fungsi || 'Tarik garis saking sisi kiwa malengkung manut arah jaum jam.'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

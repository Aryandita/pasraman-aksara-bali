import React, { useState, useEffect, useRef } from 'react';
import AppIcon from './AppIcon';

export default function LoadingScreen({ onLoaded }) {
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState('Nyiagayang papan ental pasraman...');
  const [isFadingOut, setIsFadingOut] = useState(false);
  const onLoadedRef = useRef(onLoaded);

  useEffect(() => {
    onLoadedRef.current = onLoaded;
  }, [onLoaded]);

  useEffect(() => {
    let isMounted = true;

    async function performRealLoading() {
      try {
        if (isMounted) {
          setStatusText('Mungkah reringgitan aksara Noto Sans Balinese...');
          setProgress(20);
        }

        if (document.fonts) {
          const timeoutPromise = new Promise(r => setTimeout(r, 600));
          await Promise.race([document.fonts.ready, timeoutPromise]);
          try {
            await Promise.race([
              document.fonts.load('16px "Noto Sans Balinese Local"'),
              new Promise(r => setTimeout(r, 400))
            ]);
          } catch {
            // Font loading fallback
          }
        }
        await new Promise(r => setTimeout(r, 200));

        if (isMounted) {
          setStatusText('Mungkah cakepan 18 Wreastra, Gantungan, & Angka Bali...');
          setProgress(50);
        }
        await new Promise(r => setTimeout(r, 220));

        if (isMounted) {
          setStatusText('Nyiagayang laras tiing Rindik & Kanti Pasraman...');
          setProgress(75);
        }
        await new Promise(r => setTimeout(r, 220));

        if (isMounted) {
          setStatusText('Ngambil catetan geni jemet miwah pamargin malajah...');
          setProgress(95);
        }
        await new Promise(r => setTimeout(r, 200));

        if (isMounted) {
          setProgress(100);
          setStatusText('Rahajeng Rauh ring Pasraman Aksara Bali!');
          await new Promise(r => setTimeout(r, 250));
          setIsFadingOut(true);
          await new Promise(r => setTimeout(r, 350));
          if (onLoadedRef.current) onLoadedRef.current();
        }
      } catch {
        if (isMounted && onLoadedRef.current) onLoadedRef.current();
      }
    }

    performRealLoading();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div id="loading-screen" data-testid="loading-screen" className={`loading-screen-backdrop ${isFadingOut ? 'fade-out' : ''}`}>
      <div className="loading-card-content">
        {/* Ikon Resmi Aplikasi Pasraman Aksara Bali dengan Animasi Mandala */}
        <div className="loading-mandala-box" style={{ width: 112, height: 112, marginBottom: 22 }}>
          <AppIcon size={104} animated={true} />
        </div>

        <h1 className="loading-app-title">Pasraman Aksara Bali</h1>
        <p className="loading-app-tagline">Malajah Nyurat, Ngwacen, & Ngwerdiang Sastra Lontar</p>

        <div className="real-progress-container">
          <div className="real-progress-track">
            <div 
              className="real-progress-fill" 
              style={{ width: `${progress}%` }} 
            />
          </div>
          <div className="real-progress-meta">
            <span className="progress-status-text">{statusText}</span>
            <span className="progress-percent-text">{progress}%</span>
          </div>
        </div>

        <div className="loading-decor-carik">
          <span>| ᬑᬁ ᬲ᭄ᬯᬲ᭄ᬢ᭄ᬬᬲ᭄ᬢᬸ |</span>
        </div>
      </div>
    </div>
  );
}

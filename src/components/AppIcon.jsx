import React, { useState } from 'react';

/**
 * AppIcon: Komponen Ikon Resmi Pasraman Aksara Bali
 * Menampilkan ikon resmi beresolusi tinggi (aksara Ha berlapis emas, cakepan lontar, pengrupak, bunga jepun)
 * lengkap dengan efek orbit mandala emas bila animated=true.
 */
export default function AppIcon({ 
  size = 48, 
  animated = false, 
  className = '', 
  alt = 'Pasraman Aksara Bali',
  onClick = null 
}) {
  const [imgSrc, setImgSrc] = useState('./app-icon.png');

  const dimension = typeof size === 'number' ? `${size}px` : size;

  return (
    <div
      className={`app-icon-wrapper ${animated ? 'has-mandala-orbit' : ''} ${className}`}
      onClick={onClick}
      style={{
        width: dimension,
        height: dimension,
        position: 'relative',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        cursor: onClick ? 'pointer' : 'default'
      }}
      role="img"
      aria-label={alt}
    >
      {/* Efek Orbit Mandala Emas Berputar saat animated={true} */}
      {animated && (
        <>
          <div
            className="app-icon-orbit-glow"
            style={{
              position: 'absolute',
              inset: '-12%',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(245, 158, 11, 0.4) 0%, rgba(217, 119, 6, 0.15) 50%, transparent 75%)',
              filter: 'blur(8px)',
              pointerEvents: 'none',
              zIndex: 0
            }}
          />
          <div
            className="app-icon-mandala-ring"
            style={{
              position: 'absolute',
              inset: '-10%',
              borderRadius: '50%',
              border: '2px dashed rgba(245, 158, 11, 0.85)',
              boxShadow: '0 0 12px rgba(245, 158, 11, 0.45)',
              animation: 'rotateMandala 10s linear infinite',
              pointerEvents: 'none',
              zIndex: 1
            }}
          />
        </>
      )}

      {/* Gambar Ikon Utama */}
      <img
        src={imgSrc}
        alt={alt}
        onError={() => setImgSrc('./app-icon.svg')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          borderRadius: typeof size === 'number' && size < 60 ? '22%' : '24%',
          boxShadow: '0 4px 14px rgba(0, 0, 0, 0.35)',
          position: 'relative',
          zIndex: 2,
          display: 'block'
        }}
        loading="eager"
      />
    </div>
  );
}

import React from 'react';

/**
 * MascotAvatar: Representasi visual maskot khas Bali dalam format SVG dinamis murni.
 * Mendukung ekspresi super-aktif: 'idle' | 'happy' | 'cheer' | 'talking' | 'encourage' | 'thinking' | 'curious' | 'surprised' | 'proud' | 'teasing'
 */
export default function MascotAvatar({
  mascotId = 'bagus',
  expression = 'idle',
  size = 'md',
  isSpeaking = false,
  animated = true,
  reactionBadge = null,
  onClick = null
}) {
  const isSekar = mascotId === 'sekar';
  const effectiveExpression = isSpeaking ? 'talking' : expression;

  const sizeMap = {
    sm: 56,
    md: 86,
    lg: 136,
    hero: 180
  };
  const dimension = sizeMap[size] || 86;

  return (
    <div 
      className={`mascot-avatar-container size-${size} expr-${effectiveExpression} ${animated ? 'animated' : ''}`}
      onClick={onClick}
      style={{ width: dimension, height: dimension, cursor: onClick ? 'pointer' : 'default', position: 'relative' }}
      title={isSekar ? 'Sekar Laksmi (Kanti Daha Bali)' : 'Bagus Sastra (Kanti Truna Bali)'}
      role="img"
      aria-label={`${isSekar ? 'Sekar Laksmi' : 'Bagus Sastra'} antuk semita ${effectiveExpression}`}
    >
      {/* Floating Reaction Emoji Badge ("Ikut Campur" Indicator) */}
      {reactionBadge && (
        <span className="mascot-reaction-badge" aria-hidden="true">
          {reactionBadge}
        </span>
      )}

      <svg
        viewBox="0 0 200 200"
        width="100%"
        height="100%"
        className="mascot-svg"
      >
        <defs>
          <radialGradient id={`skinGrad-${mascotId}`} cx="50%" cy="40%" r="55%">
            <stop offset="0%" stopColor="#FFE0BD" />
            <stop offset="85%" stopColor="#F5C49A" />
            <stop offset="100%" stopColor="#E2A676" />
          </radialGradient>

          <linearGradient id="goldBalineseGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF2A3" />
            <stop offset="50%" stopColor="#E6A817" />
            <stop offset="100%" stopColor="#9C6B00" />
          </linearGradient>

          <linearGradient id="udengGrad" x1="0%" y1="0%" x2="100%" y2="70%">
            <stop offset="0%" stopColor="#A82828" />
            <stop offset="60%" stopColor="#7B1113" />
            <stop offset="100%" stopColor="#4A0507" />
          </linearGradient>

          <linearGradient id="kebayaGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFDE59" />
            <stop offset="70%" stopColor="#F5A623" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>

          <linearGradient id="hairGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#2A221C" />
            <stop offset="100%" stopColor="#14100D" />
          </linearGradient>

          <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Aura / Kilau Ekspresi Ceria / Cheer / Proud */}
        {(effectiveExpression === 'cheer' || effectiveExpression === 'proud') && (
          <g className="mascot-sparkles" filter="url(#glowEffect)">
            <circle cx="30" cy="40" r="4" fill="#FFD700" className="sparkle-1" />
            <circle cx="170" cy="35" r="5" fill="#FFD700" className="sparkle-2" />
            <circle cx="20" cy="110" r="3" fill="#FFF275" className="sparkle-3" />
            <circle cx="180" cy="115" r="4" fill="#FFF275" className="sparkle-4" />
            <polygon points="175,20 178,28 186,31 178,34 175,42 172,34 164,31 172,28" fill="#FFF" />
            <polygon points="25,25 28,33 36,36 28,39 25,47 22,39 14,36 22,33" fill="#FFF" />
          </g>
        )}

        {/* BADAN & BUSANA ADAT BALI */}
        <g className="mascot-body">
          {!isSekar ? (
            <g id="bagus-attire">
              <rect x="88" y="128" width="24" height="20" rx="6" fill={`url(#skinGrad-${mascotId})`} />
              <path d="M 60 144 Q 100 138 140 144 L 152 195 L 48 195 Z" fill="#F8F9FA" stroke="#D1D5DB" strokeWidth="2" />
              <path d="M 85 142 L 100 162 L 115 142" fill="none" stroke="#9CA3AF" strokeWidth="2" />
              <path d="M 52 165 C 80 160, 120 160, 148 165 L 150 180 C 120 175, 80 175, 50 180 Z" fill="url(#udengGrad)" />
              <path d="M 52 168 C 80 164, 120 164, 148 168" stroke="url(#goldBalineseGrad)" strokeWidth="2" fill="none" />
              <circle cx="100" cy="172" r="3" fill="url(#goldBalineseGrad)" />
              <circle cx="100" cy="188" r="3" fill="url(#goldBalineseGrad)" />
            </g>
          ) : (
            <g id="sekar-attire">
              <rect x="89" y="128" width="22" height="20" rx="6" fill={`url(#skinGrad-${mascotId})`} />
              <path d="M 62 144 Q 100 139 138 144 L 150 195 L 50 195 Z" fill="url(#kebayaGrad)" />
              <path d="M 78 143 Q 100 164 122 143" fill="none" stroke="#C97A08" strokeWidth="2" />
              <path d="M 54 163 C 85 158, 115 158, 146 163 L 148 178 C 115 173, 85 173, 52 178 Z" fill="#991B1B" />
              <circle cx="100" cy="170" r="5.5" fill="url(#goldBalineseGrad)" stroke="#78350F" strokeWidth="1" />
              <circle cx="100" cy="170" r="2" fill="#DC2626" />
            </g>
          )}

          {/* Gestur Tangan Aktif Sesuai Ekspresi */}
          {effectiveExpression === 'cheer' && (
            <g className="mascot-hands-cheer">
              <path d="M 55 152 Q 35 125 40 105 Q 48 102 52 112 Q 58 135 68 155 Z" fill={`url(#skinGrad-${mascotId})`} />
              <circle cx="43" cy="104" r="8" fill={`url(#skinGrad-${mascotId})`} />
              <path d="M 145 152 Q 165 125 160 105 Q 152 102 148 112 Q 142 135 132 155 Z" fill={`url(#skinGrad-${mascotId})`} />
              <circle cx="157" cy="104" r="8" fill={`url(#skinGrad-${mascotId})`} />
            </g>
          )}

          {/* Gestur Tangan Mengintip / Ikut Campur (Curious / Thinking) */}
          {(effectiveExpression === 'curious' || effectiveExpression === 'thinking') && (
            <g className="mascot-hands-curious">
              <path d="M 135 158 Q 148 138 122 126" fill="none" stroke={`url(#skinGrad-${mascotId})`} strokeWidth="11" strokeLinecap="round" />
              <circle cx="118" cy="125" r="7.5" fill={`url(#skinGrad-${mascotId})`} stroke="#D97706" strokeWidth="0.8" />
            </g>
          )}

          {/* Gestur Tangan Kaget (Surprised) */}
          {effectiveExpression === 'surprised' && (
            <g className="mascot-hands-surprised">
              <circle cx="66" cy="116" r="7.5" fill={`url(#skinGrad-${mascotId})`} />
              <circle cx="134" cy="116" r="7.5" fill={`url(#skinGrad-${mascotId})`} />
            </g>
          )}

          {/* Gestur Tangan Panganjali / Om Swastyastu saat Proud / Happy */}
          {(effectiveExpression === 'proud' || effectiveExpression === 'happy') && (
            <g className="mascot-hands-anjali">
              <path d="M 94 148 L 100 132 L 106 148 Z" fill={`url(#skinGrad-${mascotId})`} stroke="#D97706" strokeWidth="1" />
            </g>
          )}
        </g>

        {/* KEPALA & WAJAH */}
        <g className="mascot-head-group">
          <circle cx="58" cy="98" r="11" fill={`url(#skinGrad-${mascotId})`} />
          <circle cx="142" cy="98" r="11" fill={`url(#skinGrad-${mascotId})`} />
          
          {isSekar && (
            <g className="subeng-earrings">
              <circle cx="56" cy="104" r="4.5" fill="url(#goldBalineseGrad)" stroke="#92400E" strokeWidth="0.8" />
              <circle cx="144" cy="104" r="4.5" fill="url(#goldBalineseGrad)" stroke="#92400E" strokeWidth="0.8" />
            </g>
          )}

          <ellipse cx="100" cy="98" rx="42" ry="43" fill={`url(#skinGrad-${mascotId})`} />

          <ellipse cx="76" cy="107" rx="7" ry="4.5" fill="#FF8EA3" opacity={effectiveExpression === 'happy' || effectiveExpression === 'cheer' || effectiveExpression === 'teasing' ? '0.8' : '0.45'} />
          <ellipse cx="124" cy="107" rx="7" ry="4.5" fill="#FF8EA3" opacity={effectiveExpression === 'happy' || effectiveExpression === 'cheer' || effectiveExpression === 'teasing' ? '0.8' : '0.45'} />

          {/* MATA */}
          <g className="mascot-eyes">
            {(effectiveExpression === 'happy' || effectiveExpression === 'cheer') && (
              <g className="eyes-happy">
                <path d="M 75 96 C 79 88, 89 88, 93 96" fill="none" stroke="#2B1810" strokeWidth="4" strokeLinecap="round" />
                <path d="M 107 96 C 111 88, 121 88, 125 96" fill="none" stroke="#2B1810" strokeWidth="4" strokeLinecap="round" />
              </g>
            )}

            {(effectiveExpression === 'proud' || effectiveExpression === 'teasing') && (
              <g className="eyes-wink">
                {/* Mata Kiri Terbuka Berbinar */}
                <ellipse cx="84" cy="95" rx="6.5" ry="8" fill="#1F1610" />
                <circle cx="82" cy="92" r="2.8" fill="#FFFFFF" />
                {/* Mata Kanan Mengedip Ramah (Wink) */}
                <path d="M 108 95 C 112 89, 120 89, 124 95" fill="none" stroke="#2B1810" strokeWidth="3.8" strokeLinecap="round" />
              </g>
            )}

            {(effectiveExpression === 'idle' || effectiveExpression === 'talking') && (
              <g className="eyes-open">
                <ellipse cx="84" cy="95" rx="6.5" ry="8" fill="#1F1610" />
                <circle cx="82" cy="92" r="2.8" fill="#FFFFFF" />
                <circle cx="86" cy="97" r="1.3" fill="#FFFFFF" />
                
                <ellipse cx="116" cy="95" rx="6.5" ry="8" fill="#1F1610" />
                <circle cx="114" cy="92" r="2.8" fill="#FFFFFF" />
                <circle cx="118" cy="97" r="1.3" fill="#FFFFFF" />

                {isSekar && (
                  <g stroke="#1F1610" strokeWidth="1.6" strokeLinecap="round">
                    <line x1="88" y1="88" x2="92" y2="84" />
                    <line x1="120" y1="88" x2="124" y2="84" />
                  </g>
                )}
              </g>
            )}

            {(effectiveExpression === 'thinking' || effectiveExpression === 'curious') && (
              <g className="eyes-thinking">
                <ellipse cx="84" cy="93" rx="7" ry="8" fill="#1F1610" />
                <circle cx="87" cy="90" r="3" fill="#FFFFFF" />
                <ellipse cx="116" cy="93" rx="7" ry="8" fill="#1F1610" />
                <circle cx="119" cy="90" r="3" fill="#FFFFFF" />
              </g>
            )}

            {effectiveExpression === 'surprised' && (
              <g className="eyes-surprised">
                <circle cx="84" cy="94" r="8" fill="#1F1610" />
                <circle cx="82" cy="91" r="3.2" fill="#FFFFFF" />
                <circle cx="116" cy="94" r="8" fill="#1F1610" />
                <circle cx="114" cy="91" r="3.2" fill="#FFFFFF" />
              </g>
            )}

            {effectiveExpression === 'encourage' && (
              <g className="eyes-encourage">
                <ellipse cx="84" cy="96" rx="6" ry="7" fill="#1F1610" />
                <circle cx="83" cy="93" r="2.5" fill="#FFFFFF" />
                <ellipse cx="116" cy="96" rx="6" ry="7" fill="#1F1610" />
                <circle cx="115" cy="93" r="2.5" fill="#FFFFFF" />
                <path d="M 132 86 Q 135 80 137 83 Q 139 88 135 90 Z" fill="#60A5FA" opacity="0.8" />
              </g>
            )}
          </g>

          {/* Alis Mata */}
          <g className="mascot-eyebrows" stroke="#3D271D" strokeWidth="2.5" strokeLinecap="round" fill="none">
            {effectiveExpression === 'thinking' || effectiveExpression === 'curious' ? (
              <>
                <path d="M 76 84 Q 85 81 92 84" />
                <path d="M 108 79 Q 117 73 125 80" />
              </>
            ) : effectiveExpression === 'surprised' ? (
              <>
                <path d="M 75 79 Q 84 74 92 79" />
                <path d="M 108 79 Q 116 74 125 79" />
              </>
            ) : effectiveExpression === 'encourage' ? (
              <>
                <path d="M 76 83 Q 84 86 92 84" />
                <path d="M 108 84 Q 116 86 124 83" />
              </>
            ) : (
              <>
                <path d="M 76 84 Q 84 82 92 85" />
                <path d="M 108 85 Q 116 82 124 84" />
              </>
            )}
          </g>

          <path d="M 98 102 Q 100 104 102 102" fill="none" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />

          {/* MULUT */}
          <g className="mascot-mouth">
            {effectiveExpression === 'talking' && (
              <g className="mouth-talking">
                <ellipse cx="100" cy="116" rx="7.5" ry="6" fill="#B91C1C" />
                <path d="M 94 114 Q 100 117 106 114" fill="#FFFFFF" />
              </g>
            )}

            {effectiveExpression === 'cheer' && (
              <path d="M 92 113 Q 100 126 108 113 Z" fill="#DC2626" stroke="#991B1B" strokeWidth="1.5" />
            )}

            {(effectiveExpression === 'happy' || effectiveExpression === 'proud' || effectiveExpression === 'teasing') && (
              <path d="M 92 114 Q 100 124 108 114" fill="none" stroke="#991B1B" strokeWidth="3" strokeLinecap="round" />
            )}

            {(effectiveExpression === 'idle' || effectiveExpression === 'curious') && (
              <path d="M 94 114 Q 100 120 106 114" fill="none" stroke="#831843" strokeWidth="2.5" strokeLinecap="round" />
            )}

            {effectiveExpression === 'encourage' && (
              <path d="M 95 116 Q 100 120 105 116" fill="none" stroke="#831843" strokeWidth="2.5" strokeLinecap="round" />
            )}

            {effectiveExpression === 'thinking' && (
              <circle cx="102" cy="116" r="3.2" fill="#991B1B" />
            )}

            {effectiveExpression === 'surprised' && (
              <ellipse cx="100" cy="116" rx="5.5" ry="6.5" fill="#991B1B" />
            )}
          </g>

          {/* MAHKOTA / AKSESORIS KHAS TRADISIONAL BALI */}
          {!isSekar ? (
            <g id="bagus-udeng">
              <path d="M 64 80 C 60 55, 140 55, 136 80 C 120 70, 80 70, 64 80 Z" fill="url(#hairGrad)" />
              <path 
                d="M 52 75 C 75 62, 125 62, 148 75 C 150 86, 142 88, 135 86 C 115 80, 85 80, 65 86 C 58 88, 50 86, 52 75 Z" 
                fill="url(#udengGrad)" 
                stroke="#4C0519" 
                strokeWidth="1.5" 
              />
              <path d="M 54 78 C 76 68, 124 68, 146 78" fill="none" stroke="url(#goldBalineseGrad)" strokeWidth="2.5" />
              <path 
                d="M 93 68 C 91 42, 97 34, 102 36 C 107 38, 107 48, 105 68 Z" 
                fill="url(#udengGrad)" 
                stroke="url(#goldBalineseGrad)" 
                strokeWidth="1.8" 
              />
              <path d="M 98 40 L 104 64" stroke="url(#goldBalineseGrad)" strokeWidth="1.5" />
              <g transform="translate(136, 82) scale(0.75)">
                <ellipse cx="0" cy="-7" rx="4.5" ry="7" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="0.5" />
                <ellipse cx="6" cy="-2" rx="4.5" ry="7" transform="rotate(72, 6, -2)" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="0.5" />
                <ellipse cx="4" cy="6" rx="4.5" ry="7" transform="rotate(144, 4, 6)" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="0.5" />
                <ellipse cx="-4" cy="6" rx="4.5" ry="7" transform="rotate(216, -4, 6)" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="0.5" />
                <ellipse cx="-6" cy="-2" rx="4.5" ry="7" transform="rotate(288, -6, -2)" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="0.5" />
                <circle cx="0" cy="1" r="4.2" fill="#FACC15" />
                <circle cx="0" cy="1" r="2" fill="#EAB308" />
              </g>
            </g>
          ) : (
            <g id="sekar-hair-flowers">
              <path d="M 54 82 C 48 40, 152 40, 146 82 C 140 70, 120 62, 100 62 C 80 62, 60 70, 54 82 Z" fill="url(#hairGrad)" />
              <ellipse cx="100" cy="48" rx="26" ry="16" fill="url(#hairGrad)" />
              <path d="M 75 58 C 88 52, 112 52, 125 58" fill="none" stroke="url(#goldBalineseGrad)" strokeWidth="3" />
              <circle cx="100" cy="46" r="3.5" fill="url(#goldBalineseGrad)" />
              <circle cx="86" cy="49" r="2.5" fill="url(#goldBalineseGrad)" />
              <circle cx="114" cy="49" r="2.5" fill="url(#goldBalineseGrad)" />
              <g transform="translate(68, 62) scale(0.8)">
                <ellipse cx="0" cy="-7" rx="5" ry="7.5" fill="#FEF08A" stroke="#EAB308" strokeWidth="0.5" />
                <ellipse cx="6" cy="-2" rx="5" ry="7.5" transform="rotate(72, 6, -2)" fill="#FEF08A" stroke="#EAB308" strokeWidth="0.5" />
                <ellipse cx="4" cy="6" rx="5" ry="7.5" transform="rotate(144, 4, 6)" fill="#FEF08A" stroke="#EAB308" strokeWidth="0.5" />
                <ellipse cx="-4" cy="6" rx="5" ry="7.5" transform="rotate(216, -4, 6)" fill="#FEF08A" stroke="#EAB308" strokeWidth="0.5" />
                <ellipse cx="-6" cy="-2" rx="5" ry="7.5" transform="rotate(288, -6, -2)" fill="#FEF08A" stroke="#EAB308" strokeWidth="0.5" />
                <circle cx="0" cy="0" r="4" fill="#F59E0B" />
              </g>
              <g transform="translate(138, 78) scale(0.75)">
                <ellipse cx="0" cy="-7" rx="4.5" ry="7" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="0.5" />
                <ellipse cx="6" cy="-2" rx="4.5" ry="7" transform="rotate(72, 6, -2)" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="0.5" />
                <ellipse cx="4" cy="6" rx="4.5" ry="7" transform="rotate(144, 4, 6)" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="0.5" />
                <ellipse cx="-4" cy="6" rx="4.5" ry="7" transform="rotate(216, -4, 6)" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="0.5" />
                <ellipse cx="-6" cy="-2" rx="4.5" ry="7" transform="rotate(288, -6, -2)" fill="#FFFFFF" stroke="#E5E7EB" strokeWidth="0.5" />
                <circle cx="0" cy="0" r="4.2" fill="#FACC15" />
              </g>
            </g>
          )}
        </g>
      </svg>
    </div>
  );
}

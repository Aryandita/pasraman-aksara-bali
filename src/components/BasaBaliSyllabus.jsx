import React, { useState, useMemo } from 'react';
import learningSyllabus from '../data/learning_syllabus.json';
import { sound } from '../utils/audio';
import { triggerHaptic } from '../utils/nativeMobile';

function normalizeSearch(text) {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}

/**
 * Displays the 4-unit Balinese language syllabus (greetings, family/body, vocabulary/numerals, Sor Singgih).
 */
export default function BasaBaliSyllabus({ userData, onMascotInterject }) {
  const units = learningSyllabus.units || [];
  const [selectedUnitId, setSelectedUnitId] = useState(units[0]?.id || 'unit_1');
  const [searchQuery, setSearchQuery] = useState('');
  const [unit3Tab, setUnit3Tab] = useState('verbs');

  const mascotId = userData?.selectedMascot || 'bagus';
  const isSekar = mascotId === 'sekar';

  const activeUnit = useMemo(
    () => units.find((u) => u.id === selectedUnitId) || units[0],
    [units, selectedUnitId]
  );

  const handleSelectUnit = (unit) => {
    sound.playTap();
    triggerHaptic('button');
    setSelectedUnitId(unit.id);
    setSearchQuery('');
    if (onMascotInterject) {
      onMascotInterject({
        expr: 'curious',
        badge: unit.icon || '🗣️',
        text: isSekar
          ? `Yuk pelajahin Unit ${unit.unitNumber}: ${unit.title}! Ingetang cingak aksara lan suarannyane nggih!`
          : `Unit ${unit.unitNumber}: ${unit.title}. Uratiang undag-undagan basa miwah tata krama krunane.`
      });
    }
  };

  const handleSpeak = (text, label, audioId = null) => {
    sound.playTap();
    triggerHaptic('button');
    sound.speakAksara(text, audioId);
    if (onMascotInterject && label) {
      onMascotInterject({
        expr: 'happy',
        badge: '🔊',
        text: isSekar
          ? `Jangih pisan! Punika ucapan "${label}". Indayang ucapang malih apang lancar!`
          : `Suaran "${label}" sampun kapireng. Ucapang antuk intonasi sane patut.`
      });
    }
  };

  const normalizedQuery = normalizeSearch(searchQuery.trim());

  const filteredItems = useMemo(() => {
    if (!activeUnit?.items) return [];
    if (!normalizedQuery) return activeUnit.items;
    return activeUnit.items.filter(
      (item) =>
        normalizeSearch(item.term).includes(normalizedQuery) ||
        normalizeSearch(item.arti).includes(normalizedQuery) ||
        (item.level && normalizeSearch(item.level).includes(normalizedQuery)) ||
        (item.tegesBali && normalizeSearch(item.tegesBali).includes(normalizedQuery))
    );
  }, [activeUnit, normalizedQuery]);

  const filteredVerbs = useMemo(() => {
    if (!activeUnit?.verbs) return [];
    if (!normalizedQuery) return activeUnit.verbs;
    return activeUnit.verbs.filter(
      (v) =>
        normalizeSearch(v.concept).includes(normalizedQuery) ||
        Object.values(v.levels || {}).some((lvl) =>
          normalizeSearch(lvl.term).includes(normalizedQuery)
        )
    );
  }, [activeUnit, normalizedQuery]);

  const filteredPlaces = useMemo(() => {
    if (!activeUnit?.places) return [];
    if (!normalizedQuery) return activeUnit.places;
    return activeUnit.places.filter(
      (p) =>
        normalizeSearch(p.term).includes(normalizedQuery) ||
        normalizeSearch(p.arti).includes(normalizedQuery)
    );
  }, [activeUnit, normalizedQuery]);

  const filteredNumerals = useMemo(() => {
    if (!activeUnit?.numerals) return [];
    if (!normalizedQuery) return activeUnit.numerals;
    return activeUnit.numerals.filter(
      (n) =>
        normalizeSearch(n.term).includes(normalizedQuery) ||
        String(n.val).includes(normalizedQuery)
    );
  }, [activeUnit, normalizedQuery]);

  const filteredLevels = useMemo(() => {
    if (!activeUnit?.levels) return [];
    if (!normalizedQuery) return activeUnit.levels;
    return activeUnit.levels.filter(
      (lvl) =>
        normalizeSearch(lvl.code).includes(normalizedQuery) ||
        normalizeSearch(lvl.name).includes(normalizedQuery) ||
        normalizeSearch(lvl.definisi).includes(normalizedQuery) ||
        (lvl.contohKruna || []).some((k) => normalizeSearch(k).includes(normalizedQuery))
    );
  }, [activeUnit, normalizedQuery]);

  if (!activeUnit) {
    return (
      <div className="empty-state" data-testid="syllabus-empty">
        <span className="empty-icon">📜</span>
        <p className="empty-title">Silabus durung tersedia</p>
        <p className="empty-desc">Data papelajahan Basa Bali nenten kapanggih.</p>
      </div>
    );
  }

  return (
    <div className="basa-syllabus-container" id="basa-bali-syllabus" data-testid="basa-bali-syllabus">
      {/* Header Silabus */}
      <div className="page-header">
        <h2 className="page-title">{learningSyllabus.name}</h2>
        <p className="page-desc">{learningSyllabus.deskripsi}</p>
      </div>

      {/* Navigasi 4 Unit Silabus */}
      <div className="unit-tabs" role="tablist" aria-label="Pilih Unit Papelajahan Basa Bali">
        {units.map((unit) => {
          const isActive = unit.id === activeUnit.id;
          return (
            <button
              key={unit.id}
              type="button"
              role="tab"
              id={`syllabus-unit-btn-${unit.id}`}
              data-testid={`syllabus-unit-${unit.id}`}
              aria-selected={isActive}
              className={`unit-pill ${isActive ? 'active' : ''}`}
              onClick={() => handleSelectUnit(unit)}
            >
              <span className="unit-pill-icon">{unit.icon}</span>
              <span className="unit-pill-text">
                Unit {unit.unitNumber}: {unit.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Ringkasan Unit Aktif */}
      <section className="syllabus-unit-banner" data-testid="syllabus-unit-banner">
        <div className="syllabus-unit-banner-head">
          <div className="syllabus-unit-title-group">
            <span className="syllabus-unit-badge">Unit {activeUnit.unitNumber}</span>
            <h3 className="syllabus-unit-heading">{activeUnit.title}</h3>
          </div>
          <span className="syllabus-unit-xp">Panduan: +{activeUnit.xpReward} XP</span>
        </div>
        <p className="syllabus-unit-subtitle">{activeUnit.subtitle}</p>
        <p className="syllabus-unit-desc">{activeUnit.description}</p>
        {activeUnit.note && <p className="syllabus-unit-desc">{activeUnit.note}</p>}
      </section>

      {/* Bar Pencarian Silabus */}
      <div className="search-bar-wrap">
        <span className="search-icon">🔍</span>
        <input
          type="text"
          id="input-search-syllabus"
          data-testid="input-search-syllabus"
          className="search-input"
          placeholder="Rereh kruna, teges, utawi tingkatan basa (upami: Suksma, ASI, Selaé)..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button
            type="button"
            className="search-clear"
            onClick={() => setSearchQuery('')}
            aria-label="Usap rerehan silabus"
          >
            ✕
          </button>
        )}
      </div>

      {/* Konten Unit 1 & Unit 2: Daftar Ungkapan, Kulawarga, Angga Sarira */}
      {Array.isArray(activeUnit.items) && (
        filteredItems.length === 0 ? (
          <div className="empty-state" data-testid="syllabus-no-results">
            <span className="empty-icon">🍂</span>
            <p className="empty-title">Nenten wenten kruna sane cocok</p>
            <p className="empty-desc">Indayang rereh kruna tiosan utawi gingsirang unit papelajahan.</p>
          </div>
        ) : (
          <div className="syllabus-items-grid" data-testid="syllabus-items-grid">
            {filteredItems.map((item) => (
              <article key={item.id} className="syllabus-card" data-testid={`syllabus-card-${item.id}`}>
                <div className="syllabus-card-top">
                  <span className="syllabus-level-badge">{item.level}</span>
                  <button
                    type="button"
                    className="card-audio-btn"
                    aria-label={`Pirengang ${item.term}`}
                    onClick={() => handleSpeak(item.term, item.term, item.id)}
                  >
                    🔊
                  </button>
                </div>

                <div className="syllabus-term-block">
                  <h4 className="syllabus-term">{item.term}</h4>
                  {item.ipa && <span className="syllabus-ipa">{item.ipa}</span>}
                </div>

                <div className="syllabus-script-box">
                  <span className="syllabus-aksara aksara-glyph">{item.aksara}</span>
                  {item.aksaraAlus && item.aksaraAlus !== item.aksara && (
                    <div className="syllabus-alus-row">
                      <span className="syllabus-alus-label">Alus:</span>
                      <span className="syllabus-alus-glyph aksara-glyph">{item.aksaraAlus}</span>
                    </div>
                  )}
                </div>

                <p className="syllabus-meaning-id">
                  <strong>Arti:</strong> {item.arti}
                </p>
                {item.tegesBali && (
                  <p className="syllabus-teges-bali">{item.tegesBali}</p>
                )}
                {item.usageRule && (
                  <p className="syllabus-usage-rule">
                    <strong>Tata Krama:</strong> {item.usageRule}
                  </p>
                )}

                {item.contoh && (
                  <div className="syllabus-example-box">
                    <div className="syllabus-example-head">
                      <span className="syllabus-example-label">Conto Lengkara</span>
                      <button
                        type="button"
                        className="syllabus-mini-audio"
                        onClick={() => handleSpeak(item.contoh.lengkara, item.contoh.lengkara, `${item.id}_contoh`)}
                        aria-label={`Pirengang conto ${item.term}`}
                      >
                        🔊 Pirengang
                      </button>
                    </div>
                    <p className="syllabus-example-latin">{item.contoh.lengkara}</p>
                    <p className="syllabus-example-aksara aksara-glyph">{item.contoh.aksara}</p>
                    <p className="syllabus-example-arti">{item.contoh.arti}</p>
                  </div>
                )}
              </article>
            ))}
          </div>
        )
      )}

      {/* Konten Unit 3: Kata Kerja Sor Singgih, Tempat, dan Wilangan 1-1000 */}
      {activeUnit.id === 'unit_3' && (
        <div className="syllabus-unit3-wrap" data-testid="syllabus-unit3">
          <div className="unit3-subtabs" role="tablist">
            {[
              { key: 'verbs', label: 'Kruna Kria (Sor Singgih)' },
              { key: 'places', label: 'Genah Ring Palemahan' },
              { key: 'numerals', label: 'Wilangan 1 ngantos 1000' }
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                role="tab"
                data-testid={`unit3-tab-${tab.key}`}
                aria-selected={unit3Tab === tab.key}
                className={`cat-pill ${unit3Tab === tab.key ? 'active' : ''}`}
                onClick={() => {
                  sound.playTap();
                  triggerHaptic('button');
                  setUnit3Tab(tab.key);
                }}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {unit3Tab === 'verbs' && (
            filteredVerbs.length === 0 ? (
              <div className="empty-state" data-testid="syllabus-no-results">
                <span className="empty-icon">🍂</span>
                <p className="empty-title">Nenten wenten kruna kria sane cocok</p>
              </div>
            ) : (
              <div className="verbs-comparison-list" data-testid="unit3-verbs-list">
                {filteredVerbs.map((verb) => (
                  <article key={verb.concept} className="syllabus-verb-group">
                    <h4 className="verb-concept-title">Kruna Kria: {verb.concept}</h4>
                    <div className="verb-levels-grid">
                      {Object.entries(verb.levels || {}).map(([lvlKey, lvlInfo]) => (
                        <div key={lvlKey} className="verb-level-card">
                          <div className="verb-level-head">
                            <span className="syllabus-level-badge">{lvlKey.replace('_', ' ')}</span>
                            <button
                              type="button"
                              className="card-audio-btn"
                              aria-label={`Pirengang ${lvlInfo.term}`}
                              onClick={() =>
                                handleSpeak(
                                  lvlInfo.term,
                                  lvlInfo.term,
                                  `unit3_verb_${String(verb.concept || '').toLowerCase().replace(/[^a-z0-9]+/g, '_')}_${lvlKey}`
                                )
                              }
                            >
                              🔊
                            </button>
                          </div>
                          <div className="verb-level-term">{lvlInfo.term}</div>
                          <div className="verb-level-aksara aksara-glyph">{lvlInfo.aksara}</div>
                          <p className="verb-level-usage">{lvlInfo.usage}</p>
                        </div>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
            )
          )}

          {unit3Tab === 'places' && (
            filteredPlaces.length === 0 ? (
              <div className="empty-state" data-testid="syllabus-no-results">
                <span className="empty-icon">🍂</span>
                <p className="empty-title">Nenten wenten genah sane cocok</p>
              </div>
            ) : (
              <div className="syllabus-items-grid" data-testid="unit3-places-list">
                {filteredPlaces.map((place) => (
                  <article key={place.id} className="syllabus-card">
                    <div className="syllabus-card-top">
                      <span className="syllabus-level-badge">Genah</span>
                      <button
                        type="button"
                        className="card-audio-btn"
                        aria-label={`Pirengang ${place.term}`}
                        onClick={() => handleSpeak(place.term, place.term, place.id)}
                      >
                        🔊
                      </button>
                    </div>
                    <h4 className="syllabus-term">{place.term}</h4>
                    <div className="syllabus-script-box">
                      <span className="syllabus-aksara aksara-glyph">{place.aksara}</span>
                      {place.aksaraAlus && (
                        <div className="syllabus-alus-row">
                          <span className="syllabus-alus-label">Alus:</span>
                          <span className="syllabus-alus-glyph aksara-glyph">{place.aksaraAlus}</span>
                        </div>
                      )}
                    </div>
                    <p className="syllabus-meaning-id">
                      <strong>Arti:</strong> {place.arti}
                    </p>
                    <div className="syllabus-example-box">
                      <p className="syllabus-example-latin">{place.contoh}</p>
                    </div>
                  </article>
                ))}
              </div>
            )
          )}

          {unit3Tab === 'numerals' && (
            filteredNumerals.length === 0 ? (
              <div className="empty-state" data-testid="syllabus-no-results">
                <span className="empty-icon">🍂</span>
                <p className="empty-title">Nenten wenten wilangan sane cocok</p>
              </div>
            ) : (
              <div className="numerals-syllabus-grid" data-testid="unit3-numerals-list">
                {filteredNumerals.map((num) => (
                  <div
                    key={num.val}
                    className="numeral-syllabus-card"
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSpeak(num.term, `${num.val} (${num.term})`)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSpeak(num.term, `${num.val} (${num.term})`);
                      }
                    }}
                  >
                    <span className="numeral-arabic">{num.val}</span>
                    <span className="numeral-bali-carik aksara-glyph">{num.carik}</span>
                    <span className="numeral-bali-term">{num.term}</span>
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      )}

      {/* Konten Unit 4: Sor Singgih Basa Bali & Pola Lengkara */}
      {activeUnit.id === 'unit_4' && (
        <div className="syllabus-unit4-wrap" data-testid="syllabus-unit4">
          <p className="syllabus-unit-desc">Audio sintetis mengikuti suara yang tersedia di perangkat.</p>
          {filteredLevels.length === 0 ? (
            <div className="empty-state" data-testid="syllabus-no-results">
              <span className="empty-icon">🍂</span>
              <p className="empty-title">Nenten wenten tingkatan basa sane cocok</p>
            </div>
          ) : (
            <div className="sor-singgih-grid" data-testid="unit4-levels-list">
              {filteredLevels.map((lvl) => (
                <article key={lvl.code} className="syllabus-card sor-singgih-card">
                  <div className="syllabus-card-top">
                    <span className="syllabus-level-badge">{lvl.code}</span>
                    {lvl.contohLengkara && (
                      <button
                        type="button"
                        className="card-audio-btn"
                        aria-label={`Pirengang conto ${lvl.name}`}
                        onClick={() => handleSpeak(lvl.contohLengkara.latin, lvl.name, `unit4_${lvl.code.toLowerCase()}`)}
                      >
                        🔊
                      </button>
                    )}
                  </div>
                  <h4 className="syllabus-term">{lvl.name}</h4>
                  <p className="syllabus-teges-bali">{lvl.definisi}</p>
                  <p className="syllabus-usage-rule">
                    <strong>Uger-uger Utama:</strong> {lvl.aturanUtama}
                  </p>
                  <div className="kruna-chip-list">
                    {(lvl.contohKruna || []).map((kruna) => (
                      <span key={kruna} className="kruna-chip">
                        {kruna}
                      </span>
                    ))}
                  </div>
                  {lvl.contohLengkara && (
                    <div className="syllabus-example-box">
                      <span className="syllabus-example-label">Conto Lengkara</span>
                      <p className="syllabus-example-latin">{lvl.contohLengkara.latin}</p>
                      <p className="syllabus-example-aksara aksara-glyph">{lvl.contohLengkara.aksara}</p>
                      <p className="syllabus-example-arti">{lvl.contohLengkara.arti}</p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}

          {activeUnit.syntaxPatterns && (
            <section className="syntax-pattern-section" data-testid="unit4-syntax-section">
              <div className="section-header">
                <h3 className="section-title">📐 {activeUnit.syntaxPatterns.patternName}</h3>
                {activeUnit.syntaxPatterns.exampleSentence && (
                  <button
                    type="button"
                    className="syllabus-mini-audio"
                    onClick={() =>
                      handleSpeak(
                        activeUnit.syntaxPatterns.exampleSentence.latin,
                        activeUnit.syntaxPatterns.exampleSentence.latin,
                        'unit4_syntax'
                      )
                    }
                  >
                    🔊 Pirengang Lengkara
                  </button>
                )}
              </div>

              <div className="syntax-roles-grid">
                {(activeUnit.syntaxPatterns.elements || []).map((el) => (
                  <div key={el.role} className="syntax-role-card">
                    <strong className="syntax-role-name">{el.role}</strong>
                    <span className="syntax-role-meaning">{el.meaning}</span>
                  </div>
                ))}
              </div>

              {activeUnit.syntaxPatterns.exampleSentence && (
                <div className="syntax-breakdown-card">
                  <p className="syllabus-example-latin">
                    {activeUnit.syntaxPatterns.exampleSentence.latin}
                  </p>
                  <p className="syllabus-example-aksara aksara-glyph">
                    {activeUnit.syntaxPatterns.exampleSentence.aksara}
                  </p>
                  <div className="syntax-breakdown-chips">
                    {(activeUnit.syntaxPatterns.exampleSentence.breakdown || []).map((part, idx) => (
                      <div key={idx} className="syntax-chip-item">
                        <span className="syntax-chip-word">{part.part}</span>
                        <span className="syntax-chip-role">{part.role}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}

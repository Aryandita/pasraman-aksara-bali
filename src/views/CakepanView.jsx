import React, { useState, useEffect } from 'react';
import { sound } from '../utils/audio';
import MascotBuddy from '../components/MascotBuddy';
import BasaBaliSyllabus from '../components/BasaBaliSyllabus';
import NyalinAksaraStudio from '../components/NyalinAksaraStudio';
import { registerShortcutHandler } from '../utils/keyboardManager';
import { triggerHaptic } from '../utils/nativeMobile';

export default function CakepanView({ 
  dataset, 
  userData,
  mascotReaction,
  onMascotInterject,
  activeCategory, 
  onSelectAksaraDetail, 
  onPracticeDraw,
  onOpenBeginnerGuide,
  onOpenMascotSelector
}) {
  const resolveMode = (cat) => (cat === 'basa' || cat === 'nyalin' ? cat : 'aksara');

  const [cakepanMode, setCakepanMode] = useState(() => resolveMode(activeCategory));
  const [filterCategory, setFilterCategory] = useState(
    activeCategory && activeCategory !== 'basa' && activeCategory !== 'nyalin' ? activeCategory : 'all'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [focusedCardId, setFocusedCardId] = useState(null);

  const mascotId = userData?.selectedMascot || 'bagus';
  const isSekar = mascotId === 'sekar';

  useEffect(() => {
    if (activeCategory === 'basa' || activeCategory === 'nyalin') {
      setCakepanMode(activeCategory);
    } else {
      setCakepanMode('aksara');
      setFilterCategory(activeCategory || 'all');
    }
  }, [activeCategory]);

  // Gabungkan semua item aksara dari dataset (termasuk Angka Bali)
  const allItems = [
    ...(dataset.wreastra || []).map(item => ({ ...item, categoryKey: 'wreastra', categoryLabel: 'Wreastra' })),
    ...(dataset.gantungan || []).map(item => ({ ...item, categoryKey: 'gantungan', categoryLabel: 'Gantungan', unicode: item.kombinasi })),
    ...(dataset.gempelan || []).map(item => ({ ...item, categoryKey: 'gempelan', categoryLabel: 'Gempelan', unicode: item.kombinasi })),
    ...(dataset.pangangge || []).map(item => ({ ...item, categoryKey: 'pangangge', categoryLabel: 'Pangangge' })),
    ...(dataset.angkaBali || []).map(item => ({ ...item, categoryKey: 'angka', categoryLabel: 'Angka Bali' }))
  ];

  // Filter berdasarkan kategori & pencarian
  const filteredItems = allItems.filter(item => {
    const matchCategory = filterCategory === 'all' || item.categoryKey === filterCategory;
    const matchQuery = !searchQuery.trim() || 
      item.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.deskripsi && item.deskripsi.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.fungsi && item.fungsi.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.bunyi && item.bunyi.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchCategory && matchQuery;
  });

  useEffect(() => {
    const unregister = registerShortcutHandler({
      onAudioPlay: () => {
        const targetItem = allItems.find(i => i.id === focusedCardId) || filteredItems[0];
        if (targetItem) {
          sound.playTap();
          sound.speakAksara(targetItem);
        }
      }
    });

    return () => unregister();
  }, [focusedCardId, filteredItems, allItems]);

  // Maskot ikut campur saat pengguna mengetik pencarian
  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);

    if (!onMascotInterject) return;
    if (!val.trim()) {
      onMascotInterject('filter_all');
      return;
    }

    const matches = allItems.filter(item =>
      (filterCategory === 'all' || item.categoryKey === filterCategory) &&
      (item.nama.toLowerCase().includes(val.toLowerCase()) ||
        (item.deskripsi && item.deskripsi.toLowerCase().includes(val.toLowerCase())) ||
        (item.fungsi && item.fungsi.toLowerCase().includes(val.toLowerCase())) ||
        (item.bunyi && item.bunyi.toLowerCase().includes(val.toLowerCase())))
    );

    if (matches.length === 0) {
      onMascotInterject({
        expr: 'surprised',
        badge: '🤔',
        text: isSekar
          ? `Hmm, kruna "${val}" nenten kapanggih ring cakepan! Indayang ketik "Ha", "Guwung", "Siki", utawi "Ulu"!`
          : `Aksara "${val}" durung kapanggih ring lontar puniki. Tegarang pilih tab "Makejang" utawi ketik wastan aksara dasar.`
      });
    } else if (matches.length === 1) {
      const m = matches[0];
      onMascotInterject({
        expr: 'cheer',
        badge: m.unicode || '🎯',
        text: isSekar
          ? `Aha, kapanggih! Puniki '${m.nama}' (${m.unicode})! Tulsuk kartunyane mangda tatas uger-ugernyane!`
          : `Tepat pisan! Aksara '${m.nama}' (${m.unicode}) sampun medal. Durusang tulsuk anggen nyuryanin detailnyane.`
      });
    } else {
      onMascotInterject({
        expr: 'curious',
        badge: '🔍',
        text: isSekar
          ? `Sedek ngarereh "${val}" nggih? Wenten ${matches.length} aksara sane cocok ring sor puniki!`
          : `Kapanggih ${matches.length} aksara sane mapaiketan sareng "${val}". Pilih salah siki sane jagi kapelajahin.`
      });
    }
  };

  return (
    <div className="view-container learn-view cakepan-view" id="cakepan-view" data-testid="cakepan-view">
      {/* Kanti Pasraman Ikut Mengawasi & Mengomentari di Halaman Cakepan */}
      <MascotBuddy
        mascotId={mascotId}
        expression={mascotReaction?.expr || 'curious'}
        reactionBadge={mascotReaction?.badge || '📜'}
        speechText={
          mascotReaction?.text ||
          'Ungkab Cakepan Lontare! Tulsuk aksara utawi ketik ring kolom rerehan, tiang sayaga nlatarang!'
        }
        onOpenSelector={onOpenMascotSelector}
        size="sm"
      />

      {/* Banner Tuntunan Pamucuk Pasraman */}
      <div 
        className="beginner-promo-banner"
        onClick={() => {
          sound.playTap();
          if (onOpenBeginnerGuide) onOpenBeginnerGuide();
        }}
        id="btn-open-beginner-guide"
      >
        <div className="promo-icon-circle">🌱</div>
        <div className="promo-text-wrap">
          <span className="promo-badge">Pamucuk Pasraman</span>
          <h3 className="promo-title">Wau Ngawitin Malajah Aksara Bali?</h3>
          <p className="promo-desc">Tatasang indik kecap suara, angga aksara (ulun, awak, bitis), miwah uger-uger gantungan.</p>
        </div>
        <span className="promo-arrow">➔</span>
      </div>

      {/* Mode Utama Cakepan: Aksara & Angka / Silabus Basa Bali / Nyalin Aksara */}
      <div className="cakepan-mode-tabs" role="tablist" data-testid="cakepan-mode-switcher" aria-label="Pilih Ruang Cakepan">
        {[
          { key: 'aksara', icon: '📜', label: 'Aksara & Angka' },
          { key: 'basa', icon: '🗣️', label: 'Basa Bali (4 Unit)' },
          { key: 'nyalin', icon: '✍️', label: 'Nyalin Aksara' }
        ].map((modeTab) => {
          const isActive = cakepanMode === modeTab.key;
          return (
            <button
              key={modeTab.key}
              type="button"
              role="tab"
              id={`cakepan-mode-${modeTab.key}`}
              data-testid={`cakepan-mode-${modeTab.key}`}
              aria-selected={isActive}
              className={`cakepan-mode-pill ${isActive ? 'active' : ''}`}
              onClick={() => {
                sound.playTap();
                triggerHaptic('button');
                setCakepanMode(modeTab.key);
                if (onMascotInterject) {
                  onMascotInterject(
                    modeTab.key === 'aksara' ? 'filter_all' : `filter_${modeTab.key}`
                  );
                }
              }}
            >
              <span>{modeTab.icon}</span>
              <span>{modeTab.label}</span>
            </button>
          );
        })}
      </div>

      {cakepanMode === 'basa' ? (
        <BasaBaliSyllabus
          userData={userData}
          onMascotInterject={onMascotInterject}
        />
      ) : cakepanMode === 'nyalin' ? (
        <NyalinAksaraStudio
          dataset={dataset}
          userData={userData}
          onPracticeDraw={onPracticeDraw}
          onMascotInterject={onMascotInterject}
        />
      ) : (
        <>
          {/* Header Halaman Cakepan */}
          <div className="page-header">
            <h2 className="page-title">Cakepan Aksara & Angka Bali</h2>
            <p className="page-desc">Pelajahin 18 aksara dasar Wreastra, Gantungan, Gempelan, Pangangge, ngantos Angka Bali.</p>
          </div>

          {/* Bar Pencarian */}
          <div className="search-bar-wrap">
            <span className="search-icon">🔍</span>
            <input 
              type="text" 
              id="input-search-aksara"
              className="search-input"
              placeholder="Rereh aksara utawi angka (upami: Ha, Guwung, Siki, Tedung)..."
              value={searchQuery}
              onChange={handleSearchChange}
            />
            {searchQuery && (
              <button 
                className="search-clear" 
                onClick={() => {
                  setSearchQuery('');
                  if (onMascotInterject) onMascotInterject('filter_all');
                }}
                aria-label="Usap rerehan"
              >
                ✕
              </button>
            )}
          </div>

          {/* Tab Filter Kategori */}
          <div className="category-tabs" role="tablist">
            {[
              { key: 'all', label: 'Makejang' },
              { key: 'wreastra', label: `Wreastra (${dataset.wreastra?.length ?? 0})` },
              { key: 'gantungan', label: `Gantungan (${dataset.gantungan?.length ?? 0})` },
              { key: 'gempelan', label: `Gempelan (${dataset.gempelan?.length ?? 0})` },
              { key: 'pangangge', label: `Pangangge (${dataset.pangangge?.length ?? 0})` },
              { key: 'angka', label: `Angka Bali (${dataset.angkaBali?.length ?? 0})` }
            ].map((cat) => (
              <button
                key={cat.key}
                id={`cat-btn-${cat.key}`}
                className={`cat-pill ${filterCategory === cat.key ? 'active' : ''}`}
                onClick={() => {
                  sound.playTap();
                  setFilterCategory(cat.key);
                  if (onMascotInterject) {
                    onMascotInterject(`filter_${cat.key}`);
                  }
                }}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Grid Kartu Aksara & Angka */}
          <div className="aksara-cards-grid" id="aksara-cards-grid" data-testid="aksara-cards-grid">
            {filteredItems.length === 0 ? (
              <div className="empty-state">
                <span className="empty-icon">🍂</span>
                <p className="empty-title">Nenten wenten aksara sane cocok</p>
                <p className="empty-desc">Indayang rereh nganggen kruna tiosan utawi gingsirang kategori.</p>
              </div>
            ) : (
              filteredItems.map(item => (
                <div 
                  key={`${item.categoryKey}-${item.id}`}
                  className="aksara-card"
                  tabIndex={0}
                  onFocus={() => setFocusedCardId(item.id)}
                  onClick={() => {
                    sound.playTap();
                    if (onSelectAksaraDetail) onSelectAksaraDetail(item);
                  }}
                >
                  <div className="card-top">
                    <span className="card-badge">{item.categoryLabel}</span>
                    <button 
                      className="card-audio-btn"
                      title="Pirengang suaran aksara"
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playTap();
                        sound.speakAksara(item);
                        if (onMascotInterject) {
                          onMascotInterject({
                            expr: 'happy',
                            badge: '🔊',
                            text: isSekar
                              ? `Punika suaran '${item.nama}' (${item.unicode})! Ingetang reringgitan lan munyinyane nggih!`
                              : `Suaran '${item.nama}' (${item.unicode}) sampun kapireng. Tulsuk kartunyane yening jagi nyurat ring lontar.`
                          });
                        }
                      }}
                    >
                      🔊
                    </button>
                  </div>

                  <div className="card-glyph-center">
                    <span className="aksara-large-glyph aksara-glyph">{item.unicode}</span>
                  </div>

                  <div className="card-bottom">
                    <h3 className="card-latin-name">{item.nama}</h3>
                    <span className="card-hint">
                      {item.kategori || item.posisi || item.jenis || (item.angka !== undefined ? `Wilangan: ${item.angka}` : 'Tulsuk mangda tatas')}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

import React from 'react';
import { sound } from '../utils/audio';
import MascotBuddy from '../components/MascotBuddy';

export default function HomeView({ 
  userData, 
  dataset, 
  mascotReaction,
  onMascotInterject,
  onNavigateTab, 
  onSelectAksaraDetail, 
  onClaimQuest,
  onOpenNotificationModal,
  onOpenMascotSelector
}) {
  const wreastraList = dataset.wreastra || [];
  const dayOfYear = Math.floor((new Date() - new Date(new Date().getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
  const dailyFeatured = wreastraList.length > 0 
    ? wreastraList[dayOfYear % wreastraList.length] 
    : { nama: 'Ha', unicode: 'ᬳ', kategori: 'Wreastra', deskripsi: 'Aksara dasar pertama' };

  const quests = dataset.dailyQuests || [];
  const isSekar = userData.selectedMascot === 'sekar';

  return (
    <div className="view-container home-view" id="home-view">
      {/* Kanti Pasraman Proaktif ("Ikut Campur" setiap aktivitas) */}
      <section className="mascot-home-section">
        <MascotBuddy
          mascotId={userData.selectedMascot || 'bagus'}
          expression={mascotReaction?.expr || 'happy'}
          reactionBadge={mascotReaction?.badge || '🌺'}
          speechText={
            mascotReaction?.text ||
            (isSekar
              ? "Om Swastyastu! Tiang Sekar Laksmi. Becik pisan semengan puniki anggen malajah nyurat. Ngiring puputang sesana rahinane mangkin!"
              : "Om Swastyastu, Semeton. Tiang Bagus Sastra. Ngiring ungkab malih cakepan lontare, apang tetep urip taksu sastra lan aksara warisan leluhur iraga.")
          }
          onOpenSelector={onOpenMascotSelector}
          size="md"
        />
      </section>

      {/* Kartu Hero Aksara Rahinane Mangkin */}
      <section className="featured-card">
        <div className="featured-badge">Aksara Rahinane Mangkin</div>
        <div className="featured-content">
          <div
            className="featured-glyph-wrapper"
            onClick={() => {
              sound.playTap();
              sound.speakAksara(dailyFeatured);
              if (onMascotInterject) {
                onMascotInterject({
                  expr: 'cheer',
                  badge: dailyFeatured?.unicode || '🔊',
                  text: isSekar
                    ? `Nah, punika suaran aksara '${dailyFeatured?.nama}' (${dailyFeatured?.unicode})! Coba tiruang suarannyane nggih!`
                    : `Aksara '${dailyFeatured?.nama}' (${dailyFeatured?.unicode}) puniki dasar utama. Pirengang intonasi suarannyane.`
                });
              }
            }}
            style={{ cursor: 'pointer' }}
            title="Tulsuk anggen mirengang suaran aksara"
          >
            <span className="featured-glyph aksara-glyph">{dailyFeatured?.unicode}</span>
          </div>
          <div className="featured-details">
            <h2 className="featured-title">{dailyFeatured?.nama}</h2>
            <p className="featured-category">{dailyFeatured?.kategori}</p>
            <p className="featured-desc">{dailyFeatured?.deskripsi}</p>
            <div className="featured-actions">
              <button 
                className="btn-primary-small"
                onClick={() => {
                  sound.playTap();
                  sound.speakAksara(dailyFeatured);
                  if (onMascotInterject) {
                    onMascotInterject({
                      expr: 'happy',
                      badge: '🔊',
                      text: isSekar
                        ? `Jangih pisan! '${dailyFeatured?.nama}' masuara vokal 'a' otomatis tanpa pangangge!`
                        : `Suaran '${dailyFeatured?.nama}' kapireng tatas. Indayang ucapang malih sinambi nyuryanin reringgitannyane.`
                    });
                  }
                }}
                id="btn-listen-featured"
              >
                <span>🔊 Pirengang</span>
              </button>
              <button 
                className="btn-outline-small"
                onClick={() => {
                  sound.playTap();
                  onSelectAksaraDetail(dailyFeatured);
                }}
                id="btn-detail-featured"
              >
                <span>Tatasang</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Sesana Rahina (Daily Quest Section) */}
      <section className="section-card quest-section">
        <div className="section-header">
          <div className="section-title-wrap">
            <span className="section-icon">🎯</span>
            <h3 className="section-title">Sesana Rahina (Misi Harian)</h3>
          </div>
          <span className="quest-reset-badge">Anyar 00:00 WITA</span>
        </div>

        <p className="section-subtitle">
          Puputang sesana rahinane mangkin anggen mupulang XP miwah nyaga geni jemet malajah Semeton!
        </p>

        <div className="quest-list">
          {quests.map((quest) => {
            const currentProg = userData.questProgress[quest.id] || 0;
            const isCompleted = currentProg >= quest.target;
            const isClaimed = !!userData.completedQuests[quest.id];
            const percent = Math.min(100, Math.round((currentProg / quest.target) * 100));

            return (
              <div
                key={quest.id}
                className={`quest-item ${isClaimed ? 'claimed' : isCompleted ? 'ready' : ''}`}
                onClick={() => {
                  if (onMascotInterject && !isClaimed) {
                    onMascotInterject({
                      expr: isCompleted ? 'cheer' : 'curious',
                      badge: isCompleted ? '🎁' : '🎯',
                      text: isCompleted
                        ? `Sesana '${quest.judul}' sampun jangkep 100%! Durusang tulsuk tombol 'Tampi' anggen ngalap +${quest.xp} XP!`
                        : `Sesana '${quest.judul}' kantun ${currentProg}/${quest.target}. Ngiring tulsuk 'Kawitin' mangda gelis puput!`
                    });
                  }
                }}
              >
                <div className="quest-info">
                  <div className="quest-title-row">
                    <h4 className="quest-title">{quest.judul}</h4>
                    <span className="quest-xp-reward">+{quest.xp} XP</span>
                  </div>
                  <p className="quest-desc">{quest.deskripsi}</p>
                  
                  <div className="quest-progress-bar">
                    <div className="quest-progress-fill" style={{ width: `${percent}%` }} />
                  </div>
                  <div className="quest-progress-text">
                    {currentProg} / {quest.target} ({percent}%)
                  </div>
                </div>

                <div className="quest-action">
                  {isClaimed ? (
                    <span className="badge-claimed">✓ Puput</span>
                  ) : isCompleted ? (
                    <button 
                      className="btn-claim"
                      onClick={(e) => {
                        e.stopPropagation();
                        onClaimQuest(quest);
                      }}
                      id={`btn-claim-${quest.id}`}
                    >
                      Tampi
                    </button>
                  ) : (
                    <button 
                      className="btn-goto"
                      onClick={(e) => {
                        e.stopPropagation();
                        sound.playTap();
                        if (quest.tipe === 'quiz') onNavigateTab('quiz');
                        else if (quest.tipe === 'draw') onNavigateTab('draw');
                        else if (quest.id.includes('gantungan')) onNavigateTab('learn', 'gantungan');
                        else onNavigateTab('learn', 'wreastra');
                      }}
                    >
                      Kawitin
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Panginget Rahina & Geni Jemet (Streak) */}
      <section className="section-card streak-card">
        <div className="streak-card-content">
          <div className="streak-icon-big">🔥</div>
          <div className="streak-text-content">
            <h4 className="streak-heading">Geni Jemet {userData.streak} Rahina Murub</h4>
            <p className="streak-subheading">
              Panginget malajah kapasang ring galah {userData.reminderTime} WITA mangda Semeton ajeg malajah nyabran rahina.
            </p>
          </div>
        </div>
        <button 
          className="btn-reminder-toggle" 
          onClick={() => {
            sound.playTap();
            onOpenNotificationModal();
          }}
          id="btn-open-reminder"
        >
          ⚙️ Atur Galah Panginget
        </button>
      </section>

      {/* Ungkab Cakepan Sastra (Modul Belajar Cepat) */}
      <section className="section-card explore-section">
        <div className="section-header">
          <div className="section-title-wrap">
            <span className="section-icon">📚</span>
            <h3 className="section-title">Ungkab Cakepan Sastra</h3>
          </div>
        </div>

        <div className="explore-grid">
          <div 
            className="explore-item wreastra-color"
            onClick={() => {
              sound.playTap();
              onNavigateTab('learn', 'wreastra');
            }}
          >
            <span className="explore-glyph aksara-glyph">ᬳ</span>
            <span className="explore-name">Wreastra</span>
            <span className="explore-count">18 Aksara Dasar</span>
          </div>

          <div 
            className="explore-item gantungan-color"
            onClick={() => {
              sound.playTap();
              onNavigateTab('learn', 'gantungan');
            }}
          >
            <span className="explore-glyph aksara-glyph">ᬓ᭄ᬦ</span>
            <span className="explore-name">Gantungan</span>
            <span className="explore-count">10 Aksara Magantung</span>
          </div>

          <div 
            className="explore-item gempelan-color"
            onClick={() => {
              sound.playTap();
              onNavigateTab('learn', 'gempelan');
            }}
          >
            <span className="explore-glyph aksara-glyph">ᬧᬓ᭄ᬲᬶ</span>
            <span className="explore-name">Gempelan</span>
            <span className="explore-count">2 Pasang Ngempel</span>
          </div>

          <div 
            className="explore-item pangangge-color"
            onClick={() => {
              sound.playTap();
              onNavigateTab('learn', 'pangangge');
            }}
          >
            <span className="explore-glyph aksara-glyph">ᬳᬶ ᬳᬸ</span>
            <span className="explore-name">Pangangge</span>
            <span className="explore-count">9 Suara & Tengenan</span>
          </div>

          <button
            type="button"
            className="explore-item explore-feature-basa"
            id="btn-goto-basa-bali"
            data-testid="btn-goto-basa-bali"
            onClick={() => {
              sound.playTap();
              onNavigateTab('learn', 'basa');
            }}
          >
            <span className="explore-glyph">🗣️</span>
            <span className="explore-name">Basa Bali Dasar</span>
            <span className="explore-count">4 Unit & Sor Singgih</span>
          </button>

          <button
            type="button"
            className="explore-item explore-feature-nyalin"
            id="btn-goto-nyalin-aksara"
            data-testid="btn-goto-nyalin-aksara"
            onClick={() => {
              sound.playTap();
              onNavigateTab('learn', 'nyalin');
            }}
          >
            <span className="explore-glyph">✍️</span>
            <span className="explore-name">Nyalin Aksara</span>
            <span className="explore-count">Latin ke Aksara & Uger-uger</span>
          </button>
        </div>
      </section>
    </div>
  );
}

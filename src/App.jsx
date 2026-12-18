import React, { useState, useEffect, useRef, useCallback } from 'react';
import dataset from './data/aksara_dataset.json';
import { loadUserData, saveUserData } from './utils/storage';
import { sound } from './utils/audio';
import { getActiveUser, logoutUser, isFirebaseConfigured, syncUserDataToCloud } from './utils/cloudSync';
import { startReminderScheduler } from './utils/reminderScheduler';
import { getReactionForKey } from './utils/mascotReactions';
import { initNativeMobile, hideSplashScreen, initBackButtonHandler, triggerHaptic } from './utils/nativeMobile';
import { registerShortcutHandler } from './utils/keyboardManager';
import { App as CapApp } from '@capacitor/app';

import Header from './components/Header';
import DesktopSidebar from './components/DesktopSidebar';
import BottomNav from './components/BottomNav';
import AksaraDetailModal from './components/AksaraDetailModal';
import NotificationModal from './components/NotificationModal';
import BeginnerGuideModal from './components/BeginnerGuideModal';
import AuthModal from './components/AuthModal';
import LoadingScreen from './components/LoadingScreen';
import MascotSelectionModal from './components/MascotSelectionModal';
import ExitConfirmModal from './components/ExitConfirmModal';
import PrivacyPolicyModal from './components/PrivacyPolicyModal';
import FirebaseConfigModal from './components/FirebaseConfigModal';

import HomeView from './views/HomeView';
import CakepanView from './views/CakepanView';
import DrawView from './views/DrawView';
import ChallengeView from './views/ChallengeView';
import ProfileView from './views/ProfileView';

import './App.css';

export default function App() {
  const [isLoading, setIsLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(() => getActiveUser());
  const [userData, setUserData] = useState(() => {
    const active = getActiveUser();
    return loadUserData(active?.id || null);
  });
  const [isBgmPlaying, setIsBgmPlaying] = useState(false);

  const [activeTab, setActiveTab] = useState('home');
  const [activeLearnCategory, setActiveLearnCategory] = useState('all');
  const [selectedModalAksara, setSelectedModalAksara] = useState(null);
  const [drawTargetAksara, setDrawTargetAksara] = useState(null);

  const [isNotificationModalOpen, setIsNotificationModalOpen] = useState(false);
  const [isBeginnerGuideOpen, setIsBeginnerGuideOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isMascotModalOpen, setIsMascotModalOpen] = useState(false);
  const [isExitModalOpen, setIsExitModalOpen] = useState(false);
  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [isFirebaseConfigOpen, setIsFirebaseConfigOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const toastTimerRef = useRef(null);

  // State Global Reaksi Proaktif Maskot ("Ikut Campur")
  const [mascotReaction, setMascotReaction] = useState(() => {
    const active = getActiveUser();
    const initialData = loadUserData(active?.id || null);
    const isSekar = initialData.selectedMascot === 'sekar';
    return {
      expr: 'happy',
      badge: '🌺',
      text: isSekar
        ? 'Om Swastyastu! Tiang Sekar Laksmi. Tiang pacang milu ngawasin lan ngancangin samian pamargin Semeton rahinane mangkin!'
        : 'Om Swastyastu, Semeton. Tiang Bagus Sastra. Ngiring ungkab cakepan lontare, tiang sayaga nlatarang sabilang langkah Semeton!'
    };
  });

  const mascotId = userData.selectedMascot || 'bagus';
  const lastSyncedPayloadRef = useRef({
    userId: currentUser?.id || null,
    json: JSON.stringify(userData)
  });
  const reminderConfigRef = useRef({
    reminderEnabled: userData.reminderEnabled,
    reminderTime: userData.reminderTime,
    userId: currentUser?.id || null
  });
  reminderConfigRef.current = {
    reminderEnabled: userData.reminderEnabled,
    reminderTime: userData.reminderTime,
    userId: currentUser?.id || null
  };

  // Fungsi utama agar maskot langsung "ikut campur" pada aksi apa pun
  const triggerMascotInterject = useCallback(
    (keyOrCustomObj, customText = null, speakAloud = false) => {
      if (typeof keyOrCustomObj === 'object' && keyOrCustomObj !== null) {
        const nextReaction = {
          expr: keyOrCustomObj.expr || 'happy',
          badge: keyOrCustomObj.badge || '✨',
          text: keyOrCustomObj.text || ''
        };
        setMascotReaction(nextReaction);
        if (speakAloud && nextReaction.text) {
          sound.speakMascot(nextReaction.text, mascotId);
        }
        return;
      }

      const reaction = getReactionForKey(keyOrCustomObj, mascotId, customText);
      setMascotReaction(reaction);
      if (speakAloud && reaction.text) {
        sound.speakMascot(reaction.text, mascotId);
      }
    },
    [mascotId]
  );

  // Simpan data setiap kali userData berubah sesuai ID akun aktif & auto-sync cloud (debounced)
  useEffect(() => {
    const userId = currentUser?.id || null;
    saveUserData(userData, userId);

    const payloadJson = JSON.stringify(userData);
    if (lastSyncedPayloadRef.current.userId !== userId) {
      lastSyncedPayloadRef.current = { userId, json: payloadJson };
      return;
    }
    if (lastSyncedPayloadRef.current.json === payloadJson) {
      return;
    }
    lastSyncedPayloadRef.current.json = payloadJson;

    if (!userId || !isFirebaseConfigured()) {
      return;
    }

    const syncTimer = setTimeout(() => {
      syncUserDataToCloud(userData, currentUser).catch(() => {});
    }, 2500);

    return () => clearTimeout(syncTimer);
  }, [userData, currentUser]);

  // Penjadwal panginget malajah nyabran rahina manut zona waktu WITA
  useEffect(() => {
    if (isLoading) return;
    return startReminderScheduler({
      getConfig: () => reminderConfigRef.current,
      onTrigger: () => {
        setIsNotificationModalOpen(true);
        sound.playMascotChime();
      }
    });
  }, [isLoading]);

  // Terapkan tema data-theme pada document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', userData.theme);
  }, [userData.theme]);

  // Inisialisasi Native Mobile (Status Bar tema Bali Lontar)
  useEffect(() => {
    initNativeMobile();
  }, []);

  // Tutup native splash screen setelah loading screen selesai
  useEffect(() => {
    if (!isLoading) {
      hideSplashScreen();
    }
  }, [isLoading]);

  // Penangan tombol Back fisik Android dengan hierarki 3 level
  useEffect(() => {
    const unregister = initBackButtonHandler({
      getModals: () => {
        const stack = [];
        if (selectedModalAksara) stack.push('aksara_detail');
        if (isNotificationModalOpen) stack.push('notification');
        if (isBeginnerGuideOpen) stack.push('beginner_guide');
        if (isAuthModalOpen) stack.push('auth');
        if (isMascotModalOpen) stack.push('mascot');
        if (isPrivacyModalOpen) stack.push('privacy_policy');
        if (isFirebaseConfigOpen) stack.push('firebase_config');
        return stack;
      },
      closeModal: () => {
        if (isFirebaseConfigOpen) { setIsFirebaseConfigOpen(false); return 'firebase_config'; }
        if (isPrivacyModalOpen) { setIsPrivacyModalOpen(false); return 'privacy_policy'; }
        if (isMascotModalOpen) { setIsMascotModalOpen(false); return 'mascot'; }
        if (isAuthModalOpen) { setIsAuthModalOpen(false); return 'auth'; }
        if (isBeginnerGuideOpen) { setIsBeginnerGuideOpen(false); return 'beginner_guide'; }
        if (isNotificationModalOpen) { setIsNotificationModalOpen(false); return 'notification'; }
        if (selectedModalAksara) { setSelectedModalAksara(null); return 'aksara_detail'; }
        return null;
      },
      getCurrentTab: () => activeTab,
      navigateHome: () => {
        setActiveTab('home');
        return true;
      },
      showExitConfirm: () => {
        setIsExitModalOpen(true);
        showToast('Tulsuk malih pisan anggen medal saking Pasraman.');
        triggerHaptic('button');
      },
      exitApp: () => {
        setIsExitModalOpen(false);
        CapApp.exitApp();
      }
    });

    return () => unregister();
  }, [
    selectedModalAksara,
    isNotificationModalOpen,
    isBeginnerGuideOpen,
    isAuthModalOpen,
    isMascotModalOpen,
    isPrivacyModalOpen,
    isFirebaseConfigOpen,
    activeTab
  ]);

  // Desktop Keyboard Shortcut: Esc untuk menutup modal tingkat teratas
  useEffect(() => {
    const unregister = registerShortcutHandler({
      onEsc: () => {
        if (isExitModalOpen) {
          setIsExitModalOpen(false);
          return true;
        }
        if (isFirebaseConfigOpen) {
          setIsFirebaseConfigOpen(false);
          return true;
        }
        if (isPrivacyModalOpen) {
          setIsPrivacyModalOpen(false);
          return true;
        }
        if (isMascotModalOpen) {
          setIsMascotModalOpen(false);
          return true;
        }
        if (isAuthModalOpen) {
          setIsAuthModalOpen(false);
          return true;
        }
        if (isBeginnerGuideOpen) {
          setIsBeginnerGuideOpen(false);
          return true;
        }
        if (isNotificationModalOpen) {
          setIsNotificationModalOpen(false);
          return true;
        }
        if (selectedModalAksara) {
          setSelectedModalAksara(null);
          return true;
        }
        return false;
      }
    });

    return () => unregister();
  }, [
    isExitModalOpen,
    isFirebaseConfigOpen,
    isPrivacyModalOpen,
    selectedModalAksara,
    isNotificationModalOpen,
    isBeginnerGuideOpen,
    isAuthModalOpen,
    isMascotModalOpen
  ]);

  // Idle Chatter: Jika user diam 18 detik tanpa interaksi, maskot otomatis "ikut campur" menyapa!
  useEffect(() => {
    if (isLoading) return;
    let idleTimer = null;
    const idleKeys = ['idle_chatter_1', 'idle_chatter_2', 'idle_chatter_3'];

    const resetIdleTimer = () => {
      if (idleTimer) clearTimeout(idleTimer);
      idleTimer = setTimeout(() => {
        const randomKey = idleKeys[Math.floor(Math.random() * idleKeys.length)];
        triggerMascotInterject(randomKey);
      }, 18000);
    };

    window.addEventListener('pointerdown', resetIdleTimer);
    window.addEventListener('keydown', resetIdleTimer);
    resetIdleTimer();

    return () => {
      if (idleTimer) clearTimeout(idleTimer);
      window.removeEventListener('pointerdown', resetIdleTimer);
      window.removeEventListener('keydown', resetIdleTimer);
    };
  }, [isLoading, triggerMascotInterject]);

  // Hentikan BGM & suara otomatis saat aplikasi/tab di latar belakang
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        sound.stopSpeaking();
        if (sound.isBgmPlaying) {
          sound.stopBgm();
          setIsBgmPlaying(false);
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Cleanup toast timer saat unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
    };
  }, []);

  const showToast = (msg, duration = 3000) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToastMessage(msg);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, duration);
  };

  // Toggle BGM Tabuh Rindik Bali -> Maskot langsung ikut berkomentar!
  const handleToggleBgm = async () => {
    const isNowPlaying = await sound.toggleBgm();
    setIsBgmPlaying(Boolean(isNowPlaying));
    showToast(isNowPlaying ? '🎵 Tabuh Rindik Pasraman Kaputar' : '🔇 Tabuh Rindik Karerenang');
    triggerMascotInterject(isNowPlaying ? 'bgm_on' : 'bgm_off');
  };

  // Toggle tema peteng / galang -> Maskot langsung ikut berkomentar!
  const handleToggleTheme = () => {
    const nextTheme = userData.theme === 'dark' ? 'light' : 'dark';
    setUserData(prev => ({ ...prev, theme: nextTheme }));
    showToast(nextTheme === 'dark' ? '🌙 Rupa Wengi (Peteng) Aktif' : '☀️ Rupa Rahina (Galang) Aktif');
    triggerMascotInterject(nextTheme === 'dark' ? 'theme_dark' : 'theme_light');
  };

  // Auth Handler
  const handleAuthSuccess = (user, msg) => {
    setCurrentUser(user);
    const accountData = loadUserData(user?.id || null);
    setUserData(accountData);
    showToast(msg);
    const mascotVoiceText = accountData.selectedMascot === 'sekar'
      ? `Rahajeng rauh, ${user.name}! Akun Semeton sampun masambung lan pamargin malajah kasimpen becik ring cloud.`
      : `Om Swastyastu, ${user.name}! Cakepan lan pamargin malajah Semeton sampun kasimpen aman ring cloud.`;
    setMascotReaction({
      expr: 'cheer',
      badge: '☁️',
      text: mascotVoiceText
    });
    sound.speakMascot(mascotVoiceText, accountData.selectedMascot || 'bagus');
  };

  const handleLogout = async () => {
    await logoutUser();
    setCurrentUser(null);
    setUserData(loadUserData(null));
    showToast('🚪 Semeton sampun medal saking akun cloud.');
    triggerMascotInterject({
      expr: 'surprised',
      badge: '👋',
      text: mascotId === 'sekar'
        ? 'Yah, Semeton medal saking akun cloud. Nanging tenang, iraga kantun dados malajah ring Mode Tamu!'
        : 'Semeton sampun medal saking cloud. Pamargin malajah mangkin kasimpen lokal ring perangkat puniki.'
    });
  };

  // Navigasi tab -> Maskot langsung ikut mengomentari halaman yang dituju!
  const handleNavigateTab = (tabId, category = 'all') => {
    setIsExitModalOpen(false);
    setActiveTab(tabId);
    if (tabId === 'learn') {
      setActiveLearnCategory(category);
      if (category !== 'all') {
        triggerMascotInterject(`filter_${category}`);
      } else {
        triggerMascotInterject('tab_learn');
      }
    } else {
      triggerMascotInterject(`tab_${tabId}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Buka detail aksara -> Maskot ikut mengomentari aksara yang dibuka!
  const handleSelectAksaraDetail = (item) => {
    setSelectedModalAksara(item);

    const isSekar = mascotId === 'sekar';
    triggerMascotInterject({
      expr: 'curious',
      badge: item.unicode || '📜',
      text: isSekar
        ? `Ooo, Semeton sedek nyuryanin '${item.nama}' (${item.unicode})! Coba pirengang suarannyane lan cingak conto krunane nggih!`
        : `Pilihan becik! Puniki '${item.nama}' (${item.unicode}). Uratiang uger-uger sasuratan miwah reringgitan goresannyane.`
    });

    if (item.kategori === 'Aksara Wreastra' || item.categoryKey === 'wreastra') {
      setUserData(prev => {
        const studied = Array.isArray(prev.studiedAksaraIds) ? prev.studiedAksaraIds : [];
        const isNewAksara = !studied.includes(item.id);
        const nextStudied = isNewAksara ? [...studied, item.id] : studied;
        const currentCount = prev.questProgress.quest_wreastra_1 || 0;
        const nextCount = isNewAksara ? Math.min(3, currentCount + 1) : currentCount;

        return {
          ...prev,
          studiedAksaraIds: nextStudied,
          questProgress: {
            ...prev.questProgress,
            quest_wreastra_1: nextCount
          }
        };
      });
    }

    if (item.categoryKey === 'gantungan' || item.id?.startsWith('gantungan')) {
      setUserData(prev => {
        const studiedGantungan = Array.isArray(prev.studiedGantunganIds) ? prev.studiedGantunganIds : [];
        const isNewGantungan = !studiedGantungan.includes(item.id);
        const nextStudiedGantungan = isNewGantungan ? [...studiedGantungan, item.id] : studiedGantungan;
        const currentCount = prev.questProgress.quest_gantungan_1 || 0;
        const nextCount = isNewGantungan ? Math.min(2, currentCount + 1) : currentCount;

        return {
          ...prev,
          studiedGantunganIds: nextStudiedGantungan,
          questProgress: {
            ...prev.questProgress,
            quest_gantungan_1: nextCount
          }
        };
      });
    }
  };

  // Navigasi langsung ke Kanvas untuk aksara terpilih
  const handlePracticeDraw = (item) => {
    setDrawTargetAksara(item);
    setActiveTab('draw');
    triggerMascotInterject({
      expr: 'cheer',
      badge: '✍️',
      text: mascotId === 'sekar'
        ? `Ayo kita coba nyurat '${item.nama}' (${item.unicode}) ring luur lontar! Tarik garis alon-alon nggih!`
        : `Ngiring latih nyurat '${item.nama}' (${item.unicode}). Kawitin saking ulun ring sisi kiwa baduur.`
    });
  };

  // Selesai nyurat aksara di kanvas lontar
  const handleCompleteDrawing = (aksara) => {
    const earned = aksara.earnedXp || 30;
    setUserData(prev => {
      const nextDrawings = (prev.drawingsCompleted || 0) + 1;
      const nextXp = prev.xp + earned;
      const newBadges = [...prev.unlockedBadges];
      if (!newBadges.includes('juru_tulis')) {
        newBadges.push('juru_tulis');
      }

      return {
        ...prev,
        xp: nextXp,
        drawingsCompleted: nextDrawings,
        unlockedBadges: newBadges
      };
    });
    showToast(`🎉 +${earned} XP! Sasuratan ${aksara.nama} sampun puput tur lengut.`);
  };

  // Pilih kanti maskot pasraman
  const handleSelectMascot = (mascotIdChoice) => {
    setUserData(prev => ({
      ...prev,
      selectedMascot: mascotIdChoice,
      hasChosenMascot: true
    }));
    setIsMascotModalOpen(false);
    const isSekar = mascotIdChoice === 'sekar';
    const greet = isSekar
      ? 'Om Swastyastu! Suksma sampun milih tiang, Sekar Laksmi! Tiang siap milu ngomentarin lan nyemangatin Semeton!'
      : 'Om Swastyastu! Suksma sampun milih tiang, Bagus Sastra. Ngiring tincapang kawagedan nyurat lontar Bali!';
    setMascotReaction({
      expr: 'cheer',
      badge: isSekar ? '🌺' : '👳',
      text: greet
    });
    sound.speakMascot(greet, mascotIdChoice);
    showToast(`🎭 Kanti Pasraman aktif: ${isSekar ? 'Sekar Laksmi' : 'Bagus Sastra'}`);
  };

  // Selesai sesi pasanggihan kuis / lengkara
  const handleCompleteQuizSession = (sessionData) => {
    setUserData(prev => {
      const nextQuizzes = (prev.quizzesCompleted || 0) + 1;
      const nextXp = prev.xp + sessionData.score;
      const newBadges = [...prev.unlockedBadges];
      const isHighAccuracy = (sessionData.accuracy || 0) >= 80;

      if (isHighAccuracy && !newBadges.includes('jawara_kuis')) {
        newBadges.push('jawara_kuis');
      }

      const currentQuizProg = prev.questProgress.quest_quiz_1 || 0;
      const nextQuizProg = isHighAccuracy
        ? Math.min(5, currentQuizProg + (sessionData.totalQuestions || 1))
        : currentQuizProg;

      return {
        ...prev,
        xp: nextXp,
        quizzesCompleted: nextQuizzes,
        questProgress: {
          ...prev.questProgress,
          quest_quiz_1: nextQuizProg
        },
        unlockedBadges: newBadges
      };
    });
    showToast(`🏆 Pasanggihan puput! +${sessionData.score} XP kawewehin.`);
  };

  // Tampi paica Sesana Rahina (Daily Quest)
  const handleClaimQuest = (quest) => {
    if (userData.completedQuests[quest.id]) return;

    sound.playQuestReward();
    setUserData(prev => ({
      ...prev,
      xp: prev.xp + quest.xp,
      completedQuests: {
        ...prev.completedQuests,
        [quest.id]: true
      }
    }));
    const claimSpeech = mascotId === 'sekar'
      ? `Wih, mantap pisan! Sesana '${quest.judul}' sampun puput lan paica +${quest.xp} XP katampi!`
      : `Becik pisan, Semeton! Sesana '${quest.judul}' sampun puput. Paica +${quest.xp} XP wewehang tiang ring catetan Semeton.`;
    triggerMascotInterject({
      expr: 'cheer',
      badge: '🎁',
      text: claimSpeech
    }, null, true);
    showToast(`✨ Sesana '${quest.judul}' Sampun Katampi! +${quest.xp} XP`);
  };

  // Update galah panginget utawi status panginget rahina
  const handleUpdateReminder = (updates) => {
    setUserData(prev => ({ ...prev, ...updates }));
    const targetTime = updates.reminderTime || userData.reminderTime;
    const isToggleAction = typeof updates.reminderEnabled === 'boolean';

    if (isToggleAction && !updates.reminderEnabled) {
      showToast('🔕 Panginget malajah rahina kanonaktifang.');
      triggerMascotInterject({
        expr: 'curious',
        badge: '🔕',
        text: mascotId === 'sekar'
          ? 'Panginget rahina sampun kanonaktifang. Dados kahuripang malih kapan kemanten nggih!'
          : 'Panginget rahina sampun nonaktif. Sampunang lali malajah mandiri nyabran rahina.'
      });
      return;
    }

    showToast(
      isToggleAction
        ? `🔔 Panginget malajah aktif (${targetTime} WITA)`
        : `🔔 Galah panginget kasimpen: ${targetTime} WITA`
    );
    triggerMascotInterject({
      expr: 'proud',
      badge: '🔔',
      text: mascotId === 'sekar'
        ? `Sip! Nanti jam ${targetTime} WITA tiang pacang ngaukin Semeton mangda nenten lali malajah!`
        : `Galah panginget kapasang ring dauh ${targetTime} WITA. Disiplin punika dasar utama malajah sastra.`
    });
  };

  return (
    <>
      {isLoading && (
        <LoadingScreen onLoaded={() => setIsLoading(false)} />
      )}

      <div className="app-shell" id="app-root-shell">
        {/* Desktop Left Sidebar (>= 768px) */}
        <DesktopSidebar
          activeTab={activeTab}
          onSelectTab={handleNavigateTab}
        />

        {/* Main Layout Column (Header + Main Content) */}
        <div className="app-main-layout" id="app-main-layout">
          <Header 
            userData={userData}
            currentUser={currentUser}
            isBgmPlaying={isBgmPlaying}
            onToggleBgm={handleToggleBgm}
            onToggleTheme={handleToggleTheme}
            onOpenNotificationModal={() => {
              setIsNotificationModalOpen(true);
              triggerMascotInterject({
                expr: 'curious',
                badge: '🔥',
                text: `Geni Jemet Semeton sampun murub ${userData.streak} rahina! Jaga mangda nenten padem nggih!`
              });
            }}
            onOpenAuthModal={() => setIsAuthModalOpen(true)}
            onOpenMascotModal={() => setIsMascotModalOpen(true)}
          />

          <main className="main-content" id="main-content-area">
            {activeTab === 'home' && (
              <HomeView
                userData={userData}
                dataset={dataset}
                mascotReaction={mascotReaction}
                onMascotInterject={triggerMascotInterject}
                onNavigateTab={handleNavigateTab}
                onSelectAksaraDetail={handleSelectAksaraDetail}
                onClaimQuest={handleClaimQuest}
                onOpenNotificationModal={() => setIsNotificationModalOpen(true)}
                onOpenMascotSelector={() => setIsMascotModalOpen(true)}
              />
            )}

            {activeTab === 'learn' && (
              <CakepanView
                dataset={dataset}
                userData={userData}
                mascotReaction={mascotReaction}
                onMascotInterject={triggerMascotInterject}
                activeCategory={activeLearnCategory}
                onSelectAksaraDetail={handleSelectAksaraDetail}
                onPracticeDraw={handlePracticeDraw}
                onOpenBeginnerGuide={() => {
                  setIsBeginnerGuideOpen(true);
                  triggerMascotInterject({
                    expr: 'happy',
                    badge: '🌱',
                    text: 'Ngiring cingak 5 undagan dasar Aksara Bali mangda Semeton tatas saking witnyane!'
                  });
                }}
                onOpenMascotSelector={() => setIsMascotModalOpen(true)}
              />
            )}

            {activeTab === 'draw' && (
              <DrawView
                dataset={dataset}
                userData={userData}
                mascotReaction={mascotReaction}
                onMascotInterject={triggerMascotInterject}
                preselectedAksara={drawTargetAksara}
                onCompleteDrawing={handleCompleteDrawing}
                onOpenMascotSelector={() => setIsMascotModalOpen(true)}
              />
            )}

            {activeTab === 'quiz' && (
              <ChallengeView
                dataset={dataset}
                userData={userData}
                mascotReaction={mascotReaction}
                onMascotInterject={triggerMascotInterject}
                onCompleteQuizSession={handleCompleteQuizSession}
                onOpenMascotSelector={() => setIsMascotModalOpen(true)}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileView
                userData={userData}
                currentUser={currentUser}
                mascotReaction={mascotReaction}
                onMascotInterject={triggerMascotInterject}
                isBgmPlaying={isBgmPlaying}
                onToggleBgm={handleToggleBgm}
                onOpenAuthModal={() => setIsAuthModalOpen(true)}
                onLogoutUser={handleLogout}
                onUpdateReminder={handleUpdateReminder}
                onTriggerTestNotification={() => setIsNotificationModalOpen(true)}
                onOpenMascotSelector={() => setIsMascotModalOpen(true)}
                onOpenPrivacyModal={() => setIsPrivacyModalOpen(true)}
                onOpenFirebaseConfigModal={() => setIsFirebaseConfigOpen(true)}
              />
            )}
          </main>
        </div>

        {toastMessage && (
          <div className="toast-banner" role="alert">
            <span>{toastMessage}</span>
          </div>
        )}

        {isBeginnerGuideOpen && (
          <BeginnerGuideModal
            guides={dataset.beginnerGuides}
            onClose={() => setIsBeginnerGuideOpen(false)}
            onFinishTutorial={() => {
              showToast('🌱 Tuntunan Pamucuk puput! Durusang sliksik cakepan lontare.');
              triggerMascotInterject({
                expr: 'cheer',
                badge: '🎓',
                text: 'Wih, Semeton sampun muputang Tuntunan Pamucuk! Mangkin Semeton sampun siap nyurat ring lontar!'
              }, null, true);
            }}
          />
        )}

        {isAuthModalOpen && (
          <AuthModal
            onClose={() => setIsAuthModalOpen(false)}
            onAuthSuccess={handleAuthSuccess}
          />
        )}

        {selectedModalAksara && (
          <AksaraDetailModal
            item={selectedModalAksara}
            mascotId={mascotId}
            onClose={() => setSelectedModalAksara(null)}
            onPracticeDraw={handlePracticeDraw}
          />
        )}

        {isNotificationModalOpen && (
          <NotificationModal
            userData={userData}
            onClose={() => setIsNotificationModalOpen(false)}
            onStartStudyNow={() => {
              setIsNotificationModalOpen(false);
              handleNavigateTab('quiz');
            }}
          />
        )}

        {isMascotModalOpen && (
          <MascotSelectionModal
            currentMascot={userData.selectedMascot || 'bagus'}
            onSelectMascot={handleSelectMascot}
            onClose={() => setIsMascotModalOpen(false)}
          />
        )}

        {isPrivacyModalOpen && (
          <PrivacyPolicyModal onClose={() => setIsPrivacyModalOpen(false)} />
        )}

        {isFirebaseConfigOpen && (
          <FirebaseConfigModal onClose={() => setIsFirebaseConfigOpen(false)} />
        )}

        <ExitConfirmModal
          isOpen={isExitModalOpen}
          onConfirm={() => {
            setIsExitModalOpen(false);
            CapApp.exitApp();
          }}
          onCancel={() => {
            setIsExitModalOpen(false);
          }}
        />

        <BottomNav
          activeTab={activeTab}
          onSelectTab={handleNavigateTab}
        />
      </div>
    </>
  );
}

// Utilitas Native Mobile untuk Capacitor (Android & iOS)
// Mengelola Status Bar, Splash Screen, Safe Area, Android Hardware Back Button, dan Haptic Feedback

import { Capacitor } from '@capacitor/core';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { App as CapApp } from '@capacitor/app';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';

export const isNative = Capacitor.isNativePlatform();
export const platform = Capacitor.getPlatform(); // 'android' | 'ios' | 'web'

/**
 * Memeriksa ketersediaan plugin Haptics pada platform native
 * @returns {boolean}
 */
export const isHapticsAvailable = () => {
  try {
    return Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('Haptics');
  } catch {
    return false;
  }
};

/**
 * Memantik getaran haptic pada perangkat mobile native.
 * Menghasilkan no-op (resolve aman) pada Web dan Desktop Electron.
 *
 * @param {'stroke' | 'button' | 'quiz_success' | 'quiz_error'} type
 * @returns {Promise<void>}
 */
export async function triggerHaptic(type) {
  if (!isHapticsAvailable()) {
    return Promise.resolve();
  }

  try {
    switch (type) {
      case 'stroke':
        await Haptics.impact({ style: ImpactStyle?.Light || 'LIGHT' });
        break;
      case 'button':
        await Haptics.impact({ style: ImpactStyle?.Medium || 'MEDIUM' });
        break;
      case 'quiz_success':
        await Haptics.notification({ type: NotificationType?.Success || 'SUCCESS' });
        break;
      case 'quiz_error':
        await Haptics.notification({ type: NotificationType?.Error || 'ERROR' });
        break;
      default:
        await Haptics.impact({ style: ImpactStyle?.Light || 'LIGHT' });
        break;
    }
  } catch {
    // Graceful silent fallback jika perangkat tidak memiliki motor getar
  }
}

/**
 * Inisialisasi konfigurasi native pada saat aplikasi dimuat
 */
export async function initNativeMobile() {
  if (!isNative) return;

  try {
    // 1. Konfigurasi Status Bar tema Bali Lontar
    if (Capacitor.isPluginAvailable('StatusBar')) {
      await StatusBar.setStyle({ style: Style.Dark });
      if (platform === 'android') {
        await StatusBar.setBackgroundColor({ color: '#2B1810' });
        await StatusBar.setOverlaysWebView({ overlay: false });
      }
    }
  } catch (err) {
    console.warn('[NativeMobile] Gagal mengonfigurasi StatusBar:', err);
  }
}

/**
 * Tutup Splash Screen setelah aplikasi React selesai dimuat
 */
export async function hideSplashScreen() {
  if (!isNative) return;

  try {
    if (Capacitor.isPluginAvailable('SplashScreen')) {
      await SplashScreen.hide({ fadeOutDuration: 300 });
    }
  } catch (err) {
    console.warn('[NativeMobile] Gagal menutup SplashScreen:', err);
  }
}

/**
 * Membuat mesin status hierarki tombol Back fisik Android
 * Level 1: Menutup modal aktif (LIFO)
 * Level 2: Berpindah ke tab 'home' jika berada di sub-tab
 * Level 3: Konfirmasi keluar dengan batas waktu 2000ms dan proteksi clock skew
 */
export function createBackStateMachine({
  getModals,
  closeModal,
  getCurrentTab,
  navigateHome,
  showExitConfirm = () => {},
  exitApp,
  onExit,
  modals = [],
  activeTab = 'home',
  timeoutMs = 2000
} = {}) {
  let modalStack = [...modals];
  let currentTab = activeTab;
  let exitConfirmOpen = false;
  let lastHomeBackPress = 0;

  const resolveExit = () => {
    if (typeof exitApp === 'function') {
      exitApp();
    } else if (typeof onExit === 'function') {
      onExit();
    }
  };

  return {
    getLastHomeBackPress: () => lastHomeBackPress,
    isExitConfirmOpen: () => exitConfirmOpen,
    isExitConfirmationOpen: () => exitConfirmOpen,
    getModalStack: () => (typeof getModals === 'function' ? getModals() : [...modalStack]),
    getCurrentTab: () => (typeof getCurrentTab === 'function' ? getCurrentTab() : currentTab),
    openModal: (modalId) => {
      modalStack.push(modalId);
    },
    closeModal: () => {
      if (typeof closeModal === 'function') {
        return closeModal();
      }
      return modalStack.pop();
    },
    setTab: (tab) => {
      currentTab = tab;
      exitConfirmOpen = false;
      lastHomeBackPress = 0;
    },
    resetExitState: () => {
      lastHomeBackPress = 0;
      exitConfirmOpen = false;
    },
    handleBackPress: (timestamp = Date.now()) => {
      // Level 1: Tutup modal tingkat teratas jika ada modal aktif
      const activeModals = typeof getModals === 'function' ? getModals() : modalStack;
      if (activeModals && activeModals.length > 0) {
        lastHomeBackPress = 0;
        exitConfirmOpen = false;
        const closed = typeof closeModal === 'function' ? closeModal() : modalStack.pop();
        return { handled: true, action: 'CLOSE_MODAL', closedModal: closed };
      }

      // Level 2: Navigasi kembali ke tab 'home' jika berada di sub-tab
      const tabNow = typeof getCurrentTab === 'function' ? getCurrentTab() : currentTab;
      if (tabNow !== 'home') {
        const prevTab = tabNow;
        lastHomeBackPress = 0;
        exitConfirmOpen = false;
        if (typeof navigateHome === 'function') {
          navigateHome();
        } else {
          currentTab = 'home';
        }
        return { handled: true, action: 'NAVIGATE_HOME', fromTab: prevTab };
      }

      // Level 3: Konfirmasi keluar dengan double-tap safeguard 2000ms dan clock skew guard
      const timeSinceLast = timestamp - lastHomeBackPress;
      if (timeSinceLast >= 0 && timeSinceLast <= timeoutMs && lastHomeBackPress > 0) {
        lastHomeBackPress = 0;
        exitConfirmOpen = false;
        resolveExit();
        return { handled: true, action: 'EXIT_APP' };
      } else {
        lastHomeBackPress = timestamp;
        exitConfirmOpen = true;
        showExitConfirm();
        return { handled: true, action: 'CONFIRM_EXIT_SHOWN', timeoutMs };
      }
    }
  };
}

/**
 * Daftarkan penangan tombol Back fisik terintegrasi dengan mesin status
 */
export function initBackButtonHandler(callbacks = {}) {
  if (!isNative || platform !== 'android') return () => {};

  const stateMachine = createBackStateMachine({
    ...callbacks,
    exitApp: () => {
      if (typeof callbacks.exitApp === 'function') {
        callbacks.exitApp();
      } else if (typeof callbacks.onExit === 'function') {
        callbacks.onExit();
      } else {
        CapApp.exitApp();
      }
    }
  });

  const listener = CapApp.addListener('backButton', () => {
    stateMachine.handleBackPress(Date.now());
  });

  return () => {
    listener.then(sub => sub.remove()).catch(() => {});
  };
}

/**
 * Daftarkan penangan tombol Back fisik Android (backward compatibility)
 * @param {Function} backHandler - Mengembalikan true jika event telah ditangani, false jika keluar
 */
export function registerBackButtonHandler(backHandler) {
  if (!isNative || platform !== 'android') return () => {};

  const listener = CapApp.addListener('backButton', ({ canGoBack }) => {
    const handled = backHandler();
    if (!handled) {
      if (canGoBack) {
        window.history.back();
      } else {
        CapApp.exitApp();
      }
    }
  });

  return () => {
    listener.then(sub => sub.remove()).catch(() => {});
  };
}

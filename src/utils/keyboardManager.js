// Utilitas Manajemen Shortcut Keyboard Desktop Pasraman Aksara Bali
// Mengelola shortcut global: Esc, 1-4, Space, Ctrl+Z / Cmd+Z
// Dilengkapi guard proteksi input teks dan pencegahan default scroll/undo

let isListenerActive = false;
const handlerStack = [];

/**
 * Memeriksa apakah elemen target merupakan input teks atau area yang dapat diedit
 * @param {EventTarget|HTMLElement|Object} target
 * @returns {boolean}
 */
export function isInputField(target) {
  if (!target || typeof target !== 'object') return false;
  const tag = target.tagName ? String(target.tagName).toUpperCase() : '';
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  if (target.contentEditable === 'true' || target.contentEditable === true) return true;
  if (typeof target.getAttribute === 'function' && target.getAttribute('contenteditable') === 'true') return true;
  return false;
}

/**
 * Global keydown listener yang mengalirkan event ke handler teratas dalam stack
 * @param {KeyboardEvent} e
 */
function handleGlobalKeyDown(e) {
  // Guard 1: Abaikan jika sedang berfokus pada elemen input teks
  if (isInputField(e.target)) return;

  // Guard 2: Abaikan key repeat untuk tombol Escape
  if (e.repeat && e.key === 'Escape') return;

  const currentStack = [...handlerStack];
  if (currentStack.length === 0) return;

  // Evaluasi dari handler terbaru (paling atas / LIFO) ke tertua
  for (let i = currentStack.length - 1; i >= 0; i--) {
    const handler = currentStack[i];
    if (!handler) continue;

    // 1. Esc: Menutup modal tingkat teratas
    if (e.key === 'Escape') {
      if (typeof handler.onEsc === 'function') {
        const handled = handler.onEsc(e);
        if (handled !== false) {
          e.preventDefault();
          break;
        }
      }
    }

    // 2. 1-4: Pemilihan opsi kuis pasanggihan (tanpa modifier key)
    if (!e.shiftKey && !e.altKey && !e.ctrlKey && !e.metaKey && ['1', '2', '3', '4'].includes(e.key)) {
      if (typeof handler.onQuizOption === 'function') {
        const optionNum = parseInt(e.key, 10);
        handler.onQuizOption(optionNum, e);
        e.preventDefault();
        break;
      }
    }

    // 3. Space: Pemutaran audio pelafalan aksara (tanpa modifier key)
    if (!e.altKey && !e.ctrlKey && !e.metaKey && (e.key === ' ' || e.code === 'Space')) {
      if (typeof handler.onAudioPlay === 'function') {
        handler.onAudioPlay(e);
        e.preventDefault();
        break;
      }
    }

    // 4. Ctrl+Z / Cmd+Z: Pembatalan goresan kanvas (tanpa Alt dan Shift)
    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && (e.key === 'z' || e.key === 'Z')) {
      if (typeof handler.onCanvasUndo === 'function') {
        handler.onCanvasUndo(e);
        e.preventDefault();
        break;
      }
    }
  }
}

function ensureListener() {
  if (!isListenerActive && typeof window !== 'undefined') {
    window.addEventListener('keydown', handleGlobalKeyDown);
    isListenerActive = true;
  }
}

function cleanupListenerIfEmpty() {
  if (handlerStack.length === 0 && isListenerActive && typeof window !== 'undefined') {
    window.removeEventListener('keydown', handleGlobalKeyDown);
    isListenerActive = false;
  }
}

/**
 * Daftarkan penangan shortcut keyboard
 * @param {Object} handlers
 * @param {Function} [handlers.onEsc] - Mengembalikan true/false atau void
 * @param {Function} [handlers.onQuizOption] - Menerima nomor opsi 1, 2, 3, atau 4
 * @param {Function} [handlers.onAudioPlay] - Penangan tombol Space
 * @param {Function} [handlers.onCanvasUndo] - Penangan tombol Ctrl+Z / Cmd+Z
 * @returns {Function} Fungsi unregister untuk membersihkan pendaftaran
 */
export function registerShortcutHandler(handlers) {
  if (!handlers || typeof handlers !== 'object') return () => {};

  handlerStack.push(handlers);
  ensureListener();

  return () => {
    const idx = handlerStack.indexOf(handlers);
    if (idx !== -1) {
      handlerStack.splice(idx, 1);
    }
    cleanupListenerIfEmpty();
  };
}

/**
 * Inisialisasi shortcut keyboard (alias untuk kemudahan integrasi)
 */
export function initKeyboardShortcuts(actions) {
  return registerShortcutHandler(actions);
}

/**
 * Reset internal handler stack (khusus keperluan test runner)
 */
export function _resetHandlerStackForTesting() {
  handlerStack.length = 0;
  cleanupListenerIfEmpty();
}

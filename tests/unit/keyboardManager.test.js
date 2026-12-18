// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  registerShortcutHandler,
  initKeyboardShortcuts,
  isInputField,
  _resetHandlerStackForTesting
} from '../../src/utils/keyboardManager';
import fs from 'fs';
import path from 'path';

describe('Unit Test: keyboardManager Utility', () => {
  beforeEach(() => {
    _resetHandlerStackForTesting();
    vi.clearAllMocks();
  });

  afterEach(() => {
    _resetHandlerStackForTesting();
  });

  // 1. Pendaftaran dan Pembersihan Handler
  describe('Registration & Cleanup', () => {
    it('registers a handler and unregisters it cleanly on cleanup call', () => {
      const onEsc = vi.fn();
      const unregister = registerShortcutHandler({ onEsc });

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(onEsc).toHaveBeenCalledTimes(1);

      unregister();
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(onEsc).toHaveBeenCalledTimes(1);
    });

    it('handles multiple stacked handlers in LIFO order', () => {
      const order = [];
      const unregister1 = registerShortcutHandler({
        onEsc: () => { order.push('first'); return true; }
      });
      const unregister2 = registerShortcutHandler({
        onEsc: () => { order.push('second'); return true; }
      });

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(order).toEqual(['second']);

      unregister2();
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(order).toEqual(['second', 'first']);

      unregister1();
    });

    it('works with initKeyboardShortcuts alias', () => {
      const onEsc = vi.fn();
      const unregister = initKeyboardShortcuts({ onEsc });

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(onEsc).toHaveBeenCalledTimes(1);

      unregister();
    });

    it('gracefully handles non-object handler registration', () => {
      const unregister = registerShortcutHandler(null);
      expect(typeof unregister).toBe('function');
      unregister();
    });
  });

  // 2. Tombol Escape
  describe('Escape Key Handling', () => {
    it('ignores repeat Escape events to prevent multiple triggers', () => {
      const onEsc = vi.fn();
      registerShortcutHandler({ onEsc });

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true }));
      expect(onEsc).not.toHaveBeenCalled();
    });

    it('allows lower handler in stack to execute if upper handler returns false', () => {
      const order = [];
      registerShortcutHandler({
        onEsc: () => { order.push('lower'); return true; }
      });
      registerShortcutHandler({
        onEsc: () => { order.push('upper'); return false; }
      });

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(order).toEqual(['upper', 'lower']);
    });
  });

  // 3. Opsi Kuis 1-4
  describe('Quiz Option Keys (1-4)', () => {
    it('triggers onQuizOption with integer 1, 2, 3, or 4', () => {
      const onQuizOption = vi.fn();
      registerShortcutHandler({ onQuizOption });

      ['1', '2', '3', '4'].forEach((k, idx) => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
        expect(onQuizOption).toHaveBeenLastCalledWith(idx + 1, expect.any(Object));
      });
      expect(onQuizOption).toHaveBeenCalledTimes(4);
    });

    it('rejects modified keys such as Shift+1, Ctrl+1, or Alt+1', () => {
      const onQuizOption = vi.fn();
      registerShortcutHandler({ onQuizOption });

      window.dispatchEvent(new KeyboardEvent('keydown', { key: '1', shiftKey: true, bubbles: true }));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '1', ctrlKey: true, bubbles: true }));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '1', altKey: true, bubbles: true }));

      expect(onQuizOption).not.toHaveBeenCalled();
    });

    it('ignores non-target numbers like 5, 0, or letters', () => {
      const onQuizOption = vi.fn();
      registerShortcutHandler({ onQuizOption });

      window.dispatchEvent(new KeyboardEvent('keydown', { key: '5', bubbles: true }));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: '0', bubbles: true }));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));

      expect(onQuizOption).not.toHaveBeenCalled();
    });
  });

  // 4. Tombol Space untuk Pemutaran Audio
  describe('Space Key Audio Playback', () => {
    it('triggers onAudioPlay and prevents default page scroll', () => {
      const onAudioPlay = vi.fn();
      registerShortcutHandler({ onAudioPlay });

      const event = new KeyboardEvent('keydown', { key: ' ', cancelable: true, bubbles: true });
      const preventSpy = vi.spyOn(event, 'preventDefault');
      window.dispatchEvent(event);

      expect(onAudioPlay).toHaveBeenCalledTimes(1);
      expect(preventSpy).toHaveBeenCalled();
    });

    it('triggers onAudioPlay when event.code is Space', () => {
      const onAudioPlay = vi.fn();
      registerShortcutHandler({ onAudioPlay });

      const event = new KeyboardEvent('keydown', { key: 'Spacebar', code: 'Space', cancelable: true, bubbles: true });
      window.dispatchEvent(event);

      expect(onAudioPlay).toHaveBeenCalledTimes(1);
    });

    it('rejects Ctrl+Space or Alt+Space', () => {
      const onAudioPlay = vi.fn();
      registerShortcutHandler({ onAudioPlay });

      window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', ctrlKey: true, bubbles: true }));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', altKey: true, bubbles: true }));

      expect(onAudioPlay).not.toHaveBeenCalled();
    });
  });

  // 5. Pembatalan Goresan Kanvas (Ctrl+Z / Cmd+Z)
  describe('Canvas Undo Shortcut (Ctrl+Z / Cmd+Z)', () => {
    it('triggers onCanvasUndo on Ctrl+Z and prevents default undo', () => {
      const onCanvasUndo = vi.fn();
      registerShortcutHandler({ onCanvasUndo });

      const event = new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, cancelable: true, bubbles: true });
      const preventSpy = vi.spyOn(event, 'preventDefault');
      window.dispatchEvent(event);

      expect(onCanvasUndo).toHaveBeenCalledTimes(1);
      expect(preventSpy).toHaveBeenCalled();
    });

    it('triggers onCanvasUndo on Cmd+Z (metaKey on macOS)', () => {
      const onCanvasUndo = vi.fn();
      registerShortcutHandler({ onCanvasUndo });

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', metaKey: true, cancelable: true, bubbles: true }));
      expect(onCanvasUndo).toHaveBeenCalledTimes(1);
    });

    it('rejects Alt+Z and Ctrl+Shift+Z', () => {
      const onCanvasUndo = vi.fn();
      registerShortcutHandler({ onCanvasUndo });

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', altKey: true, ctrlKey: false, bubbles: true }));
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, shiftKey: true, bubbles: true }));

      expect(onCanvasUndo).not.toHaveBeenCalled();
    });
  });

  // 6. Strict Input Field Guard
  describe('Strict Input Field Guard', () => {
    it('identifies INPUT, TEXTAREA, SELECT, and isContentEditable elements accurately', () => {
      const input = document.createElement('input');
      const textarea = document.createElement('textarea');
      const select = document.createElement('select');
      const editableDiv = document.createElement('div');
      editableDiv.contentEditable = 'true';
      const plainDiv = document.createElement('div');

      expect(isInputField(input)).toBe(true);
      expect(isInputField(textarea)).toBe(true);
      expect(isInputField(select)).toBe(true);
      expect(isInputField(editableDiv)).toBe(true);
      expect(isInputField(plainDiv)).toBe(false);
      expect(isInputField(null)).toBe(false);
      expect(isInputField(undefined)).toBe(false);
    });

    it('blocks all shortcuts when event target is an input field', () => {
      const onEsc = vi.fn();
      const onQuizOption = vi.fn();
      const onAudioPlay = vi.fn();
      const onCanvasUndo = vi.fn();

      registerShortcutHandler({ onEsc, onQuizOption, onAudioPlay, onCanvasUndo });

      const input = document.createElement('input');
      document.body.appendChild(input);

      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      input.dispatchEvent(new KeyboardEvent('keydown', { key: '1', bubbles: true }));
      input.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
      input.dispatchEvent(new KeyboardEvent('keydown', { key: 'z', ctrlKey: true, bubbles: true }));

      expect(onEsc).not.toHaveBeenCalled();
      expect(onQuizOption).not.toHaveBeenCalled();
      expect(onAudioPlay).not.toHaveBeenCalled();
      expect(onCanvasUndo).not.toHaveBeenCalled();

      document.body.removeChild(input);
    });
  });

  // 7. Antislop & Code Hygiene
  describe('Antislop Verification', () => {
    it('contains zero em dashes in keyboard manager implementation', () => {
      const filePath = path.resolve(process.cwd(), 'src/utils/keyboardManager.js');
      if (fs.existsSync(filePath)) {
        const content = fs.readFileSync(filePath, 'utf-8');
        expect(content).not.toMatch(/[\u2014\u2013]/);
      }
    });
  });
});

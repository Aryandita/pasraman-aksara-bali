// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Capacitor } from '@capacitor/core';
import { Haptics } from '@capacitor/haptics';
import {
  triggerHaptic,
  isHapticsAvailable,
  createBackStateMachine,
  initBackButtonHandler
} from '../../src/utils/nativeMobile';
import ExitConfirmModal from '../../src/components/ExitConfirmModal';
import { _resetHandlerStackForTesting } from '../../src/utils/keyboardManager';
import fs from 'fs';
import path from 'path';

vi.mock('@capacitor/haptics', () => {
  return {
    Haptics: {
      impact: vi.fn(),
      notification: vi.fn(),
      vibrate: vi.fn(),
      selectionStart: vi.fn(),
      selectionChanged: vi.fn(),
      selectionEnd: vi.fn()
    },
    ImpactStyle: {
      Heavy: 'HEAVY',
      Medium: 'MEDIUM',
      Light: 'LIGHT'
    },
    NotificationType: {
      Success: 'SUCCESS',
      Warning: 'WARNING',
      Error: 'ERROR'
    }
  };
});

vi.mock('@capacitor/app', () => {
  return {
    App: {
      addListener: vi.fn(),
      exitApp: vi.fn()
    }
  };
});

describe('Unit Test: nativeMobile Utility & Exit Modal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    _resetHandlerStackForTesting();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    _resetHandlerStackForTesting();
  });

  // Suite 1: Capacitor Haptics Integration & Runtime Fallback
  describe('Suite 1: Capacitor Haptics Integration & Runtime Fallback', () => {
    it('returns resolved promise (no-op) on Web/Electron when native haptics is unavailable', async () => {
      vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(false);
      vi.spyOn(Capacitor, 'isPluginAvailable').mockReturnValue(false);

      const impactSpy = vi.spyOn(Haptics, 'impact');
      const notifSpy = vi.spyOn(Haptics, 'notification');

      expect(isHapticsAvailable()).toBe(false);

      const result = await triggerHaptic('stroke');
      expect(result).toBeUndefined();
      expect(impactSpy).not.toHaveBeenCalled();
      expect(notifSpy).not.toHaveBeenCalled();
    });

    it('detects plugin availability on native mobile platform', () => {
      vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
      vi.spyOn(Capacitor, 'isPluginAvailable').mockReturnValue(true);

      expect(isHapticsAvailable()).toBe(true);
    });

    it('triggers light impact on stroke interaction', async () => {
      vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
      vi.spyOn(Capacitor, 'isPluginAvailable').mockReturnValue(true);
      const impactSpy = vi.spyOn(Haptics, 'impact').mockResolvedValue();

      await triggerHaptic('stroke');
      expect(impactSpy).toHaveBeenCalledWith({ style: 'LIGHT' });
    });

    it('triggers medium impact on button click', async () => {
      vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
      vi.spyOn(Capacitor, 'isPluginAvailable').mockReturnValue(true);
      const impactSpy = vi.spyOn(Haptics, 'impact').mockResolvedValue();

      await triggerHaptic('button');
      expect(impactSpy).toHaveBeenCalledWith({ style: 'MEDIUM' });
    });

    it('triggers notification success on quiz_success', async () => {
      vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
      vi.spyOn(Capacitor, 'isPluginAvailable').mockReturnValue(true);
      const notifSpy = vi.spyOn(Haptics, 'notification').mockResolvedValue();

      await triggerHaptic('quiz_success');
      expect(notifSpy).toHaveBeenCalledWith({ type: 'SUCCESS' });
    });

    it('triggers notification error on quiz_error', async () => {
      vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
      vi.spyOn(Capacitor, 'isPluginAvailable').mockReturnValue(true);
      const notifSpy = vi.spyOn(Haptics, 'notification').mockResolvedValue();

      await triggerHaptic('quiz_error');
      expect(notifSpy).toHaveBeenCalledWith({ type: 'ERROR' });
    });

    it('defaults gracefully to light impact on unknown type', async () => {
      vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
      vi.spyOn(Capacitor, 'isPluginAvailable').mockReturnValue(true);
      const impactSpy = vi.spyOn(Haptics, 'impact').mockResolvedValue();

      await triggerHaptic('unknown_action');
      expect(impactSpy).toHaveBeenCalledWith({ style: 'LIGHT' });
    });

    it('handles plugin error without throwing or unhandled rejections', async () => {
      vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
      vi.spyOn(Capacitor, 'isPluginAvailable').mockReturnValue(true);
      vi.spyOn(Haptics, 'impact').mockRejectedValue(new Error('Hardware motor unavailable'));

      await expect(triggerHaptic('stroke')).resolves.toBeUndefined();
    });

    it('handles rapid successive calls without errors', async () => {
      vi.spyOn(Capacitor, 'isNativePlatform').mockReturnValue(true);
      vi.spyOn(Capacitor, 'isPluginAvailable').mockReturnValue(true);
      const impactSpy = vi.spyOn(Haptics, 'impact').mockResolvedValue();

      await Promise.all([
        triggerHaptic('stroke'),
        triggerHaptic('stroke'),
        triggerHaptic('button')
      ]);

      expect(impactSpy).toHaveBeenCalledTimes(3);
    });
  });

  // Suite 2: Back Button State Machine - Level 1: Modals
  describe('Suite 2: Back Button State Machine - Level 1: Modals', () => {
    it('closes active modal when one modal is open and returns handled true', () => {
      const closeModal = vi.fn().mockReturnValue('aksara_detail');
      const sm = createBackStateMachine({
        getModals: () => ['aksara_detail'],
        closeModal,
        getCurrentTab: () => 'home'
      });

      const res = sm.handleBackPress(1000);
      expect(res.handled).toBe(true);
      expect(res.action).toBe('CLOSE_MODAL');
      expect(res.closedModal).toBe('aksara_detail');
      expect(closeModal).toHaveBeenCalledTimes(1);
    });

    it('unwinds nested modals in LIFO sequence', () => {
      const stack = ['aksara_detail', 'beginner_guide', 'mascot'];
      const sm = createBackStateMachine({
        modals: stack
      });

      const res1 = sm.handleBackPress(1000);
      expect(res1.action).toBe('CLOSE_MODAL');
      expect(res1.closedModal).toBe('mascot');

      const res2 = sm.handleBackPress(1100);
      expect(res2.action).toBe('CLOSE_MODAL');
      expect(res2.closedModal).toBe('beginner_guide');

      const res3 = sm.handleBackPress(1200);
      expect(res3.action).toBe('CLOSE_MODAL');
      expect(res3.closedModal).toBe('aksara_detail');

      expect(sm.getModalStack()).toEqual([]);
    });
  });

  // Suite 3: Back Button State Machine - Level 2: Tab Navigation
  describe('Suite 3: Back Button State Machine - Level 2: Tab Navigation', () => {
    const tabs = ['learn', 'draw', 'quiz', 'profile'];

    tabs.forEach(fromTab => {
      it(`navigates from "${fromTab}" tab back to "home" tab`, () => {
        const navigateHome = vi.fn();
        const sm = createBackStateMachine({
          getModals: () => [],
          getCurrentTab: () => fromTab,
          navigateHome
        });

        const res = sm.handleBackPress(1000);
        expect(res.handled).toBe(true);
        expect(res.action).toBe('NAVIGATE_HOME');
        expect(res.fromTab).toBe(fromTab);
        expect(navigateHome).toHaveBeenCalledTimes(1);
      });
    });

    it('updates current tab state when using internal tab management', () => {
      const sm = createBackStateMachine({
        activeTab: 'draw'
      });

      expect(sm.getCurrentTab()).toBe('draw');
      const res = sm.handleBackPress(1000);
      expect(res.action).toBe('NAVIGATE_HOME');
      expect(sm.getCurrentTab()).toBe('home');
    });
  });

  // Suite 4: Back Button State Machine - Level 3: Exit Confirmation & Timing
  describe('Suite 4: Back Button State Machine - Level 3: Exit Confirmation & Timing', () => {
    it('first tap on home tab triggers CONFIRM_EXIT_SHOWN with 2000ms window', () => {
      const showExitConfirm = vi.fn();
      const exitApp = vi.fn();
      const sm = createBackStateMachine({
        getModals: () => [],
        getCurrentTab: () => 'home',
        showExitConfirm,
        exitApp,
        timeoutMs: 2000
      });

      const res = sm.handleBackPress(1000);
      expect(res.handled).toBe(true);
      expect(res.action).toBe('CONFIRM_EXIT_SHOWN');
      expect(res.timeoutMs).toBe(2000);
      expect(showExitConfirm).toHaveBeenCalledTimes(1);
      expect(exitApp).not.toHaveBeenCalled();
      expect(sm.isExitConfirmOpen()).toBe(true);
      expect(sm.getLastHomeBackPress()).toBe(1000);
    });

    it('second tap within 2000ms triggers EXIT_APP and calls exitApp()', () => {
      const showExitConfirm = vi.fn();
      const exitApp = vi.fn();
      const sm = createBackStateMachine({
        getModals: () => [],
        getCurrentTab: () => 'home',
        showExitConfirm,
        exitApp,
        timeoutMs: 2000
      });

      sm.handleBackPress(1000);
      const res = sm.handleBackPress(1800); // 800ms difference

      expect(res.handled).toBe(true);
      expect(res.action).toBe('EXIT_APP');
      expect(exitApp).toHaveBeenCalledTimes(1);
      expect(sm.isExitConfirmOpen()).toBe(false);
      expect(sm.getLastHomeBackPress()).toBe(0);
    });

    it('second tap at exactly 2000ms boundary triggers EXIT_APP', () => {
      const exitApp = vi.fn();
      const sm = createBackStateMachine({
        getModals: () => [],
        getCurrentTab: () => 'home',
        exitApp,
        timeoutMs: 2000
      });

      sm.handleBackPress(1000);
      const res = sm.handleBackPress(3000); // exactly 2000ms difference

      expect(res.action).toBe('EXIT_APP');
      expect(exitApp).toHaveBeenCalledTimes(1);
    });

    it('second tap after >2000ms resets exit countdown without exiting', () => {
      const exitApp = vi.fn();
      const showExitConfirm = vi.fn();
      const sm = createBackStateMachine({
        getModals: () => [],
        getCurrentTab: () => 'home',
        showExitConfirm,
        exitApp,
        timeoutMs: 2000
      });

      sm.handleBackPress(1000);
      const res = sm.handleBackPress(3500); // 2500ms difference (expired)

      expect(res.action).toBe('CONFIRM_EXIT_SHOWN');
      expect(exitApp).not.toHaveBeenCalled();
      expect(sm.getLastHomeBackPress()).toBe(3500);
      expect(sm.isExitConfirmOpen()).toBe(true);
    });

    it('clock skew protection: negative dt does not exit and resets countdown', () => {
      const exitApp = vi.fn();
      const showExitConfirm = vi.fn();
      const sm = createBackStateMachine({
        getModals: () => [],
        getCurrentTab: () => 'home',
        showExitConfirm,
        exitApp,
        timeoutMs: 2000
      });

      sm.handleBackPress(5000);
      // System clock adjusted backwards:
      const res = sm.handleBackPress(4000); // dt = -1000ms

      expect(res.action).toBe('CONFIRM_EXIT_SHOWN');
      expect(exitApp).not.toHaveBeenCalled();
      expect(sm.getLastHomeBackPress()).toBe(4000);
    });

    it('resetExitState clears pending confirmation and timestamp', () => {
      const sm = createBackStateMachine({
        getModals: () => [],
        getCurrentTab: () => 'home'
      });

      sm.handleBackPress(1000);
      expect(sm.isExitConfirmOpen()).toBe(true);
      expect(sm.getLastHomeBackPress()).toBe(1000);

      sm.resetExitState();
      expect(sm.isExitConfirmOpen()).toBe(false);
      expect(sm.getLastHomeBackPress()).toBe(0);
    });

    it('switching tabs clears exit confirmation state', () => {
      const sm = createBackStateMachine({
        activeTab: 'home'
      });

      sm.handleBackPress(1000);
      expect(sm.isExitConfirmOpen()).toBe(true);

      sm.setTab('learn');
      expect(sm.isExitConfirmOpen()).toBe(false);
      expect(sm.getLastHomeBackPress()).toBe(0);
    });
  });

  // Suite 5: ExitConfirmModal Component
  describe('Suite 5: ExitConfirmModal Component', () => {
    it('renders dialog when isOpen is true', () => {
      render(React.createElement(ExitConfirmModal, { isOpen: true, onConfirm: vi.fn(), onCancel: vi.fn() }));

      expect(screen.getByText('Mewali Masukap?')).toBeInTheDocument();
      expect(screen.getByText('Durusang Medal')).toBeInTheDocument();
      expect(screen.getByText('Kantun Malajah')).toBeInTheDocument();
      expect(screen.getByText('Matur suksma sampun nelebang Sastra Bali.')).toBeInTheDocument();
    });

    it('does not render when isOpen is false', () => {
      render(React.createElement(ExitConfirmModal, { isOpen: false, onConfirm: vi.fn(), onCancel: vi.fn() }));

      expect(screen.queryByText('Mewali Masukap?')).not.toBeInTheDocument();
    });

    it('clicking "Durusang Medal" fires onConfirm', () => {
      const onConfirm = vi.fn();
      render(React.createElement(ExitConfirmModal, { isOpen: true, onConfirm, onCancel: vi.fn() }));

      fireEvent.click(screen.getByText('Durusang Medal'));
      expect(onConfirm).toHaveBeenCalledTimes(1);
    });

    it('clicking "Kantun Malajah" fires onCancel', () => {
      const onCancel = vi.fn();
      render(React.createElement(ExitConfirmModal, { isOpen: true, onConfirm: vi.fn(), onCancel }));

      fireEvent.click(screen.getByText('Kantun Malajah'));
      expect(onCancel).toHaveBeenCalledTimes(1);
    });

    it('clicking backdrop fires onCancel', () => {
      const onCancel = vi.fn();
      const { container } = render(React.createElement(ExitConfirmModal, { isOpen: true, onConfirm: vi.fn(), onCancel }));

      const backdrop = container.querySelector('.modal-backdrop');
      fireEvent.click(backdrop);
      expect(onCancel).toHaveBeenCalledTimes(1);
    });

    it('pressing Escape key triggers onCancel', () => {
      const onCancel = vi.fn();
      render(React.createElement(ExitConfirmModal, { isOpen: true, onConfirm: vi.fn(), onCancel }));

      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(onCancel).toHaveBeenCalledTimes(1);
    });

    it('verifies zero em dashes in ExitConfirmModal source file', () => {
      const modalPath = path.resolve(process.cwd(), 'src/components/ExitConfirmModal.jsx');
      if (fs.existsSync(modalPath)) {
        const content = fs.readFileSync(modalPath, 'utf-8');
        expect(content).not.toMatch(/[\u2014\u2013]/);
      }
    });

    it('verifies zero em dashes in nativeMobile utility source file', () => {
      const utilPath = path.resolve(process.cwd(), 'src/utils/nativeMobile.js');
      if (fs.existsSync(utilPath)) {
        const content = fs.readFileSync(utilPath, 'utf-8');
        expect(content).not.toMatch(/[\u2014\u2013]/);
      }
    });
  });
});

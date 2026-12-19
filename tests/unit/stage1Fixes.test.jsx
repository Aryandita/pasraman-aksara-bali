// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';

const { mockApps, mockInitializeApp, mockDeleteApp } = vi.hoisted(() => {
  const apps = [];
  const initializeApp = vi.fn((config, name = '[DEFAULT]') => {
    const app = { name, options: config };
    apps.push(app);
    return app;
  });
  const deleteApp = vi.fn(async (app) => {
    const idx = apps.indexOf(app);
    if (idx !== -1) apps.splice(idx, 1);
  });
  return { mockApps: apps, mockInitializeApp: initializeApp, mockDeleteApp: deleteApp };
});

vi.mock('firebase/app', () => ({
  initializeApp: mockInitializeApp,
  getApps: () => [...mockApps],
  deleteApp: mockDeleteApp
}));

vi.mock('firebase/auth', () => ({
  getAuth: vi.fn((app) => ({ app })),
  GoogleAuthProvider: vi.fn(),
  signInWithPopup: vi.fn(),
  signInWithCredential: vi.fn(),
  signInWithEmailAndPassword: vi.fn(),
  createUserWithEmailAndPassword: vi.fn(),
  signOut: vi.fn(),
  updateProfile: vi.fn(),
  deleteUser: vi.fn()
}));

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn((app) => ({ app })),
  doc: vi.fn(),
  setDoc: vi.fn(),
  getDoc: vi.fn(),
  deleteDoc: vi.fn()
}));

import PrivacyPolicyModal from '../../src/components/PrivacyPolicyModal';
import FirebaseConfigModal from '../../src/components/FirebaseConfigModal';
import App from '../../src/App';
import { sound } from '../../src/utils/audio';
import { _resetHandlerStackForTesting } from '../../src/utils/keyboardManager';
import { getFirebaseInstances, saveCustomFirebaseConfig } from '../../src/utils/firebase';

describe('Stage 1 Fixes: Modal Escape Key Handling', () => {
  beforeEach(() => {
    _resetHandlerStackForTesting();
    localStorage.clear();
  });

  afterEach(() => {
    _resetHandlerStackForTesting();
  });

  it('closes PrivacyPolicyModal when Escape key is pressed', () => {
    const onClose = vi.fn();
    render(<PrivacyPolicyModal onClose={onClose} />);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes FirebaseConfigModal when Escape key is pressed', () => {
    const onClose = vi.fn();
    render(<FirebaseConfigModal onClose={onClose} />);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('Stage 1 Fixes: Firebase Runtime Re-initialization', () => {
  beforeEach(() => {
    localStorage.clear();
    mockApps.length = 0;
    vi.clearAllMocks();
    saveCustomFirebaseConfig(null);
  });

  it('deletes the previous app and initializes a new app when custom config changes', async () => {
    saveCustomFirebaseConfig({
      apiKey: 'AIzaSyFirstValidKey12345',
      projectId: 'project-one',
      appId: 'app-1'
    });
    const first = getFirebaseInstances();
    expect(first.isReady).toBe(true);
    expect(mockInitializeApp).toHaveBeenCalledTimes(1);

    saveCustomFirebaseConfig({
      apiKey: 'AIzaSySecondValidKey67890',
      projectId: 'project-two',
      appId: 'app-2'
    });
    const second = getFirebaseInstances();
    expect(second.isReady).toBe(true);
    expect(second.app).not.toBe(first.app);
    expect(second.app.options.projectId).toBe('project-two');
    expect(mockDeleteApp).toHaveBeenCalledWith(first.app);
    expect(mockInitializeApp).toHaveBeenCalledTimes(2);
  });
});

describe('Stage 1 Fixes: Async BGM Toggle Synchronization', () => {
  beforeEach(() => {
    _resetHandlerStackForTesting();
    localStorage.clear();
    window.scrollTo = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    _resetHandlerStackForTesting();
  });

  it('awaits sound.toggleBgm() and keeps UI state synchronized on start and stop', async () => {
    let playing = false;
    vi.spyOn(sound, 'toggleBgm').mockImplementation(async () => {
      playing = !playing;
      return playing;
    });
    vi.spyOn(sound, 'speakMascot').mockImplementation(() => {});

    render(<App />);

    const bgmBtn = document.getElementById('btn-toggle-bgm');
    expect(bgmBtn).toBeInTheDocument();
    expect(bgmBtn).toHaveTextContent('🔇');
    expect(bgmBtn).not.toHaveClass('playing');

    fireEvent.click(bgmBtn);
    await waitFor(() => {
      expect(bgmBtn).toHaveTextContent('🎵');
      expect(bgmBtn).toHaveClass('playing');
      expect(screen.getByRole('alert')).toHaveTextContent('Tabuh Rindik Pasraman Kaputar');
    });

    fireEvent.click(bgmBtn);
    await waitFor(() => {
      expect(bgmBtn).toHaveTextContent('🔇');
      expect(bgmBtn).not.toHaveClass('playing');
      expect(screen.getByRole('alert')).toHaveTextContent('Tabuh Rindik Karerenang');
    });
  });
});

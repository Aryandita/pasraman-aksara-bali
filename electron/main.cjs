const { app, BrowserWindow, shell } = require('electron');
const fs = require('fs');
const path = require('path');

let mainWindow = null;

function resolveWindowIcon() {
  const iconCandidates = [
    path.join(__dirname, '../dist/icon.ico'),
    path.join(__dirname, '../dist/app-icon.png'),
    path.join(__dirname, '../public/icon.ico'),
    path.join(__dirname, '../public/app-icon.png')
  ];
  return iconCandidates.find((p) => fs.existsSync(p));
}

function createWindow() {
  const windowIconPath = resolveWindowIcon();
  mainWindow = new BrowserWindow({
    width: 1240,
    height: 840,
    minWidth: 880,
    minHeight: 640,
    title: 'Pasraman Aksara Bali — Malajah Nyurat & Sastra Lontar',
    ...(windowIconPath ? { icon: windowIconPath } : {}),
    backgroundColor: '#1A0F0A',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  // Muat berkas hasil build Vite
  const indexPath = path.join(__dirname, '../dist/index.html');
  mainWindow.loadFile(indexPath).catch((err) => {
    console.error('[Electron] Gagal memuat index.html:', err);
  });

  // Buka tautan eksternal di browser default sistem
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https:') || url.startsWith('http:')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Batasi single-instance lock
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) {
        createWindow();
      }
    });
  });
}

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

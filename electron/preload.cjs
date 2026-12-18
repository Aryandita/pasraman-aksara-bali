const { contextBridge } = require('electron');

// Ekspos API platform yang aman untuk frontend React
contextBridge.exposeInMainWorld('electronPlatform', {
  isElectron: true,
  platform: process.platform,
  versions: {
    node: process.versions.node,
    chrome: process.versions.chrome,
    electron: process.versions.electron
  }
});

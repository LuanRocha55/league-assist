const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  launchOverlay: () => {
    ipcRenderer.send('launch-overlay');
  },
});
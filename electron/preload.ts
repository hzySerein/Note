import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('electronAPI', {
  minimize: () => ipcRenderer.send('window-minimize'),
  close: () => ipcRenderer.send('window-close'),
  toggleTop: () => ipcRenderer.send('window-toggle-top'),
  setMiniMode: (isMini: boolean) => ipcRenderer.send('set-mini-mode', isMini),
  setOnTop: (isOnTop: boolean) => ipcRenderer.send('set-on-top', isOnTop)
})

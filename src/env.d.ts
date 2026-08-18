/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

interface ElectronAPI {
  minimize: () => void
  close: () => void
  toggleTop: () => void
  setMiniMode: (isMini: boolean) => void
  setOnTop: (isOnTop: boolean) => void
}

declare global {
  interface Window {
    electronAPI: ElectronAPI
  }
}

export {}

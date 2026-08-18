import { app, BrowserWindow, globalShortcut, ipcMain, nativeImage, Tray, Menu } from 'electron'
import { join } from 'path'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'

let mainWindow: BrowserWindow | null = null
let tray: Tray | null = null

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 640,
    minWidth: 800,
    minHeight: 600,
    show: false,
    frame: false,
    titleBarStyle: 'hidden',
    transparent: false,
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow?.show()
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../dist/index.html'))
  }
}

function createTray(): void {
  const iconPath = is.dev 
    ? join(__dirname, '../build/icon.png')
    : join(process.resourcesPath, 'icon.png')
  const icon = nativeImage.createFromPath(iconPath)
  tray = new Tray(icon.resize({ width: 16, height: 16 }))
  
  const contextMenu = Menu.buildFromTemplate([
    { label: '显示窗口', click: () => mainWindow?.show() },
    { type: 'separator' },
    { label: '退出', click: () => app.quit() }
  ])
  
  tray.setToolTip('便签')
  tray.setContextMenu(contextMenu)
  
  tray.on('click', () => {
    mainWindow?.show()
    mainWindow?.focus()
  })
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.stickynote.app')

  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })

  createWindow()
  createTray()

  globalShortcut.register('CommandOrControl+Shift+N', () => {
    if (mainWindow?.isVisible()) {
      mainWindow.hide()
    } else {
      mainWindow?.show()
      mainWindow?.focus()
    }
  })

  ipcMain.on('window-minimize', () => mainWindow?.minimize())
  ipcMain.on('window-close', () => mainWindow?.hide())
  ipcMain.on('window-toggle-top', () => {
    const isTop = mainWindow?.isAlwaysOnTop()
    mainWindow?.setAlwaysOnTop(!isTop)
  })

  ipcMain.on('set-mini-mode', (_, isMini: boolean) => {
    if (!mainWindow) return
    
    if (isMini) {
      mainWindow.setAlwaysOnTop(true)
      mainWindow.setSize(400, 280)
      mainWindow.setMinimumSize(350, 200)
      mainWindow.setMaximumSize(600, 350)
      mainWindow.setResizable(true)
    } else {
      mainWindow.setAlwaysOnTop(false)
      mainWindow.setSize(900, 640)
      mainWindow.setMinimumSize(800, 600)
      mainWindow.setMaximumSize(1920, 1080)
      mainWindow.setResizable(true)
    }
    
    mainWindow.center()
  })

  ipcMain.on('set-on-top', (_, isOnTop: boolean) => {
    mainWindow?.setAlwaysOnTop(isOnTop)
  })

  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('will-quit', () => {
  globalShortcut.unregisterAll()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

/**
 * fix-icons-after-pack.js - electron-builder afterPack 钩子
 * 在 electron-builder 打包后、NSIS 打包前，修补 unpacked exe 图标
 */
const path = require('path')
const fs = require('fs')
const { execSync } = require('child_process')

const RCEdit = path.join(__dirname, '..', 'node_modules', 'rcedit', 'bin', 'rcedit-x64.exe')
const ICO_PATH = path.join(__dirname, '..', 'build', 'icon.ico')

exports.default = async function(context) {
  const { appOutDir } = context

  if (!fs.existsSync(RCEdit)) {
    console.warn('rcedit-x64.exe not found, skipping icon fix')
    return
  }

  if (!fs.existsSync(ICO_PATH)) {
    console.warn('icon.ico not found, skipping icon fix')
    return
  }

  console.log(`Fixing exe icons in: ${appOutDir}`)

  const exeFiles = fs.readdirSync(appOutDir).filter(f => f.endsWith('.exe'))
  for (const exe of exeFiles) {
    const exePath = path.join(appOutDir, exe)
    console.log(`  Fixing: ${exe}`)
    try {
      execSync(`"${RCEdit}" "${exePath}" --set-icon "${ICO_PATH}"`, { stdio: 'pipe' })
      console.log(`    OK`)
    } catch (err) {
      console.warn(`    Skipped: ${err.message}`)
    }
  }
}

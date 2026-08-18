const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const rceditPath = path.join(__dirname, 'node_modules/rcedit/bin/rcedit-x64.exe');
const iconPath = path.join(__dirname, 'build/icon.ico');
const unpackedDir = path.join(__dirname, 'release/win-unpacked');

console.log('=== Fixing exe icons ===\n');

if (!fs.existsSync(rceditPath)) {
  console.error('rcedit not found');
  process.exit(1);
}

if (!fs.existsSync(unpackedDir)) {
  console.error('win-unpacked directory not found');
  process.exit(1);
}

const files = fs.readdirSync(unpackedDir).filter(f => f.endsWith('.exe'));

files.forEach(file => {
  const exePath = path.join(unpackedDir, file);
  console.log(`Fixing: ${file}`);
  
  try {
    execSync(`"${rceditPath}" "${exePath}" --set-icon "${iconPath}" --set-version-string FileDescription "便签" --set-version-string ProductName "便签"`, {
      stdio: 'pipe'
    });
    console.log(`  ✓ Icon fixed`);
  } catch (err) {
    console.log(`  ✗ Failed: ${err.message}`);
  }
});

console.log('\n=== Done ===');
console.log('\nNow run: npx electron-builder --win --prepackaged release/win-unpacked');

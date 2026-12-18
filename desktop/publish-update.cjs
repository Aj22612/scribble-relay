// Copies the desktop app code into desktop/update/ and writes manifest.json with each file's SHA-256.
// Run after changing main.js / signin.html / offline.html / preload.js, then bump version.json first.
// Installed apps (1.0.1+) download it on their next launch. Usage: node desktop/publish-update.cjs "What changed"
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const src = __dirname, out = path.join(__dirname, 'update');
const files = ['main.js', 'preload.js', 'signin.html', 'offline.html', 'version.json', 'icon.ico'];
const code = JSON.parse(fs.readFileSync(path.join(src, 'version.json'), 'utf8')).code;
fs.mkdirSync(out, { recursive: true });
const sums = {};
for (const f of files) { const b = fs.readFileSync(path.join(src, f)); fs.writeFileSync(path.join(out, f), b); sums[f] = crypto.createHash('sha256').update(b).digest('hex'); }
const manifest = { code, minShell: '1.0.1', notes: process.argv[2] || '', files: sums };
fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
console.log('desktop update', code, Object.keys(sums).length, 'files');

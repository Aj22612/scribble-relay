// Squad Arcade desktop loader. Starts the newest verified copy of the app code:
// either the one in this install, or a newer one main.js downloaded from squadarcade.net.
// If a downloaded copy fails to start twice, it falls back to the installed copy.
const { app } = require('electron');
const path = require('path'), fs = require('fs');
const newer = (a, b) => { const x = String(a).split('.').map(Number), y = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
let dir = __dirname;
try {
  const bundled = JSON.parse(fs.readFileSync(path.join(__dirname, 'version.json'), 'utf8')).code;
  const store = path.join(app.getPath('userData'), 'app-code');
  const curFile = path.join(store, 'current.json');
  const cur = JSON.parse(fs.readFileSync(curFile, 'utf8'));
  const cand = path.join(store, cur.version);
  if (/^\d+\.\d+\.\d+$/.test(cur.version) && newer(cur.version, bundled) && fs.existsSync(path.join(cand, 'main.js')) && (cur.ok || (cur.tries || 0) < 2)) {
    if (!cur.ok) { cur.tries = (cur.tries || 0) + 1; fs.writeFileSync(curFile, JSON.stringify(cur)); }
    dir = cand;
  }
} catch (e) { /* no downloaded update yet: use the installed copy */ }
global.SQUAD_CODE_DIR = dir;
try {
  require(path.join(dir, 'main.js'));
} catch (e) {
  if (dir === __dirname) throw e;
  // The downloaded copy crashed on start: never use it again, run the installed copy instead.
  try { const f = path.join(app.getPath('userData'), 'app-code', 'current.json'); const c = JSON.parse(fs.readFileSync(f, 'utf8')); c.tries = 99; c.ok = false; fs.writeFileSync(f, JSON.stringify(c)); } catch (x) {}
  global.SQUAD_CODE_DIR = __dirname;
  require(path.join(__dirname, 'main.js'));
}

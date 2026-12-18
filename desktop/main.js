// Squad Arcade for Windows: a desktop window around https://squadarcade.net.
// The games always come live from the site, so site updates show up here without reinstalling.
const { app, BrowserWindow, shell, session, Menu, screen, dialog, net } = require('electron');
const path = require('path');
const fs = require('fs');

const HOME = 'https://squadarcade.net/?app=1';
// Sites allowed inside the app window: the arcade itself and the sign-in pages it uses.
const INSIDE = [/^https:\/\/(www\.)?squadarcade\.net(\/|$)/, /^https:\/\/accounts\.google\.com\//, /^https:\/\/[a-z0-9-]+\.supabase\.co\//, /^file:/];
const inside = url => INSIDE.some(r => r.test(url));

app.setAppUserModelId('net.squadarcade.app');
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!app.requestSingleInstanceLock()) { app.quit(); }

let win;
const stateFile = () => path.join(app.getPath('userData'), 'window.json');
function loadState() {
  try {
    const s = JSON.parse(fs.readFileSync(stateFile(), 'utf8'));
    const area = screen.getDisplayMatching(s).workArea;
    if (s.x >= area.x - 50 && s.y >= area.y - 50 && s.width > 400 && s.height > 300) return s;
  } catch (e) {}
  return { width: 1280, height: 820 };
}
function saveState() {
  if (!win || win.isDestroyed()) return;
  try { fs.writeFileSync(stateFile(), JSON.stringify({ ...win.getNormalBounds(), maximized: win.isMaximized() })); } catch (e) {}
}

function createWindow() {
  const s = loadState();
  win = new BrowserWindow({
    x: s.x, y: s.y, width: s.width, height: s.height, minWidth: 380, minHeight: 560,
    title: 'Squad Arcade', backgroundColor: '#141d38', autoHideMenuBar: true, show: false,
    icon: path.join(__dirname, 'icon.ico'),
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, spellcheck: true }
  });
  if (s.maximized) win.maximize();
  win.once('ready-to-show', () => win.show());
  setTimeout(() => { if (win && !win.isVisible()) win.show(); }, 4000);
  win.on('close', saveState);

  // Links to other sites (Discord, Krillion credits, etc.) open in the normal browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (inside(url)) { win.loadURL(url); return { action: 'deny' }; }
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!inside(url)) { e.preventDefault(); if (/^https?:\/\//.test(url)) shell.openExternal(url); }
  });

  // No internet / server asleep: show a friendly screen with Try again.
  win.webContents.on('did-fail-load', (e, code, desc, url, isMain) => {
    if (isMain && code !== -3) win.loadFile(path.join(__dirname, 'offline.html'));
  });

  // Keyboard shortcuts (the app has no menu bar).
  win.webContents.on('before-input-event', (e, i) => {
    if (i.type !== 'keyDown') return;
    const ctrl = i.control || i.meta, k = i.key.toLowerCase();
    if (k === 'f11') { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    else if (k === 'escape' && win.isFullScreen()) { win.setFullScreen(false); }
    else if (k === 'f5' || (ctrl && k === 'r')) { win.webContents.reload(); e.preventDefault(); }
    else if (ctrl && (k === '=' || k === '+')) { win.webContents.setZoomLevel(win.webContents.getZoomLevel() + 0.5); e.preventDefault(); }
    else if (ctrl && k === '-') { win.webContents.setZoomLevel(win.webContents.getZoomLevel() - 0.5); e.preventDefault(); }
    else if (ctrl && k === '0') { win.webContents.setZoomLevel(0); e.preventDefault(); }
    else if (i.alt && k === 'arrowleft' && win.webContents.navigationHistory.canGoBack()) { win.webContents.navigationHistory.goBack(); e.preventDefault(); }
    else if (i.alt && k === 'arrowright' && win.webContents.navigationHistory.canGoForward()) { win.webContents.navigationHistory.goForward(); e.preventDefault(); }
  });

  win.loadURL(HOME);
}

// Update check: squadarcade.net/app-version.json says which desktop version is newest.
// The games themselves update live; this only covers the app window, which rarely changes.
const newer = (a, b) => { const x = a.split('.').map(Number), y = b.split('.').map(Number); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
async function checkForUpdate() {
  try {
    const r = await net.fetch('https://squadarcade.net/app-version.json', { cache: 'no-store' });
    if (!r.ok) return;
    const v = (await r.json()).windows;
    if (!v || !newer(v.version, app.getVersion())) return;
    const { response } = await dialog.showMessageBox(win, {
      type: 'info', title: 'Squad Arcade update', buttons: ['Update now', 'Later'], defaultId: 0, cancelId: 1,
      message: 'A new version of Squad Arcade is ready (' + v.version + ').',
      detail: (v.notes ? v.notes + '\n\n' : '') + 'Click Update now to download it, then open the installer. Your login and settings stay.'
    });
    if (response === 0) { await shell.openExternal(v.url || 'https://squadarcade.net/download/windows'); setTimeout(() => app.quit(), 1500); }
  } catch (e) {}
}

app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  // Present as plain Chrome so Google sign-in works inside the app window.
  const ua = app.userAgentFallback.replace(/ (Electron|squad-arcade|SquadArcade|Squad Arcade)\/\S+/gi, '');
  session.defaultSession.setUserAgent(ua);
  app.userAgentFallback = ua;
  // Games may ask for nothing beyond what a web page normally can; allow fullscreen and sound, deny the rest.
  session.defaultSession.setPermissionRequestHandler((wc, perm, cb) => cb(['fullscreen', 'clipboard-sanitized-write', 'notifications'].includes(perm)));
  createWindow();
  setTimeout(checkForUpdate, 8000);
});
app.on('window-all-closed', () => app.quit());

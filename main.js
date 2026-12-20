const { app, BrowserWindow, screen, ipcMain, dialog, nativeTheme, systemPreferences, shell } = require('electron');
nativeTheme.themeSource = 'system';
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
const path = require('path');
const fs = require('fs');

let isQuitting = false;
app.on('before-quit', () => { isQuitting = true; });

// ===== Multi window: setiap PDF punya jendela utama + jendela presentasi sendiri =====
// Kuncinya adalah webContents.id jendela utama.
const windows = new Map(); // id -> { main, presenter, wasMaximized, pendingPdf }

function ctxFromSender(sender) {
  for (const ctx of windows.values()) {
    if (ctx.main.isDestroyed()) continue;
    if (ctx.main.webContents.id === sender.id) return ctx;
    if (ctx.presenter && !ctx.presenter.isDestroyed() && ctx.presenter.webContents.id === sender.id) return ctx;
  }
  return null;
}

function ctxFromFindSender(sender) {
  for (const ctx of windows.values()) {
    if (ctx.findWin && !ctx.findWin.isDestroyed() && ctx.findWin.webContents.id === sender.id) return ctx;
  }
  return null;
}

function allMainWindows() {
  return [...windows.values()].map(c => c.main).filter(w => !w.isDestroyed());
}

function lastMainWindow() {
  const list = allMainWindows();
  return BrowserWindow.getFocusedWindow() && list.includes(BrowserWindow.getFocusedWindow())
    ? BrowserWindow.getFocusedWindow()
    : list[list.length - 1] || null;
}

// ===== Membuka file PDF dari Explorer (file association) =====
function findPdfInArgs(args, baseDir) {
  for (const arg of args) {
    if (typeof arg !== 'string' || !arg.toLowerCase().endsWith('.pdf')) continue;
    const fullPath = path.resolve(baseDir || process.cwd(), arg);
    if (fs.existsSync(fullPath)) return fullPath;
  }
  return null;
}

const initialPdfPath = findPdfInArgs(process.argv.slice(1));

// Hanya satu proses aplikasi. Kalau PDF lain di-double-click saat aplikasi sudah terbuka,
// PDF itu dibuka di JENDELA BARU pada proses yang sama.
const gotSingleLock = app.requestSingleInstanceLock();

app.on('second-instance', (event, argv, workingDirectory) => {
  const pdfPath = findPdfInArgs(argv.slice(1), workingDirectory);
  const from = lastMainWindow();
  if (!from) { createMainWindow(pdfPath); return; }
  if (from.isMinimized()) from.restore();
  from.focus();
  if (pdfPath) from.webContents.send('open-pdf', pdfPath); // dibuka sebagai tab baru
});

ipcMain.handle('get-initial-pdf', (event) => {
  const ctx = ctxFromSender(event.sender);
  if (!ctx) return null;
  const pdfPath = ctx.pendingPdf;
  ctx.pendingPdf = null;
  return pdfPath;
});

ipcMain.on('new-window', (event) => {
  createMainWindow(null, BrowserWindow.fromWebContents(event.sender));
});

ipcMain.on('open-pdf-new-window', (event, filePath) => {
  if (typeof filePath !== 'string' || !fs.existsSync(filePath)) return;
  createMainWindow(filePath, BrowserWindow.fromWebContents(event.sender));
});

function createMainWindow(pdfPath = null, fromWindow = null) {
  const startMaximized = !fromWindow || fromWindow.isMaximized();
  const options = {
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    title: "BV Reader",
    icon: path.join(__dirname, 'app-icon.ico'),
    show: false,
    backgroundColor: '#00000000', // Transparan agar efek Mica Windows 11 terlihat
    backgroundMaterial: 'mica',   // Efek Mica native WinUI 3 (Windows 11)
    titleBarStyle: 'hidden',      // Sembunyikan titlebar bawaan yang kaku
    titleBarOverlay: {
      color: '#00000000',         // Menyatu dengan Mica background
      symbolColor: nativeTheme.shouldUseDarkColors ? '#ffffff' : '#000000',
      height: 38                  // Tinggi area titlebar
    },
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  };
  // Jendela baru dari jendela yang tidak maximize: ukuran sama, digeser sedikit (cascade)
  if (fromWindow && !fromWindow.isMaximized()) {
    const b = fromWindow.getBounds();
    Object.assign(options, { x: b.x + 32, y: b.y + 32, width: b.width, height: b.height });
  }

  const win = new BrowserWindow(options);
  const id = win.webContents.id;
  const isFirstWindow = windows.size === 0; // splash hanya untuk jendela pertama
  const ctx = { main: win, presenter: null, wasMaximized: true, pendingPdf: pdfPath };
  windows.set(id, ctx);

  win.loadFile('index.html', { query: { splash: isFirstWindow ? '1' : '0' } });
  win.setMenuBarVisibility(false);

  win.once('ready-to-show', () => {
    updateTitleBarColors(win);
    if (startMaximized) win.maximize();
    win.show();
  });

  win.on('closed', () => {
    if (ctx.presenter && !ctx.presenter.isDestroyed()) ctx.presenter.destroy();
    windows.delete(id);
    if (windows.size === 0) app.quit();
  });

  // Jendela presentasi sengaja TIDAK dibuat di sini (hemat RAM); baru dibuat saat Slide Show dimulai.
  return win;
}

function createHiddenPresentationWindow(ctx) {
  const presenter = new BrowserWindow({
    width: 100,
    height: 100,
    x: -32000,
    y: -32000,
    show: false,
    opacity: 0,
    skipTaskbar: true,
    frame: false,
    fullscreenable: true,
    alwaysOnTop: true,
    backgroundColor: '#000000',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      backgroundThrottling: false
    }
  });

  presenter.loadFile('presenter.html');

  presenter.once('ready-to-show', () => {
    presenter.showInactive();
  });

  presenter.on('close', (e) => {
    if (!isQuitting && ctx.main && !ctx.main.isDestroyed()) {
      e.preventDefault();
      stopSlideshowRoutine(ctx);
    }
  });
  return presenter;
}

function ensurePresenter(ctx) {
  if (!ctx.presenter || ctx.presenter.isDestroyed()) {
    ctx.presenter = createHiddenPresentationWindow(ctx);
  }
  return ctx.presenter;
}

app.whenReady().then(() => {
  if (!gotSingleLock) {
    app.quit();
    return;
  }
  createMainWindow(initialPdfPath);

  screen.on('display-added', sendDisplaysUpdate);
  screen.on('display-removed', sendDisplaysUpdate);
  screen.on('display-metrics-changed', sendDisplaysUpdate);

  systemPreferences.on('accent-color-changed', (event, newColor) => {
    allMainWindows().forEach(w => w.webContents.send('accent-color-changed', '#' + newColor.slice(0, 6)));
  });
});

function sendDisplaysUpdate() {
  const displays = getFormattedDisplays();
  allMainWindows().forEach(w => w.webContents.send('displays-updated', displays));
}

function getFormattedDisplays() {
  const displays = screen.getAllDisplays();
  const primary = screen.getPrimaryDisplay();
  return displays.map((d, index) => ({
    id: d.id,
    label: `${d.label || 'Display ' + (index + 1)} (${d.bounds.width}x${d.bounds.height})${d.id === primary.id ? ' [Primary]' : ''}`,
    bounds: d.bounds
  }));
}

ipcMain.handle('get-displays', () => {
  return getFormattedDisplays();
});

ipcMain.handle('open-file-dialog', async (event) => {
  const parent = BrowserWindow.fromWebContents(event.sender);
  const result = await dialog.showOpenDialog(parent, {
    title: 'Open PDF File - BV Reader',
    filters: [{ name: 'PDF Files', extensions: ['pdf'] }],
    properties: ['openFile']
  });
  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  return null;
});

ipcMain.on('preload-pdf', (event, { pdfSource, transition }) => {
  const ctx = ctxFromSender(event.sender);
  if (!ctx) return;
  ctx.pdfSource = pdfSource;      // disimpan, dikirim ke jendela presentasi saat Slide Show dimulai
  ctx.transition = transition;
  if (ctx.presenter && !ctx.presenter.isDestroyed()) {
    ctx.presenter.webContents.send('preload-document', { pdfSource, transition });
  }
});

ipcMain.on('set-transition', (event, transition) => {
  const ctx = ctxFromSender(event.sender);
  if (ctx && ctx.presenter && !ctx.presenter.isDestroyed()) {
    ctx.presenter.webContents.send('update-transition', transition);
  }
});

ipcMain.on('start-slideshow', (event, { startPage, presenterDisplayId, audienceDisplayId, transition }) => {
  const ctx = ctxFromSender(event.sender);
  if (!ctx) return;
  if (ctx.findWin && !ctx.findWin.isDestroyed()) ctx.findWin.hide();
  const mainWindow = ctx.main;
  const displays = screen.getAllDisplays();

  if (displays.length === 1 || presenterDisplayId === audienceDisplayId) {
    ctx.wasMaximized = mainWindow.isMaximized();
    mainWindow.setFullScreen(true);
    mainWindow.webContents.send('mode-changed', { mode: 'single-fullscreen', page: startPage });
  } else {
    const presenterDisplay = displays.find(d => d.id === Number(presenterDisplayId)) || displays[0];
    const audienceDisplay = displays.find(d => d.id === Number(audienceDisplayId)) || displays[1];

    const currentDisplay = screen.getDisplayMatching(mainWindow.getBounds());
    if (currentDisplay.id !== presenterDisplay.id) {
      mainWindow.unmaximize();
      mainWindow.setBounds(presenterDisplay.bounds);
      mainWindow.maximize();
    }
    mainWindow.webContents.send('mode-changed', { mode: 'presenter', page: startPage });

    const presenter = ensurePresenter(ctx);
    const begin = () => {
      if (presenter.isDestroyed()) return;
      presenter.webContents.send('preload-document', { pdfSource: ctx.pdfSource, transition: ctx.transition || transition });
      presenter.setBounds(audienceDisplay.bounds);
      presenter.setFullScreen(true);
      presenter.webContents.send('show-presentation', { page: startPage, transition });
      presenter.setOpacity(1);
    };
    if (presenter.webContents.isLoading()) presenter.webContents.once('did-finish-load', begin);
    else begin();

    setTimeout(() => {
      if (!mainWindow.isDestroyed()) mainWindow.focus();
    }, 100);
  }
});

ipcMain.on('sync-page', (event, { pageNum, transition }) => {
  const ctx = ctxFromSender(event.sender);
  if (ctx && ctx.presenter && !ctx.presenter.isDestroyed()) {
    ctx.presenter.webContents.send('render-page', { pageNum, transition });
  }
});

function stopSlideshowRoutine(ctx) {
  if (!ctx) return;
  if (ctx.findWin && !ctx.findWin.isDestroyed()) ctx.findWin.show();
  const presenter = ctx.presenter;
  if (presenter && !presenter.isDestroyed()) {
    presenter.webContents.send('hide-presentation');
    presenter.destroy();   // lepaskan RAM jendela presentasi; dibuat lagi saat Slide Show berikutnya
    ctx.presenter = null;
  }
  const mainWindow = ctx.main;
  if (mainWindow && !mainWindow.isDestroyed()) {
    if (mainWindow.isFullScreen()) {
      mainWindow.setFullScreen(false);
      if (ctx.wasMaximized) mainWindow.maximize();
    }
    mainWindow.webContents.send('mode-changed', { mode: 'normal' });
    mainWindow.focus();
  }
}

ipcMain.on('stop-slideshow', (event) => {
  stopSlideshowRoutine(ctxFromSender(event.sender));
});


// ===== Tema: Light / Dark / Ikuti Windows =====
function updateTitleBarColors(win) {
  if (!win || win.isDestroyed()) return;
  win.setTitleBarOverlay({
    color: '#00000000',
    symbolColor: nativeTheme.shouldUseDarkColors ? '#ffffff' : '#000000',
    height: 38
  });
}

nativeTheme.on('updated', () => {
  allMainWindows().forEach(updateTitleBarColors);
  [...windows.values()].forEach((c) => updateTitleBarColors(c.findWin));
});

ipcMain.on('set-theme', (event, theme) => {
  if (['system', 'light', 'dark'].includes(theme)) {
    nativeTheme.themeSource = theme;
  }
});

// ===== Warna aksen (Accent Color) Windows =====
ipcMain.handle('get-accent-color', () => {
  return '#' + systemPreferences.getAccentColor().slice(0, 6);
});


// ===== Pembaruan aplikasi (GitHub Releases) =====
let autoUpdater = null;
try { autoUpdater = require('electron-updater').autoUpdater; }
catch (err) { console.warn('electron-updater belum terpasang:', err.message); }

let updateState = { state: 'idle' };
let lastCheckManual = false;

function broadcastUpdate(payload) {
  updateState = payload;
  allMainWindows().forEach(w => w.webContents.send('update-status', payload));
}

function setupAutoUpdater() {
  if (!autoUpdater) return;
  autoUpdater.autoDownload = false;          // unduh hanya setelah pengguna menekan Download
  autoUpdater.autoInstallOnAppQuit = true;   // kalau memilih "Later", terpasang saat aplikasi ditutup
  autoUpdater.on('checking-for-update', () => broadcastUpdate({ state: 'checking', manual: lastCheckManual }));
  autoUpdater.on('update-available', (info) => broadcastUpdate({ state: 'available', version: info.version, manual: lastCheckManual }));
  autoUpdater.on('update-not-available', () => broadcastUpdate({ state: 'none', manual: lastCheckManual }));
  autoUpdater.on('download-progress', (p) => broadcastUpdate({ state: 'downloading', percent: Math.round(p.percent || 0), version: updateState.version }));
  autoUpdater.on('update-downloaded', (info) => broadcastUpdate({ state: 'ready', version: info.version }));
  autoUpdater.on('error', (err) => broadcastUpdate({ state: 'error', message: err && err.message ? err.message : String(err), manual: lastCheckManual }));
}

ipcMain.on('update-check', (event, opts) => {
  lastCheckManual = !!(opts && opts.manual);
  if (!autoUpdater) {
    broadcastUpdate({ state: 'unsupported', manual: lastCheckManual, message: 'The update component (electron-updater) is not installed.' });
    return;
  }
  if (!app.isPackaged) {
    broadcastUpdate({ state: 'unsupported', manual: lastCheckManual, message: 'Updates are only available in the installed version of the app.' });
    return;
  }
  autoUpdater.checkForUpdates().catch((err) => {
    broadcastUpdate({ state: 'error', message: err && err.message ? err.message : String(err), manual: lastCheckManual });
  });
});

ipcMain.on('update-download', () => {
  if (!autoUpdater) return;
  broadcastUpdate({ state: 'downloading', percent: 0, version: updateState.version });
  autoUpdater.downloadUpdate().catch((err) => {
    broadcastUpdate({ state: 'error', message: err && err.message ? err.message : String(err) });
  });
});

ipcMain.on('update-install', () => {
  if (!autoUpdater) return;
  isQuitting = true;
  autoUpdater.quitAndInstall(true, true); // pasang senyap (tanpa wizard), lalu jalankan ulang aplikasi
});

ipcMain.handle('get-update-state', () => updateState);

app.whenReady().then(setupAutoUpdater);

// ===== Membuka tautan di browser bawaan =====
ipcMain.on('open-external', (event, url) => {
  if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) return;
  shell.openExternal(url);
});

// ===== Jendela Advanced Find =====
ipcMain.on('open-advanced-find', (event) => {
  const ctx = ctxFromSender(event.sender);
  if (!ctx || ctx.main.isDestroyed()) return;
  if (ctx.findWin && !ctx.findWin.isDestroyed()) {
    if (ctx.findWin.isMinimized()) ctx.findWin.restore();
    ctx.findWin.focus();
    return;
  }
  const b = ctx.main.getBounds();
  const width = 620, height = 176;
  const win = new BrowserWindow({
    parent: ctx.main,                       // selalu di atas jendela utama, tapi tidak memblokirnya
    width, height, minWidth: 500, minHeight: 160,
    x: Math.max(b.x, b.x + b.width - width - 40), y: b.y + 110,
    show: false,
    title: 'Advanced Find',
    icon: path.join(__dirname, 'app-icon.ico'),
    minimizable: false, maximizable: false, fullscreenable: false,
    backgroundColor: '#00000000',
    backgroundMaterial: 'mica',
    titleBarStyle: 'hidden',
    titleBarOverlay: { color: '#00000000', symbolColor: nativeTheme.shouldUseDarkColors ? '#ffffff' : '#000000', height: 38 },
    webPreferences: { nodeIntegration: true, contextIsolation: false }
  });
  win.setMenuBarVisibility(false);
  win.loadFile('findwindow.html');
  win.once('ready-to-show', () => win.show());
  win.on('closed', () => {
    if (ctx.findWin === win) ctx.findWin = null;
    if (!ctx.main.isDestroyed()) ctx.main.webContents.send('adv-find-cmd', { type: 'closed' });
  });
  ctx.findWin = win;
});

// Jendela Advanced Find -> jendela utama
ipcMain.on('adv-find', (event, payload) => {
  const ctx = ctxFromFindSender(event.sender);
  if (ctx && !ctx.main.isDestroyed()) ctx.main.webContents.send('adv-find-cmd', payload);
});

// Jendela utama -> jendela Advanced Find
ipcMain.on('adv-find-reply', (event, payload) => {
  const ctx = ctxFromSender(event.sender);
  if (ctx && ctx.findWin && !ctx.findWin.isDestroyed()) ctx.findWin.webContents.send('adv-find-reply', payload);
});

// Animasi memanjangkan jendela Advanced Find (morph)
function animateWindowHeight(win, targetHeight, ms = 240) {
  if (!win || win.isDestroyed()) return;
  const b = win.getBounds();
  const wa = screen.getDisplayMatching(b).workArea;
  const h = Math.min(targetHeight, wa.height - 24);
  let y = b.y;
  if (y + h > wa.y + wa.height - 8) y = Math.max(wa.y + 8, wa.y + wa.height - 8 - h);
  const fromY = b.y, fromH = b.height, t0 = Date.now();
  clearInterval(win._anim);
  win._anim = setInterval(() => {
    if (win.isDestroyed()) { clearInterval(win._anim); return; }
    const t = Math.min(1, (Date.now() - t0) / ms);
    const e = 1 - Math.pow(1 - t, 3);
    const cur = win.getBounds();
    win.setBounds({ x: cur.x, width: cur.width, y: Math.round(fromY + (y - fromY) * e), height: Math.round(fromH + (h - fromH) * e) });
    if (t >= 1) clearInterval(win._anim);
  }, 16);
}

ipcMain.on('adv-find-resize', (event, payload) => {
  const ctx = ctxFromFindSender(event.sender);
  if (!ctx || !ctx.findWin || ctx.findWin.isDestroyed()) return;
  if (payload && payload.expanded) {
    ctx.findWin.setMinimumSize(500, 300);
    animateWindowHeight(ctx.findWin, 360);
  }
});
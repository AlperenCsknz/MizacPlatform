const { app, BrowserWindow, Menu, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs/promises');
const { autoUpdater } = require('electron-updater');

let sonPdf = null;

// Sonuç ekranının yazdırma görünümü (#rapor) A4 PDF olarak kaydedilir.
ipcMain.handle('pdf-kaydet', async (e, dosyaAdi) => {
  const win = BrowserWindow.fromWebContents(e.sender);
  const { canceled, filePath } = await dialog.showSaveDialog(win, {
    title: 'Sonucu PDF olarak kaydet',
    defaultPath: path.join(app.getPath('documents'), String(dosyaAdi).replace(/[\\/:*?"<>|]/g, '') || 'Mizac-Sonucu.pdf'),
    filters: [{ name: 'PDF', extensions: ['pdf'] }]
  });
  if (canceled || !filePath) return null;
  // Kenar boşlukları style.css'teki @page kuralından gelir; boşluklar pencerenin krem rengiyle boyanmasın diye beyaz yapılır.
  win.setBackgroundColor('#FFFFFF');
  let pdf;
  try { pdf = await e.sender.printToPDF({ pageSize: 'A4', printBackground: true, preferCSSPageSize: true }); }
  finally { win.setBackgroundColor('#F5F2EC'); }
  await fs.writeFile(filePath, pdf);
  sonPdf = filePath;
  return path.basename(filePath);
});
// Sadece az önce kaydedilen dosya açılır; sayfa keyfi bir yol açtıramaz.
ipcMain.handle('pdf-ac', () => sonPdf && shell.openPath(sonPdf));

// User-Agent'a uygulama adı (FDRVerse Mizaç) eklenir; "ç" UTF-8 olmadan gider ve Supabase oturum açarken 500 verir.
app.userAgentFallback = app.userAgentFallback.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7E]/g, '');

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  const win = new BrowserWindow({
    width: 1180, height: 780, minWidth: 900, minHeight: 640,
    title: 'FDRVerse Mizaç',
    backgroundColor: '#F5F2EC',
    show: false,
    webPreferences: { contextIsolation: true, sandbox: true, preload: path.join(__dirname, 'preload.js') }
  });
  win.once('ready-to-show', () => win.show());
  guncellemeBaslat(win);
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
});
app.on('window-all-closed', () => app.quit());

// Otomatik güncelleme: GitHub Releases'taki son sürüme bakar, arka planda indirir.
// Kullanıcı "Yeniden başlat" demezse güncelleme program kapanırken kurulur. İnternet yoksa sessizce geçer.
function guncellemeBaslat(win) {
  if (!app.isPackaged) return;
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-downloaded', (bilgi) => {
    if (!win.isDestroyed()) win.webContents.send('guncelleme-hazir', bilgi.version);
  });
  autoUpdater.on('error', () => { /* çevrimdışı ya da GitHub'a ulaşılamadı: bir sonraki denemeyi bekle */ });
  const denetle = () => autoUpdater.checkForUpdates().catch(() => {});
  denetle();
  setInterval(denetle, 2 * 60 * 60 * 1000);
}
ipcMain.handle('guncelleme-kur', () => autoUpdater.quitAndInstall(true, true));
ipcMain.handle('surum', () => app.getVersion());

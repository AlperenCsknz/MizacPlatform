const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('fdr', {
  pdfKaydet: (ad) => ipcRenderer.invoke('pdf-kaydet', ad),
  pdfAc: () => ipcRenderer.invoke('pdf-ac'),
  surum: () => ipcRenderer.invoke('surum'),
  guncellemeKur: () => ipcRenderer.invoke('guncelleme-kur'),
  guncellemeHazir: (cb) => ipcRenderer.on('guncelleme-hazir', (_, surum) => cb(surum))
});

// Sayfa çizilmeden önce kayıtlı temayı uygula (yanıp sönmesin).
try {
  const t = localStorage.getItem('tema') || (matchMedia('(prefers-color-scheme: dark)').matches ? 'koyu' : 'acik');
  if (t === 'koyu') document.documentElement.dataset.tema = 'koyu';
} catch (e) { /* depolama yoksa açık tema */ }

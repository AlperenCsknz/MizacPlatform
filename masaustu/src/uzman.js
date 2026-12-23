// Uzman paneli: Supabase'ten başvuruları çeker, analizi düzenletir, danışana PDF hazırlar.
// app.js'teki degistir, cark, renk, esc, bildirim, sonuc, MIZAC gibi tanımları kullanır.
const UZ = {
  baglanti: 'uzman-baglanti', oturum: 'uzman-oturum', katalog: 'uzman-katalog',
  plan: (id) => `uzman-plan:${id}`
};
const oku = (k, v) => { try { const x = JSON.parse(localStorage.getItem(k)); return x ?? v; } catch (_) { return v; } };
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (_) { /* depolama dolu */ } };
const GUN = 864e5;

const uz = {
  // MizacPlatform Supabase projesi; Bağlantı ayarlarından değiştirilebilir. anon anahtarı herkese açık olabilir, veriyi RLS korur.
  baglanti: oku(UZ.baglanti, {
    url: 'https://wvrtfoxyryfytiswtrsi.supabase.co',
    key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Ind2cnRmb3h5cnlmeXRpc3d0cnNpIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcxMDkzNDEsImV4cCI6MjExMjY4NTM0MX0.cKa5YXUXijsQQ2XCA3Wh5R2J47VAJTzn_Bz4haV4xXU'
  }),
  oturum: oku(UZ.oturum, null),
  basvurular: [],
  etkinlik: [],
  zamanlayici: null
};
const uzmanBtn = document.getElementById('uzman');

const IKON = {
  yenile: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11a8 8 0 1 0-2.3 5.7M20 4v7h-7"/></svg>',
  cikis: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/></svg>',
  arti: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  carpi: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  sol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
  cop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg>',
  ara: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  kitap: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 19.5V5a2 2 0 0 1 2-2h14v16H6.5A2.5 2.5 0 0 0 4 21.5zM20 19v3H6.5"/></svg>'
};

// ---------- Mod geçişi ----------
uzmanBtn.addEventListener('click', () => (document.body.dataset.mod === 'uzman' ? uzmandanCik() : uzmanaGir()));
function uzmanaGir() {
  document.body.dataset.mod = 'uzman';
  uzmanBtn.setAttribute('aria-pressed', 'true');
  cevaplar = null;
  geriBtn.hidden = true;
  izEl.innerHTML = ''; izEl.style.width = '0';
  adimEl.textContent = 'Uzman paneli';
  if (uz.oturum && uz.baglanti.url) pano(); else girisEkrani();
}
function uzmandanCik() {
  clearInterval(uz.zamanlayici);
  delete document.body.dataset.mod;
  uzmanBtn.setAttribute('aria-pressed', 'false');
  giris();
}

// ---------- Supabase ----------
const tabanUrl = () => uz.baglanti.url.replace(/\/+$/, '');
async function oturumTazele() {
  const o = uz.oturum;
  if (!o) throw new Error('oturum yok');
  if (o.expires_at * 1000 - Date.now() > 60e3) return;
  const r = await fetch(`${tabanUrl()}/auth/v1/token?grant_type=refresh_token`, {
    method: 'POST', headers: { apikey: uz.baglanti.key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ refresh_token: o.refresh_token })
  });
  if (!r.ok) { cikisYap(); throw new Error('Oturumun süresi doldu, tekrar giriş yap.'); }
  oturumKaydet(await r.json());
}
function oturumKaydet(j) {
  uz.oturum = { access_token: j.access_token, refresh_token: j.refresh_token, expires_at: j.expires_at || Math.floor(Date.now() / 1000) + j.expires_in, eposta: j.user?.email || uz.oturum?.eposta };
  yaz(UZ.oturum, uz.oturum);
}
async function api(yol, { method = 'GET', govde, prefer } = {}) {
  await oturumTazele();
  const r = await fetch(`${tabanUrl()}/rest/v1/${yol}`, {
    method,
    headers: {
      apikey: uz.baglanti.key, Authorization: `Bearer ${uz.oturum.access_token}`, 'Content-Type': 'application/json',
      ...(prefer ? { Prefer: prefer } : {})
    },
    body: govde ? JSON.stringify(govde) : undefined
  });
  if (r.status === 401) { cikisYap(); throw new Error('Oturumun süresi doldu, tekrar giriş yap.'); }
  if (!r.ok) throw new Error(`Sunucu ${r.status} döndü`);
  const t = await r.text();
  return t ? JSON.parse(t) : null;
}
function cikisYap() {
  uz.oturum = null;
  localStorage.removeItem(UZ.oturum);
  clearInterval(uz.zamanlayici);
}

// ---------- Giriş ----------
function girisEkrani(hata = '') {
  const b = uz.baglanti;
  degistir(`
    <form class="uz-giris kart" id="uz-form" novalidate>
      <p class="bolum" data-sira><span class="nokta"></span>Uzman paneli</p>
      <h2 data-sira>Giriş yap</h2>
      <p class="aciklama" data-sira>Siteden gelen başvuruları görmek için Supabase'te tanımlı uzman hesabınla giriş yap.</p>
      <div class="uz-alanlar">
        <details class="uz-baglanti" data-sira ${b.url ? '' : 'open'}>
          <summary>Bağlantı ayarları ${b.url ? `<span class="uz-soluk">${esc(b.url.replace(/^https?:\/\//, ''))}</span>` : ''}</summary>
          <label class="uz-alan"><span>Project URL</span><input name="url" value="${esc(b.url)}" placeholder="https://xxxx.supabase.co" spellcheck="false"></label>
          <label class="uz-alan"><span>anon public anahtarı</span><input name="key" value="${esc(b.key)}" spellcheck="false"></label>
        </details>
        <label class="uz-alan" data-sira><span>E-posta</span><input name="eposta" type="email" autocomplete="username" value="${esc(uz.oturum?.eposta || '')}"></label>
        <label class="uz-alan" data-sira><span>Şifre</span><input name="sifre" type="password" autocomplete="current-password"></label>
        <p class="uz-hata" role="alert" data-sira>${esc(hata)}</p>
      </div>
      <div class="eylem" data-sira>
        <button class="btn" type="submit">Giriş yap</button>
        <button class="btn ikincil" type="button" id="uz-teste">Teste dön</button>
      </div>
    </form>`).then((el) => {
    const f = el.querySelector('#uz-form');
    el.querySelector('#uz-teste').addEventListener('click', uzmandanCik);
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      const url = f.url.value.trim(), key = f.key.value.trim(), eposta = f.eposta.value.trim(), sifre = f.sifre.value;
      const hataYaz = (m) => { f.querySelector('.uz-hata').textContent = m; };
      if (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/i.test(url) || key.length < 20) { f.querySelector('.uz-baglanti').open = true; return hataYaz('Bağlantı ayarlarını Supabase > Project Settings > API sayfasından kopyala.'); }
      if (!eposta || !sifre) return hataYaz('E-posta ve şifreni yaz.');
      const btn = f.querySelector('[type=submit]');
      btn.disabled = true; hataYaz('');
      try {
        uz.baglanti = { url, key };
        yaz(UZ.baglanti, uz.baglanti);
        const r = await fetch(`${tabanUrl()}/auth/v1/token?grant_type=password`, {
          method: 'POST', headers: { apikey: key, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: eposta, password: sifre })
        });
        if (r.status === 400) throw new Error('E-posta ya da şifre hatalı.');
        if (!r.ok) throw new Error(`Supabase'e ulaşılamadı (${r.status}). Bağlantı ayarlarını kontrol et.`);
        oturumKaydet(await r.json());
        const uzman = await api('uzmanlar?select=user_id');
        if (!uzman || !uzman.length) { cikisYap(); throw new Error('Bu hesap uzman olarak tanımlı değil. README\'deki 3. adımı uygula.'); }
        pano();
      } catch (h) {
        hataYaz(h.message === 'Failed to fetch' ? 'İnternet bağlantını ya da Project URL\'yi kontrol et.' : h.message);
      } finally { btn.disabled = false; }
    });
  });
}

// ---------- Ortak üst bar ----------
function uzNav(aktif) {
  return `<nav class="uz-nav" data-sira>
    <div class="uz-sekmeler" role="tablist">
      <button type="button" role="tab" data-git="pano" aria-selected="${aktif === 'pano'}">Pano</button>
      <button type="button" role="tab" data-git="katalog" aria-selected="${aktif === 'katalog'}">Katalog</button>
    </div>
    <div class="uz-nav-sag">
      <span class="uz-soluk">${esc(uz.oturum?.eposta || '')}</span>
      <button type="button" class="btn ikincil kucuk" data-git="test">Teste dön</button>
      <button type="button" class="ikon-btn" data-git="cikis" aria-label="Çıkış yap" title="Çıkış yap">${IKON.cikis}</button>
    </div>
  </nav>`;
}
function navBagla(el) {
  el.querySelectorAll('[data-git]').forEach((b) => b.addEventListener('click', () => {
    const g = b.dataset.git;
    if (g === 'pano') pano();
    else if (g === 'katalog') katalogEkrani();
    else if (g === 'test') uzmandanCik();
    else if (g === 'cikis') { cikisYap(); girisEkrani(); }
  }));
}

// ---------- Veri ----------
function sonucGuvenli(c) {
  try { return Array.isArray(c) && c.every(Number.isInteger) ? sonuc(c) : null; } catch (_) { return null; }
}
async function veriGetir() {
  const once = new Date(Date.now() - 14 * GUN).toISOString();
  const [b, e] = await Promise.all([
    api('basvurular?select=*&order=created_at.desc'),
    api(`etkinlikler?select=oturum,tur,created_at&created_at=gte.${once}&order=created_at.asc`)
  ]);
  uz.basvurular = b.map((x) => ({ ...x, r: sonucGuvenli(x.cevaplar) }));
  uz.etkinlik = e;
}
function istatistik() {
  const simdi = Date.now();
  const bugun = new Date(); bugun.setHours(0, 0, 0, 0);
  const tur = (t) => uz.etkinlik.filter((x) => x.tur === t);
  const gonderen = new Set(tur('gonderildi').map((x) => x.oturum));
  const son = (t, ms) => tur(t).filter((x) => simdi - new Date(x.created_at) < ms);
  const basladi14 = tur('basladi').length;
  return {
    aktif: new Set(son('basladi', 30 * 6e4).filter((x) => !gonderen.has(x.oturum)).map((x) => x.oturum)).size,
    bugun: tur('basladi').filter((x) => new Date(x.created_at) >= bugun).length,
    gonderilen: son('gonderildi', 7 * GUN).length,
    cikti: son('cikti', 7 * GUN).length,
    oran: basladi14 ? Math.round((tur('gonderildi').length / basladi14) * 100) : null,
    bekleyen: uz.basvurular.filter((x) => x.durum !== 'cikti').length
  };
}
function gunluk() {
  const gunler = [];
  for (let i = 13; i >= 0; i--) {
    const g = new Date(); g.setHours(0, 0, 0, 0); g.setDate(g.getDate() - i);
    gunler.push({ g, basladi: 0, gonderildi: 0 });
  }
  uz.etkinlik.forEach((x) => {
    const d = new Date(x.created_at); d.setHours(0, 0, 0, 0);
    const k = gunler.find((y) => y.g.getTime() === d.getTime());
    if (k && (x.tur === 'basladi' || x.tur === 'gonderildi')) k[x.tur]++;
  });
  return gunler;
}

const tarihYaz = (t) => new Date(t).toLocaleString('tr-TR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const DURUM = { yeni: 'Yeni', incelendi: 'İncelendi', cikti: 'Çıktı alındı' };

// ---------- Pano ----------
async function pano() {
  clearInterval(uz.zamanlayici);
  adimEl.textContent = 'Uzman paneli';
  try { await veriGetir(); } catch (h) { return hataEkrani(h); }
  degistir(`
    <div class="uz-sayfa">
      ${uzNav('pano')}
      <div id="uz-istat" data-sira>${istatistikHtml()}</div>
      <section class="uz-kutu" data-sira>
        <div class="uz-kutu-ust">
          <h3>Başvurular</h3>
          <div class="uz-arac">
            <label class="uz-ara">${IKON.ara}<input id="uz-ara" type="search" placeholder="Ad, şehir ya da e-posta" aria-label="Başvurularda ara"></label>
            <button type="button" class="ikon-btn" id="uz-yenile" aria-label="Yenile" title="Yenile">${IKON.yenile}</button>
          </div>
        </div>
        <div id="uz-tablo">${tabloHtml('')}</div>
      </section>
    </div>`).then((el) => {
    navBagla(el);
    if (!azHareket) el.querySelectorAll('.uz-cubuk-dolu').forEach((c, i) =>
      c.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 700, delay: 200 + i * 18, easing: E, fill: 'backwards' }));
    const ara = el.querySelector('#uz-ara');
    ara.addEventListener('input', () => { el.querySelector('#uz-tablo').innerHTML = tabloHtml(ara.value); });
    el.querySelector('#uz-yenile').addEventListener('click', (e) => sessizYenile(el, e.currentTarget));
    el.addEventListener('click', (e) => {
      const satir = e.target.closest('[data-basvuru]');
      if (satir) detay(satir.dataset.basvuru);
    });
    el.addEventListener('keydown', (e) => {
      const satir = e.target.closest('[data-basvuru]');
      if (satir && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); detay(satir.dataset.basvuru); }
    });
    uz.zamanlayici = setInterval(() => sessizYenile(el), 30e3);
  });
}
async function sessizYenile(el, btn) {
  if (!document.body.contains(el)) return clearInterval(uz.zamanlayici);
  if (btn && !azHareket) btn.querySelector('svg').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 600, easing: E });
  try {
    await veriGetir();
    el.querySelector('#uz-istat').innerHTML = istatistikHtml();
    el.querySelector('#uz-tablo').innerHTML = tabloHtml(el.querySelector('#uz-ara').value);
  } catch (h) { if (btn) bildirim(h.message); }
}

function istatistikHtml() {
  const s = istatistik();
  const g = gunluk();
  const enCok = Math.max(1, ...g.map((x) => Math.max(x.basladi, x.gonderildi)));
  // Geniş bir viewBox: panel genişliğinde yazılar ~11px kalır.
  const W = 1240, H = 170, SOL = 32, adim = (W - SOL) / g.length, bw = Math.min(18, adim / 3.2);
  let svg = `<svg viewBox="0 0 ${W} ${H + 26}" class="uz-grafik" role="img" aria-label="Son 14 günde başlayan ve gönderilen testler">`;
  [0.5, 1].forEach((f) => { const y = H - (H - 8) * f; svg += `<line x1="${SOL}" x2="${W}" y1="${y}" y2="${y}" class="uz-izgara"/><text x="0" y="${y + 4}" class="uz-eksen">${Math.round(enCok * f)}</text>`; });
  svg += `<line x1="${SOL}" x2="${W}" y1="${H}" y2="${H}" class="uz-taban"/>`;
  g.forEach((x, i) => {
    const cx = SOL + i * adim + adim / 2;
    const h1 = (x.basladi / enCok) * (H - 8), h2 = (x.gonderildi / enCok) * (H - 8);
    svg += `<g><title>${x.g.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}: ${x.basladi} başladı, ${x.gonderildi} gönderdi</title>`;
    svg += `<rect class="uz-cubuk-dolu uz-c1" x="${cx - bw - 1}" y="${H - h1}" width="${bw}" height="${h1}" rx="3"/>`;
    svg += `<rect class="uz-cubuk-dolu uz-c2" x="${cx + 1}" y="${H - h2}" width="${bw}" height="${h2}" rx="3"/></g>`;
    svg += `<text x="${cx}" y="${H + 18}" class="uz-eksen" text-anchor="middle">${x.g.getDate()}.${x.g.getMonth() + 1}</text>`;
  });
  svg += '</svg>';
  return `
    <div class="uz-istat">
      <div class="uz-kart"><dt><span class="uz-canli" aria-hidden="true"></span>Şu an test yapan</dt><dd>${s.aktif}</dd><p>Son 30 dakikada başlayıp henüz göndermeyen</p></div>
      <div class="uz-kart"><dt>Bugün başlayan</dt><dd>${s.bugun}</dd><p>Bilgilerini girip sorulara geçen</p></div>
      <div class="uz-kart"><dt>Gönderilen</dt><dd>${s.gonderilen}</dd><p>Son 7 gün${s.oran !== null ? ` · tamamlama %${s.oran}` : ''}</p></div>
      <div class="uz-kart"><dt>Çıktı alınan</dt><dd>${s.cikti}</dd><p>Son 7 gün · bekleyen ${s.bekleyen}</p></div>
    </div>
    <section class="uz-kutu uz-grafik-kutu">
      <div class="uz-kutu-ust"><h3>Son 14 gün</h3><div class="uz-lejant"><span><i class="uz-c1"></i>Başlayan</span><span><i class="uz-c2"></i>Gönderilen</span></div></div>
      ${svg}
    </section>`;
}
function tabloHtml(ara) {
  const q = ara.trim().toLocaleLowerCase('tr-TR');
  const liste = uz.basvurular.filter((x) => !q || `${x.ad_soyad} ${x.sehir} ${x.eposta}`.toLocaleLowerCase('tr-TR').includes(q));
  if (!uz.basvurular.length) return '<div class="uz-bos"><h4>Henüz başvuru yok</h4><p>Danışanlar siteden testi gönderdiğinde burada görünür. Sayfa 30 saniyede bir kendini yeniler.</p></div>';
  if (!liste.length) return `<div class="uz-bos"><h4>“${esc(ara)}” ile eşleşen başvuru yok</h4><p>Ad, şehir ya da e-posta ile ara.</p></div>`;
  return `<table class="uz-tablo">
    <thead><tr><th>Danışan</th><th>Şehir</th><th class="sag">Yaş</th><th>Mizaç</th><th>Galebe</th><th>Hastalık</th><th>Geldiği</th><th>Durum</th></tr></thead>
    <tbody>${liste.map((x) => {
      const m = x.r ? MIZAC[x.r.ilk] : null;
      return `<tr data-basvuru="${x.id}" tabindex="0">
        <td><b>${esc(x.ad_soyad)}</b><span class="uz-soluk">${esc(x.eposta)}</span></td>
        <td>${esc(x.sehir)}</td>
        <td class="sag sayi">${x.yas}</td>
        <td>${m ? `<span class="uz-mizac"><i style="background:${renk(x.r.ilk)}"></i>${m.ad}</span>` : '—'}</td>
        <td>${x.r?.galebe ? `<span class="uz-mizac"><i style="background:${renk(x.r.galebe)}"></i>${MIZAC[x.r.galebe].hilt}</span>` : '<span class="uz-soluk">Yok</span>'}</td>
        <td>${esc(hastalikAdlari(x.hastalik).join('; ')) || `<span class="uz-soluk">${x.hastalik ? 'Yok' : 'Sorulmadı'}</span>`}</td>
        <td class="sayi">${tarihYaz(x.created_at)}</td>
        <td><span class="uz-durum" data-d="${x.durum}">${DURUM[x.durum] || x.durum}</span></td>
      </tr>`;
    }).join('')}</tbody></table>`;
}
function hataEkrani(h) {
  degistir(`<div class="kart" data-sira>
    <p class="bolum"><span class="nokta"></span>Uzman paneli</p>
    <h2>Başvurular yüklenemedi</h2>
    <p class="aciklama">${esc(h.message === 'Failed to fetch' ? 'İnternet bağlantını kontrol et.' : h.message)}</p>
    <div class="eylem" style="margin-top:24px"><button class="btn" id="uz-tekrar" type="button">Tekrar dene</button><button class="btn ikincil" id="uz-giris" type="button">Giriş ekranı</button></div>
  </div>`).then((el) => {
    el.querySelector('#uz-tekrar').addEventListener('click', () => (uz.oturum ? pano() : girisEkrani()));
    el.querySelector('#uz-giris').addEventListener('click', () => girisEkrani());
  });
}

// ---------- Onay penceresi ----------
function onayIste({ baslik, metin, eylem }) {
  return new Promise((coz) => {
    const d = document.createElement('dialog');
    d.className = 'uz-dialog';
    d.innerHTML = `<h3>${esc(baslik)}</h3><p>${esc(metin)}</p>
      <div class="eylem"><button class="btn ikincil" value="hayir" type="button">Vazgeç</button><button class="btn tehlike" value="evet" type="button">${esc(eylem)}</button></div>`;
    document.body.appendChild(d);
    d.showModal();
    if (!azHareket) d.animate([{ opacity: 0, transform: 'translateY(12px) scale(0.98)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: E });
    const bitir = (v) => { d.close(); d.remove(); coz(v); };
    d.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) bitir(b.value === 'evet'); else if (e.target === d) bitir(false); });
    d.addEventListener('cancel', (e) => { e.preventDefault(); bitir(false); });
  });
}
// ---------- Plan ----------
function varsayilanPlan(b) {
  const r = b.r;
  const hedef = r.galebe || r.ilk;
  const tur = r.galebe ? 'galebe' : 'cibilli';
  const m = MIZAC[r.ilk], h = MIZAC[hedef], v = UZMAN_VARSAYILAN[hedef];
  const kopya = (x) => JSON.parse(JSON.stringify(x));
  return {
    degerlendirme: `${m.portre}${r.galebe ? ` Son dönemde ${h.hilt.toLowerCase()} galebesi görülüyor; dengeleme buna göre planlandı.` : ' Belirgin bir galebe görülmüyor; plan mizacı korumaya yöneliktir.'}`,
    hastaliklar: hastalikSatirlari(b),
    ilke: h[tur].ilke,
    ye: [...h[tur].faydali],
    kacin: [...(tur === 'galebe' ? h.galebe.kacin : h.cibilli.olculu)],
    islah: [...h.islah],
    duzen: { ...v.duzen },
    urunler: [],
    yaglar: kopya(v.yaglar),
    kurlar: kopya(v.kurlar),
    spor: [...v.spor],
    uyku: kopya(v.uyku),
    kurallar: [...h[tur].yap, ...v.kurallar],
    not: ''
  };
}
// Danışanın her hastalığı bir satır; öneri Katalog'da yazılıysa dolu gelir, uzman bu danışan için değiştirebilir.
const hastalikOneri = (ad) => katalog().hastalik.find((x) => x.ad.trim().toLocaleLowerCase('tr-TR') === ad.trim().toLocaleLowerCase('tr-TR'))?.kullanim || '';
const hastalikSatirlari = (b) => hastalikAdlari(b.hastalik).map((ad) => ({ ad, kullanim: hastalikOneri(ad) }));
const yolAl = (o, yol) => yol.split('.').reduce((a, k) => a?.[k], o);
function yolYaz(o, yol, deger) {
  const p = yol.split('.');
  const son = p.pop();
  p.reduce((a, k) => a[k], o)[son] = deger;
}

const BOLUMLER = [
  { k: 'degerlendirme', ad: 'Değerlendirme', tip: 'yazi' },
  { k: 'hastaliklar', ad: 'Danışanın hastalığı', tip: 'kalem', katalog: 'hastalik', uzun: true, bos: 'Danışan hastalık belirtmedi.' },
  { k: 'beslenme', ad: 'Beslenme analizi', tip: 'beslenme' },
  { k: 'duzen', ad: 'Beslenme düzeni', tip: 'duzen' },
  { k: 'urunler', ad: 'Ürünler', tip: 'kalem', katalog: 'urun' },
  { k: 'yaglar', ad: 'Yağlar', tip: 'kalem', katalog: 'yag' },
  { k: 'kurlar', ad: 'Kürler', tip: 'kalem', katalog: 'kur' },
  { k: 'spor', ad: 'Spor aktiviteleri', tip: 'liste' },
  { k: 'uyku', ad: 'Uyku düzeni', tip: 'uyku' },
  { k: 'kurallar', ad: 'Uyması gereken kurallar', tip: 'liste' },
  { k: 'not', ad: 'Uzman notu', tip: 'yazi', ipucu: 'Danışana özel eklemek istediğin her şey. PDF\'te en sonda görünür.' }
];
const ogunler = [['sabah', 'Sabah'], ['ogle', 'Öğle'], ['aksam', 'Akşam'], ['ara', 'Ara öğün']];

function listeEd(yol, dizi, yerTutucu) {
  return `<ul class="uz-liste" data-liste="${yol}">${dizi.map((x, i) => `
    <li><input data-yol="${yol}.${i}" value="${esc(x)}" placeholder="${yerTutucu}" aria-label="${yerTutucu} ${i + 1}">
      <button type="button" class="uz-kaldir" data-sil="${yol}" data-i="${i}" aria-label="Kaldır">${IKON.carpi}</button></li>`).join('')}
  </ul>
  <button type="button" class="uz-ekle" data-ekle="${yol}" data-tip="metin">${IKON.arti}Ekle</button>`;
}
function kalemEd(yol, dizi, { katalog, uzun, bos = 'Henüz eklenmedi.' }) {
  return `<ul class="uz-liste uz-kalemler" data-liste="${yol}">${dizi.map((x, i) => `
    <li><input data-yol="${yol}.${i}.ad" value="${esc(x.ad)}" placeholder="Ad" aria-label="Ad ${i + 1}">
      ${uzun
        ? `<textarea data-yol="${yol}.${i}.kullanim" rows="3" placeholder="Bu hastalıkta ne yapması gerektiğini yaz" aria-label="Öneri ${i + 1}">${esc(x.kullanim)}</textarea>`
        : `<input data-yol="${yol}.${i}.kullanim" value="${esc(x.kullanim)}" placeholder="Kullanım, miktar, süre" aria-label="Kullanım ${i + 1}">`}
      <button type="button" class="uz-kaldir" data-sil="${yol}" data-i="${i}" aria-label="Kaldır">${IKON.carpi}</button></li>`).join('')}
  </ul>
  ${dizi.length ? '' : `<p class="uz-soluk uz-bos-satir">${bos}</p>`}
  <div class="uz-ekle-satir">
    <button type="button" class="uz-ekle" data-ekle="${yol}" data-tip="kalem">${IKON.arti}Boş satır</button>
    <button type="button" class="uz-ekle" data-katalog="${katalog}" data-hedef="${yol}">${IKON.kitap}Katalogdan ekle</button>
  </div>`;
}
function bolumGovde(bl, plan) {
  if (bl.tip === 'yazi') return `<textarea data-yol="${bl.k}" rows="${bl.k === 'not' ? 4 : 3}" placeholder="${bl.ipucu || ''}">${esc(plan[bl.k])}</textarea>`;
  if (bl.tip === 'liste') return listeEd(bl.k, plan[bl.k], bl.k === 'spor' ? 'Aktivite' : 'Kural');
  if (bl.tip === 'kalem') return kalemEd(bl.k, plan[bl.k], bl);
  if (bl.tip === 'duzen') return `<div class="uz-duzen">${ogunler.map(([k, ad]) => `<label><span>${ad}</span><textarea data-yol="duzen.${k}" rows="2">${esc(plan.duzen[k])}</textarea></label>`).join('')}</div>`;
  if (bl.tip === 'uyku') return `<div class="uz-saatler">
      <label><span>Yatış</span><input type="time" data-yol="uyku.yat" value="${esc(plan.uyku.yat)}"></label>
      <label><span>Kalkış</span><input type="time" data-yol="uyku.kalk" value="${esc(plan.uyku.kalk)}"></label>
      <span class="uz-soluk" id="uz-uyku-sure">${uykuSure(plan.uyku)}</span>
    </div>${listeEd('uyku.notlar', plan.uyku.notlar, 'Uyku notu')}`;
  if (bl.tip === 'beslenme') return `
    <label class="uz-alt-baslik">İlke</label><textarea data-yol="ilke" rows="3">${esc(plan.ilke)}</textarea>
    <div class="uz-iki">
      <div><h5 class="uz-evet">Tüketmesi gerekenler</h5>${listeEd('ye', plan.ye, 'Besin')}</div>
      <div><h5 class="uz-hayir">Uzak durması gerekenler</h5>${listeEd('kacin', plan.kacin, 'Besin')}</div>
    </div>
    <h5>Nasıl yemeli · ıslah</h5>${listeEd('islah', plan.islah, 'Islah')}`;
  return '';
}
function uykuSure(u) {
  const [a, b] = [u.yat, u.kalk].map((t) => { const [s, d] = (t || '0:0').split(':').map(Number); return s * 60 + d; });
  const dk = (b - a + 1440) % 1440;
  return dk ? `${Math.floor(dk / 60)} sa${dk % 60 ? ` ${dk % 60} dk` : ''} uyku` : '';
}

async function detay(id) {
  clearInterval(uz.zamanlayici);
  const b = uz.basvurular.find((x) => x.id === id);
  if (!b) return pano();
  if (!b.r) return bildirim('Bu başvurunun cevapları okunamadı.');
  let plan = oku(UZ.plan(id), null) || varsayilanPlan(b);
  plan.hastaliklar ??= hastalikSatirlari(b); // 1.0.3 öncesinde kaydedilen planlarda yok
  const r = b.r, m = MIZAC[r.ilk];
  if (b.durum === 'yeni') { api(`basvurular?id=eq.${id}`, { method: 'PATCH', govde: { durum: 'incelendi' }, prefer: 'return=minimal' }).then(() => { b.durum = 'incelendi'; }).catch(() => {}); }
  adimEl.textContent = 'Analiz';

  const el = await degistir(`
    <div class="uz-sayfa">
      <div class="uz-ust" data-sira>
        <button type="button" class="btn ikincil kucuk" id="uz-don">${IKON.sol}Başvurular</button>
        <div class="uz-ust-sag">
          <span class="uz-kayit uz-soluk" id="uz-kayit" aria-live="polite"></span>
          <button type="button" class="btn ikincil kucuk" id="uz-sifirla">Varsayılana dön</button>
          <button type="button" class="ikon-btn" id="uz-sil" aria-label="Başvuruyu sil" title="Başvuruyu sil">${IKON.cop}</button>
          <button type="button" class="btn kucuk" id="uz-pdf">${IKON_INDIR}PDF olarak kaydet</button>
        </div>
      </div>
      <div class="uz-detay">
        <aside class="uz-yan" data-sira>
          <div class="uz-kutu">
            <p class="ust-etiket">${tarihYaz(b.created_at)} · ${DURUM[b.durum] || ''}</p>
            <h2 class="uz-ad">${esc(b.ad_soyad)}</h2>
            <dl class="uz-kisi">
              <div><dt>E-posta</dt><dd>${esc(b.eposta)}</dd></div>
              ${b.telefon ? `<div><dt>Telefon</dt><dd>${esc(b.telefon)}</dd></div>` : ''}
              <div><dt>Hastalık</dt><dd>${b.hastalik ? esc(hastalikAdlari(b.hastalik).join('; ') || 'Yok') : 'Sorulmadı'}</dd></div>
              <div><dt>Şehir</dt><dd>${esc(b.sehir)}</dd></div>
              <div><dt>Yaş</dt><dd>${b.yas}${b.veli_onay ? ' · veli onaylı' : ''}</dd></div>
            </dl>
          </div>
          <div class="uz-kutu">
            <p class="ust-etiket">Cibillî mizaç</p>
            <h3 class="uz-mizac-ad" style="color:${renk(r.ilk)}">${baslikAd(r)}</h3>
            <p class="uz-soluk">${m.nitelik} · ${m.unsur} · ${m.mevsim}</p>
            <div class="cark">${cark(r.yuzde)}</div>
            <div class="cubuklar">${cubuklar(r)}</div>
            <p class="uz-galebe">${r.galebe ? `<i style="background:${renk(r.galebe)}"></i>Galebe: <b>${MIZAC[r.galebe].hilt}</b>` : 'Belirgin galebe yok'} · Yaş dönemi: ${MIZAC[r.yas].hilt.toLowerCase()}</p>
          </div>
        </aside>
        <div class="uz-bolumler">
          ${BOLUMLER.map((bl) => `<section class="uz-kutu uz-bolum" id="bl-${bl.k}" data-sira>
            <h3>${bl.ad}</h3>${bolumGovde(bl, plan)}</section>`).join('')}
        </div>
      </div>
    </div>`);
  carkCanlandir(el);

  let zaman;
  const kayitEl = el.querySelector('#uz-kayit');
  const kaydet = () => {
    clearTimeout(zaman);
    kayitEl.textContent = 'Kaydediliyor';
    zaman = setTimeout(() => { yaz(UZ.plan(id), plan); kayitEl.textContent = 'Kaydedildi'; }, 400);
  };
  const bolumYenile = (yol) => {
    const bl = BOLUMLER.find((x) => x.k === yol.split('.')[0]) || BOLUMLER.find((x) => (x.k === 'beslenme' && ['ye', 'kacin', 'islah'].includes(yol)) || (x.k === 'uyku' && yol.startsWith('uyku')));
    const kutu = el.querySelector(`#bl-${bl.k}`);
    kutu.innerHTML = `<h3>${bl.ad}</h3>${bolumGovde(bl, plan)}`;
    return kutu;
  };

  el.addEventListener('input', (e) => {
    const yol = e.target.dataset.yol;
    if (!yol) return;
    yolYaz(plan, yol, e.target.value);
    if (yol.startsWith('uyku.')) el.querySelector('#uz-uyku-sure').textContent = uykuSure(plan.uyku);
    kaydet();
  });
  el.addEventListener('click', async (e) => {
    const ekle = e.target.closest('[data-ekle]');
    const sil = e.target.closest('[data-sil]');
    const kat = e.target.closest('[data-katalog]');
    if (ekle) {
      const yol = ekle.dataset.ekle;
      yolAl(plan, yol).push(ekle.dataset.tip === 'kalem' ? { ad: '', kullanim: '' } : '');
      const kutu = bolumYenile(yol);
      const girdiler = kutu.querySelectorAll(`[data-liste="${yol}"] li`);
      const yeni = girdiler[girdiler.length - 1];
      yeni.querySelector('input').focus();
      if (!azHareket) yeni.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: E });
      kaydet();
    } else if (sil) {
      const li = sil.closest('li');
      if (!azHareket) await li.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateX(8px)' }], { duration: 160, fill: 'forwards' }).finished;
      yolAl(plan, sil.dataset.sil).splice(+sil.dataset.i, 1);
      bolumYenile(sil.dataset.sil);
      kaydet();
    } else if (kat) {
      katalogSecici(kat, r.galebe || r.ilk, (x) => {
        yolAl(plan, kat.dataset.hedef).push({ ad: x.ad, kullanim: x.kullanim });
        bolumYenile(kat.dataset.hedef);
        kaydet();
      });
    }
  });
  el.querySelector('#uz-don').addEventListener('click', pano);
  el.querySelector('#uz-sifirla').addEventListener('click', async () => {
    const ok = await onayIste({ baslik: 'Varsayılan plana dön', metin: 'Bu başvuruda yaptığın düzenlemeler silinir ve plan mizaca göre yeniden oluşturulur.', eylem: 'Düzenlemeleri sil' });
    if (!ok) return;
    localStorage.removeItem(UZ.plan(id));
    detay(id);
  });
  el.querySelector('#uz-sil').addEventListener('click', async () => {
    const ok = await onayIste({ baslik: `${b.ad_soyad} başvurusunu sil`, metin: 'Başvuru sistemden ve bu bilgisayardaki planı kalıcı olarak silinir. Bu işlem geri alınamaz.', eylem: 'Başvuruyu sil' });
    if (!ok) return;
    try {
      await api(`basvurular?id=eq.${id}`, { method: 'DELETE' });
      localStorage.removeItem(UZ.plan(id));
      bildirim('Başvuru silindi');
      pano();
    } catch (h) { bildirim(`Silinemedi: ${h.message}`); }
  });
  el.querySelector('#uz-pdf').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    yaz(UZ.plan(id), plan);
    uzmanRaporDoldur(b, plan);
    if (!window.fdr) return window.print();
    btn.disabled = true;
    try {
      const ad = await window.fdr.pdfKaydet(`${b.ad_soyad} Mizac Plani ${new Date().toISOString().slice(0, 10)}.pdf`);
      if (!ad) return;
      bildirim(`Kaydedildi: ${ad}`, { ad: 'Aç', yap: () => window.fdr.pdfAc() });
      await api(`basvurular?id=eq.${id}`, { method: 'PATCH', govde: { durum: 'cikti', pdf_alindi_at: new Date().toISOString() }, prefer: 'return=minimal' });
      b.durum = 'cikti';
      api('etkinlikler', { method: 'POST', govde: { oturum: b.oturum || crypto.randomUUID(), tur: 'cikti' }, prefer: 'return=minimal' }).catch(() => {});
    } catch (h) {
      bildirim(`PDF kaydedildi ama durum güncellenemedi: ${h.message}`);
    } finally { btn.disabled = false; }
  });
}

// ---------- Katalog ----------
function katalog() {
  let k = oku(UZ.katalog, null);
  if (!k) { k = JSON.parse(JSON.stringify(KATALOG_TOHUM)); yaz(UZ.katalog, k); }
  k.hastalik ??= JSON.parse(JSON.stringify(KATALOG_TOHUM.hastalik)); // 1.0.3 öncesindeki katalogda yok
  return k;
}
function katalogSecici(btn, mizac, sec) {
  document.querySelector('.uz-secici')?.remove();
  const tur = btn.dataset.katalog;
  const liste = katalog()[tur].slice().sort((a, b) => (b.mizac || []).includes(mizac) - (a.mizac || []).includes(mizac));
  const p = document.createElement('div');
  p.className = 'uz-secici';
  p.setAttribute('role', 'listbox');
  p.innerHTML = liste.length
    ? liste.map((x, i) => `<button type="button" role="option" data-i="${i}"><span><b>${esc(x.ad)}</b><span class="uz-soluk">${esc(x.kullanim)}</span></span>${(x.mizac || []).includes(mizac) ? `<i title="Bu mizaç için önerilir" style="background:${renk(mizac)}"></i>` : ''}</button>`).join('')
    : `<p class="uz-soluk">Katalogda ${KATALOG_TUR[tur].toLowerCase()} yok. Katalog sekmesinden ekleyebilirsin.</p>`;
  btn.parentElement.style.position = 'relative';
  btn.parentElement.appendChild(p);
  if (!azHareket) p.animate([{ opacity: 0, transform: 'translateY(-6px) scale(0.98)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: E });
  p.querySelector('button')?.focus();
  const kapat = () => { p.remove(); document.removeEventListener('pointerdown', disari, true); };
  const disari = (e) => { if (!p.contains(e.target) && e.target !== btn) kapat(); };
  document.addEventListener('pointerdown', disari, true);
  p.addEventListener('keydown', (e) => { if (e.key === 'Escape') { kapat(); btn.focus(); } });
  p.addEventListener('click', (e) => { const o = e.target.closest('[data-i]'); if (o) { sec(liste[+o.dataset.i]); kapat(); } });
}

function katalogEkrani(tur = 'urun') {
  clearInterval(uz.zamanlayici);
  adimEl.textContent = 'Katalog';
  const k = katalog();
  const kartlar = () => k[tur].length
    ? k[tur].map((x, i) => `<li class="uz-katalog-kalem">
        <div><b>${esc(x.ad)}</b><span class="uz-soluk">${esc(x.kullanim)}</span></div>
        <span class="uz-etiketler">${(x.mizac || []).map((m) => `<span><i style="background:${renk(m)}"></i>${MIZAC[m].ad}</span>`).join('')}</span>
        <button type="button" class="uz-kaldir" data-kat-sil="${i}" aria-label="${esc(x.ad)} sil">${IKON.carpi}</button>
      </li>`).join('')
    : `<li class="uz-bos"><h4>Katalogda ${KATALOG_TUR[tur].toLowerCase()} yok</h4><p>Aşağıdaki formdan ekle; analiz ekranında tek tıkla plana eklenir.</p></li>`;
  degistir(`
    <div class="uz-sayfa">
      ${uzNav('katalog')}
      <div class="uz-katalog" data-sira>
        <div class="sekmeler" role="tablist" aria-label="Katalog türü">
          ${Object.entries(KATALOG_TUR).map(([t, ad]) => `<button class="sekme" role="tab" type="button" data-tur="${t}" aria-selected="${t === tur}">${ad} <span class="uz-soluk">${k[t].length}</span></button>`).join('')}
        </div>
        <section class="uz-kutu">
          <ul class="uz-katalog-liste" id="uz-kat-liste">${kartlar()}</ul>
        </section>
        <form class="uz-kutu uz-kat-form" id="uz-kat-form" novalidate>
          <h3>${KATALOG_TUR[tur].slice(0, -3)} ${tur === 'hastalik' ? 'önerisi ' : ''}ekle</h3>
          <div class="uz-iki">
            <label class="uz-alan"><span>Ad</span><input name="ad" maxlength="60" required ${tur === 'hastalik' ? 'list="uz-hastaliklar"' : ''}></label>
            ${tur === 'hastalik'
              ? `<label class="uz-alan"><span>Ne yapması gerekir</span><textarea name="kullanim" rows="4" maxlength="1000"></textarea></label>
                <datalist id="uz-hastaliklar">${HASTALIKLAR.map((x) => `<option value="${x.ad}">`).join('')}</datalist>`
              : '<label class="uz-alan"><span>Kullanım</span><input name="kullanim" maxlength="120" placeholder="Miktar, süre, nasıl"></label>'}
          </div>
          <fieldset class="uz-mizac-sec" ${tur === 'hastalik' ? 'hidden' : ''}><legend>Önerildiği mizaçlar</legend>
            ${SIRA.map((m) => `<label><input type="checkbox" name="mizac" value="${m}"><span><i style="background:${renk(m)}"></i>${MIZAC[m].ad}</span></label>`).join('')}
          </fieldset>
          <p class="uz-hata" role="alert"></p>
          <div class="eylem"><button class="btn" type="submit">${IKON.arti}Kataloğa ekle</button></div>
        </form>
      </div>
    </div>`).then((el) => {
    navBagla(el);
    el.querySelectorAll('[data-tur]').forEach((b) => b.addEventListener('click', () => katalogEkrani(b.dataset.tur)));
    el.querySelector('#uz-kat-liste').addEventListener('click', async (e) => {
      const s = e.target.closest('[data-kat-sil]');
      if (!s) return;
      const x = k[tur][+s.dataset.katSil];
      const ok = await onayIste({ baslik: `${x.ad} kataloğdan kaldırılsın mı?`, metin: 'Daha önce planlara eklediğin satırlar yerinde kalır.', eylem: 'Kataloğdan kaldır' });
      if (!ok) return;
      k[tur].splice(+s.dataset.katSil, 1);
      yaz(UZ.katalog, k);
      el.querySelector('#uz-kat-liste').innerHTML = kartlar();
    });
    const f = el.querySelector('#uz-kat-form');
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const ad = f.ad.value.trim();
      if (!ad) { f.querySelector('.uz-hata').textContent = 'Bir ad yaz.'; f.ad.focus(); return; }
      k[tur].unshift({ ad, kullanim: f.kullanim.value.trim(), mizac: [...f.querySelectorAll('[name=mizac]:checked')].map((x) => x.value) });
      yaz(UZ.katalog, k);
      f.reset(); f.querySelector('.uz-hata').textContent = '';
      const liste = el.querySelector('#uz-kat-liste');
      liste.innerHTML = kartlar();
      if (!azHareket) liste.firstElementChild.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: E });
      el.querySelector(`[data-tur="${tur}"] .uz-soluk`).textContent = k[tur].length;
      f.ad.focus();
    });
  });
}

// ---------- Danışana giden PDF ----------
function uzmanRaporDoldur(b, plan) {
  const r = b.r, m = MIZAC[r.ilk];
  const tarih = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  const doluMu = (x) => (typeof x === 'string' ? x.trim() : x.ad?.trim());
  const liste = (a) => `<ul class="liste">${a.filter(doluMu).map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
  const tablo = (baslik, a) => a.filter(doluMu).length ? `<div class="blok r-blok"><h3>${baslik}</h3><table class="r-tablo">${a.filter(doluMu).map((x) => `<tr><td>${esc(x.ad)}</td><td>${esc(x.kullanim)}</td></tr>`).join('')}</table></div>` : '';
  document.getElementById('rapor').innerHTML = `
    <div class="r-ust">
      <div class="marka">${document.querySelector('.marka').innerHTML}</div>
      <span>Kişisel mizaç ve beslenme planı · ${tarih}</span>
    </div>
    <div class="r-hero">
      <div>
        <p class="r-etiket">${esc(b.ad_soyad)} · ${b.yas} yaş · ${esc(b.sehir)}</p>
        <h1 style="color:${renk(r.ilk)}">${baslikAd(r)}</h1>
        <dl class="olgular">${olgular(m)}</dl>
        <p class="portre">${esc(plan.degerlendirme)}</p>
      </div>
      <div class="cark">${cark(r.yuzde)}</div>
    </div>
    <div class="cubuklar">${cubuklar(r)}</div>
    ${tablo('Hastalığına göre öneriler', plan.hastaliklar.filter((x) => x.kullanim.trim()))}
    <div class="plan" style="--pc:${renk(r.galebe || r.ilk)}">
      <div class="plan-ust"><span class="etiket">Beslenme analizi${r.galebe ? ` · ${MIZAC[r.galebe].hilt} galebesi` : ''}</span><p>${esc(plan.ilke)}</p></div>
      <div class="plan-govde">
        <div class="besin">
          <div class="evet"><h4>${IKON_EVET}Tüketmen gerekenler</h4>${liste(plan.ye)}</div>
          <div class="hayir"><h4>${IKON_HAYIR}Uzak durman gerekenler</h4>${liste(plan.kacin)}</div>
        </div>
        ${plan.islah.filter(doluMu).length ? `<div><h4>Nasıl yemeli · ıslah</h4><div class="etiketler">${plan.islah.filter(doluMu).map((x) => `<span>${esc(x)}</span>`).join('')}</div></div>` : ''}
      </div>
    </div>
    <div class="blok r-blok"><h3>Beslenme düzeni</h3><table class="r-tablo">${ogunler.filter(([k]) => plan.duzen[k].trim()).map(([k, ad]) => `<tr><td>${ad}</td><td>${esc(plan.duzen[k])}</td></tr>`).join('')}</table></div>
    ${tablo('Ürünler', plan.urunler)}
    ${tablo('Yağlar', plan.yaglar)}
    ${tablo('Kürler', plan.kurlar)}
    <div class="ikili">
      <div class="blok r-blok"><h3>Spor aktiviteleri</h3>${liste(plan.spor)}</div>
      <div class="blok r-blok"><h3>Uyku düzeni · ${esc(plan.uyku.yat)} – ${esc(plan.uyku.kalk)}</h3><p>${uykuSure(plan.uyku)}</p>${liste(plan.uyku.notlar)}</div>
    </div>
    <div class="blok r-blok"><h3>Uyman gereken kurallar</h3>${liste(plan.kurallar)}</div>
    ${plan.not.trim() ? `<div class="blok r-blok r-not"><h3>Uzman notu</h3><p>${esc(plan.not).replace(/\n/g, '<br>')}</p></div>` : ''}
    <div class="r-alt">
      <p>${GENEL.uyari} Uçucu yağlar seyreltilmeden cilde sürülmez ve içilmez.</p>
      <p>Mizaç ilmi tarihî ve kültürel bir bilgi geleneğidir; bu plan tıbbi teşhis veya tedavi yerine geçmez.</p>
    </div>`;
}

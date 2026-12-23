const sahne = document.getElementById('sahne');
const geriBtn = document.getElementById('geri');
const adimEl = document.getElementById('adim');
const izEl = document.getElementById('iz');
const E = 'cubic-bezier(0.16, 1, 0.3, 1)'; // uzun, yumuşak yavaşlama
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

let ekran = 'giris';
let kisi = null;      // form bilgileri
let cevaplar = null;  // ilk eleman yaş dönemi (formdaki yaştan), sonrası test cevapları
let hastalik = null;  // { k: [...], diger } — hastalik.js
let oturum = null;
let kilit = false;

const renk = (k) => `var(--m-${k})`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));
const TIK = '<svg class="tik" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

// ---------- Supabase ----------
const bagli = () => !!(window.AYAR.supabaseUrl && window.AYAR.anonKey);
async function ekle(tablo, veri) {
  const r = await fetch(`${window.AYAR.supabaseUrl.replace(/\/$/, '')}/rest/v1/${tablo}`, {
    method: 'POST',
    headers: {
      apikey: window.AYAR.anonKey,
      Authorization: `Bearer ${window.AYAR.anonKey}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal'
    },
    body: JSON.stringify(veri)
  });
  if (!r.ok) throw Object.assign(new Error(`${tablo}: ${r.status}`), { durum: r.status });
}

// ---------- Ses: kullanıcı ilk dokunduğunda yüklenir, onayda çalar ----------
let sesCtx = null, sesTampon = null;
function sesHazirla() {
  if (sesCtx) return;
  try {
    sesCtx = new (window.AudioContext || window.webkitAudioContext)();
    fetch('assets/onay.mp3').then((r) => r.arrayBuffer()).then((b) => sesCtx.decodeAudioData(b)).then((t) => { sesTampon = t; }).catch(() => {});
  } catch (_) { sesCtx = null; }
}
function sesCal() {
  if (!sesCtx || !sesTampon) return;
  sesCtx.resume();
  const k = sesCtx.createBufferSource();
  const g = sesCtx.createGain();
  g.gain.value = 0.7;
  k.buffer = sesTampon;
  k.connect(g).connect(sesCtx.destination);
  k.start();
}

// ---------- Ekran geçişi ----------
async function degistir(html, yon = 1) {
  const eski = sahne.firstElementChild;
  if (eski && !azHareket) {
    await eski.animate(
      [{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: `translateY(${-12 * yon}px) scale(0.99)`, filter: 'blur(4px)' }],
      { duration: 220, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' }
    ).finished;
  }
  sahne.innerHTML = `<section class="ekran">${html}</section>`;
  scrollTo({ top: 0 });
  const yeni = sahne.firstElementChild;
  if (azHareket) return yeni;
  yeni.querySelectorAll('[data-sira]').forEach((el, i) => {
    el.animate(
      [{ opacity: 0, transform: `translateY(${18 * yon}px)`, filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
      { duration: 640, delay: 40 + i * 55, easing: E, fill: 'backwards' }
    );
  });
  return yeni;
}

// Üst çubuktaki adım yazısı değişirken eskisi yukarı kayar, yenisi alttan gelir.
function adimYaz(metin) {
  if (adimEl.textContent === metin) return;
  adimEl.textContent = metin;
  if (!azHareket && metin) adimEl.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: E });
}

// ---------- Çark ----------
const KONUM = { d: [-1, -1], s: [1, -1], v: [1, 1], b: [-1, 1] };
function dilim(k, r, c = 200) {
  const bas = { d: [c - r, c], s: [c, c - r], v: [c + r, c], b: [c, c + r] }[k];
  const son = { d: [c, c - r], s: [c + r, c], v: [c, c + r], b: [c - r, c] }[k];
  return `M${c} ${c}L${bas[0]} ${bas[1]}A${r} ${r} 0 0 1 ${son[0]} ${son[1]}Z`;
}
function cark() {
  const R = 170, c = 200;
  let s = '<svg viewBox="-36 -8 472 420" role="img" aria-label="Dört mizaç">';
  [0.25, 0.5, 0.75, 1].forEach((f) => { s += `<circle class="rehber" cx="${c}" cy="${c}" r="${R * f}"/>`; });
  SIRA.forEach((k) => { s += `<path class="dilim" d="${dilim(k, R, c)}" style="fill:${renk(k)}" opacity="0.16"/>`; });
  s += `<line class="eksen" x1="${c - R - 8}" y1="${c}" x2="${c + R + 8}" y2="${c}"/><line class="eksen" x1="${c}" y1="${c - R - 8}" x2="${c}" y2="${c + R + 8}"/>`;
  s += `<text class="eksen-ad" x="${c}" y="${c - R - 16}">Sıcak</text><text class="eksen-ad" x="${c}" y="${c + R + 26}">Soğuk</text>`;
  s += `<text class="eksen-ad" x="${c - R - 14}" y="${c + 4}" style="text-anchor:end">Nemli</text><text class="eksen-ad" x="${c + R + 14}" y="${c + 4}" style="text-anchor:start">Kuru</text>`;
  SIRA.forEach((k) => {
    const [x, y] = KONUM[k];
    s += `<text class="dilim-ad" x="${c + x * R * 0.5}" y="${c + y * R * 0.5}" style="fill:${renk(k)}">${MIZAC[k].ad}</text>`;
    s += `<text class="dilim-yuzde" x="${c + x * R * 0.5}" y="${c + y * R * 0.5 + 18}">${MIZAC[k].unsur}</text>`;
  });
  return s + '</svg>';
}

// ---------- 1. Giriş ----------
function giris() {
  ekran = 'giris'; kisi = null; cevaplar = null; hastalik = null; oturum = null;
  cubukGuncelle(null);
  degistir(`
    <div class="giris">
      <div>
        <p class="ust-etiket" data-sira>Mizaç ilmi · İbn Sînâ, el-Kânûn</p>
        <h1 data-sira>Doğuştan gelen mizacını ve bugün baskın gelen hıltı öğren</h1>
        <p class="ozet" data-sira>${SORULAR.length} soru, yaklaşık 4 dakika. Cevapların uzmana iletilir; uzman sana mizacına göre bir beslenme ve yaşam planı hazırlar.</p>
        <div class="eylem" data-sira>
          <button class="btn" id="basla" type="button">Teste başla</button>
        </div>
        <p class="not" data-sira>Mizaç ilmi tarihî ve kültürel bir bilgi geleneğidir. Bu değerlendirme tıbbi teşhis veya tedavi yerine geçmez.</p>
      </div>
      <div class="cark giris-cark" data-sira>${cark()}</div>
    </div>`).then((el) => {
    el.querySelector('#basla').addEventListener('click', () => { sesHazirla(); formGoster(); });
    if (!azHareket) el.querySelectorAll('.giris-cark .dilim').forEach((d, i) =>
      d.animate([{ transform: 'scale(0.6)', opacity: 0 }, { transform: 'scale(1)', opacity: 0.16 }], { duration: 900, delay: 300 + i * 110, easing: E, fill: 'backwards' }));
  });
}

// ---------- 2. İletişim bilgileri ----------
const ALANLAR = {
  ad: { kontrol: (v) => /^\S{2,}(\s+\S+)+$/.test(v.trim()) && v.trim().length <= 80, hata: 'Adını ve soyadını yaz.' },
  eposta: { kontrol: (v) => /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(v.trim()) && v.length <= 120, hata: 'Geçerli bir e-posta adresi yaz, örneğin ad@ornek.com.' },
  sehir: { kontrol: (v) => v.trim().length >= 2 && v.trim().length <= 40, hata: 'Yaşadığın şehri yaz.' },
  yas: { kontrol: (v) => /^\d{1,3}$/.test(v) && +v >= 10 && +v <= 110, hata: 'Yaşını 10 ile 110 arasında bir sayı olarak yaz.' }
};
const ILLER = 'Adana Adıyaman Afyonkarahisar Ağrı Aksaray Amasya Ankara Antalya Ardahan Artvin Aydın Balıkesir Bartın Batman Bayburt Bilecik Bingöl Bitlis Bolu Burdur Bursa Çanakkale Çankırı Çorum Denizli Diyarbakır Düzce Edirne Elazığ Erzincan Erzurum Eskişehir Gaziantep Giresun Gümüşhane Hakkâri Hatay Iğdır Isparta İstanbul İzmir Kahramanmaraş Karabük Karaman Kars Kastamonu Kayseri Kilis Kırıkkale Kırklareli Kırşehir Kocaeli Konya Kütahya Malatya Manisa Mardin Mersin Muğla Muş Nevşehir Niğde Ordu Osmaniye Rize Sakarya Samsun Şanlıurfa Siirt Sinop Şırnak Sivas Tekirdağ Tokat Trabzon Tunceli Uşak Van Yalova Yozgat Zonguldak'.split(' ');

function alan(id, etiket, tip, ek = '') {
  const v = kisi?.[id] ?? '';
  return `<div class="alan" data-sira>
    <label for="f-${id}">${etiket}</label>
    <input id="f-${id}" name="${id}" type="${tip}" value="${esc(v)}" ${ek} aria-describedby="h-${id}">
    <p class="hata" id="h-${id}" role="alert"></p>
  </div>`;
}

// İkisi de zorunlu; biri işaretlenmeden sorulara geçilmez.
const ONAYLAR = {
  kvkk: 'Devam etmek için aydınlatma metnini okuyup işaretle.',
  saglik: 'Hastalık ve test cevapların rızan olmadan işlenemez. Devam etmek için işaretle.'
};
const onayKutu = (id, metin) => `<label class="onay-kutu">
            <input type="checkbox" id="f-${id}" ${kisi?.kvkk ? 'checked' : ''} aria-describedby="h-${id}">
            <span>${metin}</span>
          </label>
          <p class="hata" id="h-${id}" role="alert"></p>`;

function formGoster() {
  ekran = 'form';
  cubukGuncelle(null);
  adimYaz('Bilgilerin');
  geriBtn.hidden = false;
  degistir(`
    <form class="kart form" id="form" novalidate>
      <p class="bolum" data-sira><span class="nokta"></span>Başlamadan önce</p>
      <h2 data-sira>Seni tanıyalım</h2>
      <p class="aciklama" data-sira>Uzman, hazırladığı planı bu bilgilerle sana ulaştırır.</p>
      <div class="alanlar">
        ${alan('ad', 'Ad soyad', 'text', 'autocomplete="name" maxlength="80"')}
        ${alan('eposta', 'E-posta', 'email', 'autocomplete="email" inputmode="email" maxlength="120"')}
        <div class="ikili-alan">
          ${alan('sehir', 'Yaşadığın şehir', 'text', 'list="iller" autocomplete="address-level1" maxlength="40"')}
          ${alan('yas', 'Yaş', 'text', 'inputmode="numeric" maxlength="3"')}
        </div>
        <datalist id="iller">${ILLER.map((i) => `<option value="${i}">`).join('')}</datalist>
        <input class="bal" name="web" tabindex="-1" autocomplete="off" aria-hidden="true">
        <section class="bilgi" data-sira aria-labelledby="bilgi-baslik">
          <h3 id="bilgi-baslik">Aydınlatma metni</h3>
          <div class="bilgi-metin" tabindex="0" role="region" aria-labelledby="bilgi-baslik">${kvkkMetni()}</div>
          ${onayKutu('kvkk', 'Aydınlatma metnini okudum ve anladım.')}
        </section>
        <section class="bilgi" data-sira aria-labelledby="riza-baslik">
          <h3 id="riza-baslik">Açık rıza</h3>
          ${rizaMetni()}
          ${onayKutu('saglik', 'Belirttiğim hastalıkların ve test cevaplarımın, planımın hazırlanması için işlenmesine açık rıza veriyorum.')}
        </section>
        <label class="onay-kutu" id="veli" data-sira ${kisi && +kisi.yas < 18 ? '' : 'hidden'}>
          <input type="checkbox" id="f-veli" ${kisi?.veli ? 'checked' : ''}>
          <span>18 yaşından küçüğüm ve bu teste velimin onayıyla katılıyorum.</span>
        </label>
        <p class="hata" id="h-veli" role="alert"></p>
      </div>
      <div class="eylem" data-sira><button class="btn" type="submit">Sorulara geç</button></div>
    </form>`).then((el) => formBagla(el));
}

function formBagla(el) {
  const f = el.querySelector('#form');
  const hataYaz = (id, mesaj) => {
    const h = f.querySelector(`#h-${id}`);
    const inp = f.querySelector(`#f-${id}`);
    const onceki = h.textContent;
    h.textContent = mesaj || '';
    inp?.setAttribute('aria-invalid', mesaj ? 'true' : 'false');
    if (mesaj && !onceki && !azHareket) h.animate([{ opacity: 0, transform: 'translateY(-4px)' }, { opacity: 1, transform: 'none' }], { duration: 240, easing: E });
  };
  const denetle = (id) => {
    const v = f.querySelector(`#f-${id}`).value;
    const ok = ALANLAR[id].kontrol(v);
    hataYaz(id, ok ? '' : ALANLAR[id].hata);
    return ok;
  };
  Object.keys(ALANLAR).forEach((id) => {
    const inp = f.querySelector(`#f-${id}`);
    inp.addEventListener('blur', () => { if (inp.value || inp.dataset.dokunuldu) { inp.dataset.dokunuldu = 1; denetle(id); } });
    inp.addEventListener('input', () => { if (f.querySelector(`#h-${id}`).textContent && ALANLAR[id].kontrol(inp.value)) hataYaz(id, ''); });
  });
  const veli = f.querySelector('#veli');
  f.querySelector('#f-yas').addEventListener('input', (e) => {
    const kucuk = /^\d+$/.test(e.target.value) && +e.target.value >= 10 && +e.target.value < 18;
    if (veli.hidden === kucuk) {
      veli.hidden = !kucuk;
      if (kucuk && !azHareket) veli.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: E });
    }
  });
  Object.keys(ONAYLAR).forEach((id) => f.querySelector(`#f-${id}`).addEventListener('change', (e) => { if (e.target.checked) hataYaz(id, ''); }));

  f.addEventListener('submit', (e) => {
    e.preventDefault();
    if (f.web.value) return; // bot doldurdu
    let ilk = null;
    Object.keys(ALANLAR).forEach((id) => { if (!denetle(id) && !ilk) ilk = id; });
    const eksik = Object.keys(ONAYLAR).filter((id) => {
      const tamam = f.querySelector(`#f-${id}`).checked;
      hataYaz(id, tamam ? '' : ONAYLAR[id]);
      return !tamam;
    });
    const yas = +f.querySelector('#f-yas').value;
    const veliOk = !ALANLAR.yas.kontrol(String(yas)) || yas >= 18 || f.querySelector('#f-veli').checked;
    hataYaz('veli', veliOk ? '' : '18 yaşından küçüksen veli onayı gerekir.');
    if (ilk) { f.querySelector(`#f-${ilk}`).focus(); return; }
    if (eksik.length) { f.querySelector(`#f-${eksik[0]}`).focus(); return; }
    if (!veliOk) { f.querySelector('#f-veli').focus(); return; }
    kisi = {
      ad: f.querySelector('#f-ad').value.trim().replace(/\s+/g, ' '),
      eposta: f.querySelector('#f-eposta').value.trim().toLowerCase(),
      sehir: f.querySelector('#f-sehir').value.trim(),
      yas: String(yas),
      kvkk: true, veli: yas < 18
    };
    hastalikSor(1);
  });
}

// ---------- Hastalık sorusu (testin ilk sorusu) ----------
function hastalikSor(yon) {
  ekran = 'hastalik';
  cevaplar = null;
  cubukGuncelle(null);
  adimYaz('Başlarken');
  kilit = true;
  degistir(hastalikHtml(hastalik), yon).then((el) => {
    kilit = false;
    hastalikBagla(el, { geri, bitti: async (s) => { hastalik = s; kilit = true; await bekle(azHareket ? 0 : 320); testBasla(); } });
  });
}

// ---------- 3. Sorular ----------
function yasDonemi(yas) { return yas <= 15 ? 0 : yas <= 40 ? 1 : yas <= 70 ? 2 : 3; }

function testBasla() {
  const yeni = !oturum; // geri dönüp ilerleyen aynı kişi ikinci kez sayılmasın
  if (yeni) oturum = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
  cevaplar = [yasDonemi(+kisi.yas)];
  ekran = 'test';
  if (yeni && bagli()) ekle('etkinlikler', { oturum, tur: 'basladi' }).catch(() => {}); // sayaç; hata testi durdurmaz
  ilerle(1);
}

function gecmis() { return cevaplar.map((c, i) => ({ adim: akis(cevaplar.slice(0, i)).sonraki, c })); }
function cubukGuncelle(sonraki) {
  geriBtn.hidden = !['form', 'hastalik', 'test'].includes(ekran);
  if (!cevaplar) { izEl.innerHTML = ''; izEl.style.width = '0'; if (ekran === 'giris') adimYaz(''); return; }
  const g = gecmis();
  const renkli = g.filter((x) => x.adim.t === 'ana' || x.adim.t === 'ek');
  const ekSayi = g.some((x) => x.adim.t === 'ek') || (sonraki && sonraki.t === 'ek') ? 3 : 0;
  izEl.innerHTML = renkli.map((x) => `<i style="background:${renk(SIRA[x.c])}"></i>`).join('');
  izEl.style.width = (renkli.length / (SORULAR.length + ekSayi)) * 100 + '%';
  if (!sonraki) return;
  const anaNo = g.filter((x) => x.adim.t === 'ana').length + 1;
  const ekNo = g.filter((x) => x.adim.t === 'ek').length + 1;
  adimYaz({ ana: `Soru ${anaNo} / ${SORULAR.length}`, ne: 'Ara soru', ek: `Ek soru ${ekNo} / 3` }[sonraki.t] || '');
}

function soruIcerik(a) {
  if (a.t === 'ne') {
    return {
      bolum: 'Ara soru', baglam: `“${a.q.s[SIRA.indexOf(a.secilen)]}” dedin.`, soru: NE_ZAMAN.soru,
      aciklama: 'Bu cevap şu ana kadarki cevaplarınla çelişiyor. Ne zamandan beri böyle olduğu, doğuştan mı sonradan mı olduğunu gösterir.',
      secenekler: NE_ZAMAN.s.map((x) => x.metin)
    };
  }
  return { bolum: a.q.bolum, soru: a.q.soru, secenekler: a.q.s, renkler: true };
}

function ilerle(yon) {
  const { sonraki } = akis(cevaplar);
  cubukGuncelle(sonraki);
  if (!sonraki) return tesekkur();
  const v = soruIcerik(sonraki);
  kilit = true;
  degistir(`
    <div class="kart">
      <p class="bolum" data-sira><span class="nokta"></span>${esc(v.bolum)}</p>
      ${v.baglam ? `<p class="baglam" data-sira>${esc(v.baglam)}</p>` : ''}
      <h2 data-sira>${esc(v.soru)}</h2>
      ${v.aciklama ? `<p class="aciklama" data-sira>${esc(v.aciklama)}</p>` : ''}
      <div class="secenekler" role="group" aria-label="${esc(v.soru)}">
        ${v.secenekler.map((s, i) => `
          <button class="secenek" type="button" data-i="${i}" data-sira style="--c:${v.renkler ? renk(SIRA[i]) : 'var(--murekkep)'}">
            <kbd>${i + 1}</kbd><span>${esc(s)}</span>${TIK}
          </button>`).join('')}
      </div>
      <div class="soru-alt" data-sira>${GERI_BTN}</div>
    </div>`, yon).then((el) => {
    kilit = false;
    el.querySelector('[data-geri]').addEventListener('click', geri);
    el.querySelectorAll('.secenek').forEach((b) => b.addEventListener('click', (e) => sec(+b.dataset.i, e)));
  });
}

async function sec(i, olay) {
  if (kilit || ekran !== 'test') return;
  const btn = sahne.querySelector(`.secenek[data-i="${i}"]`);
  if (!btn) return;
  kilit = true;
  // Renk, tıklanan noktadan dalga gibi yayılır (klavyede ortadan).
  const r = btn.getBoundingClientRect();
  const x = olay && olay.clientX ? olay.clientX - r.left : r.width / 2;
  const y = olay && olay.clientY ? olay.clientY - r.top : r.height / 2;
  btn.style.setProperty('--x', x + 'px');
  btn.style.setProperty('--y', y + 'px');
  btn.classList.add('secili');
  btn.parentElement.classList.add('kilitli');
  if (!azHareket) {
    btn.animate([{ transform: 'scale(0.985)' }, { transform: 'scale(1.01)' }, { transform: 'scale(1)' }], { duration: 420, easing: E });
    btn.parentElement.querySelectorAll('.secenek:not(.secili)').forEach((o) =>
      o.animate([{ transform: 'none' }, { transform: 'translateY(3px)' }], { duration: 300, easing: E, fill: 'forwards' }));
  }
  cevaplar.push(i);
  await bekle(azHareket ? 0 : 480);
  ilerle(1);
}

function geri() {
  if (kilit) return;
  if (ekran === 'form') return giris();
  if (ekran === 'hastalik') return formGoster();
  if (ekran !== 'test') return;
  if (cevaplar.length <= 1) return hastalikSor(-1);
  cevaplar.pop();
  ilerle(-1);
}

// ---------- 4. Teşekkür ve gönderim ----------
function tesekkur() {
  ekran = 'bitti';
  geriBtn.hidden = true;
  adimYaz('');
  const gonderim = bagli()
    ? ekle('basvurular', {
        ad_soyad: kisi.ad, eposta: kisi.eposta, sehir: kisi.sehir,
        yas: +kisi.yas, kvkk_onay: kisi.kvkk, veli_onay: kisi.veli, cevaplar, hastalik, oturum
      })
    : Promise.reject(new Error('Supabase bağlantısı ayarlanmamış (assets/config.js)'));
  const gosterildi = Date.now();

  degistir(`
    <div class="tesekkur">
      <div class="onay" id="onay" data-durum="gidiyor" data-sira aria-live="polite">
        <span class="onay-nokta" aria-hidden="true"><i></i><i></i><i></i></span>
        <svg class="onay-svg" viewBox="0 0 64 64" aria-hidden="true">
          <circle class="onay-dolgu" cx="32" cy="32" r="27"/>
          <circle class="onay-halka" cx="32" cy="32" r="27"/>
          <path class="onay-tik" d="M20.5 33l7.5 7.5 15.5-17"/>
        </svg>
        <span class="onay-yazi">Gönderildi</span>
      </div>
      <h1 data-sira id="tesekkur-baslik">Cevaplarınız incelenmek üzere Uzmana iletildi, Teşekkür ederiz.</h1>
      <div class="eylem" data-sira><button class="btn ikincil" id="yeniden" type="button">Yeniden Başla</button></div>
    </div>`).then((el) => {
    el.querySelector('#yeniden').addEventListener('click', giris);
    gonderim
      .then(async () => { ekle('etkinlikler', { oturum, tur: 'gonderildi' }).catch(() => {}); await bekle(Math.max(0, 2200 - (Date.now() - gosterildi))); onayla(el); })
      .catch(async (h) => { console.warn(h); await bekle(Math.max(0, 900 - (Date.now() - gosterildi))); hataGoster(el, h.durum === 429); });
  });
}

function onayla(el) {
  const o = el.querySelector('#onay');
  if (!o) return;
  o.dataset.durum = 'tamam';
  if (azHareket) { sesCal(); return; }
  const halka = o.querySelector('.onay-halka');
  const dolgu = o.querySelector('.onay-dolgu');
  const tik = o.querySelector('.onay-tik');
  const yazi = o.querySelector('.onay-yazi');
  o.querySelector('.onay-nokta').animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(0.6)' }], { duration: 200, fill: 'forwards' });
  halka.animate([{ strokeDashoffset: 170 }, { strokeDashoffset: 0 }], { duration: 520, easing: E, fill: 'forwards' });
  dolgu.animate([{ transform: 'scale(0.2)', opacity: 0 }, { transform: 'scale(1.08)', opacity: 1, offset: 0.7 }, { transform: 'scale(1)', opacity: 1 }], { duration: 520, delay: 320, easing: E, fill: 'both' });
  tik.animate([{ strokeDashoffset: 34 }, { strokeDashoffset: 0 }], { duration: 340, delay: 560, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'both' });
  setTimeout(sesCal, 560);
  o.animate([{ boxShadow: '0 0 0 0 color-mix(in srgb, var(--basari) 35%, transparent)' }, { boxShadow: '0 0 0 18px color-mix(in srgb, var(--basari) 0%, transparent)' }], { duration: 900, delay: 700, easing: 'ease-out' });
  yazi.animate([{ opacity: 0, transform: 'translateX(-8px)', filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 520, delay: 720, easing: E, fill: 'both' });
}

function hataGoster(el, sinir) { // sinir: veritabanındaki saatlik gönderim sınırı doldu
  const o = el.querySelector('#onay');
  if (!o) return;
  o.dataset.durum = 'hata';
  o.querySelector('.onay-yazi').textContent = 'Gönderilemedi';
  el.querySelector('#tesekkur-baslik').textContent = sinir
    ? 'Bu internet bağlantısından kısa sürede çok fazla test gönderildi. Bu sayfayı kapatmadan bir saat sonra tekrar dene.'
    : 'Cevapların gönderilemedi. İnternet bağlantını kontrol edip tekrar dene.';
  const eylem = el.querySelector('.eylem');
  if (!eylem.querySelector('#tekrar')) {
    eylem.insertAdjacentHTML('afterbegin', '<button class="btn" id="tekrar" type="button">Tekrar dene</button>');
    eylem.querySelector('#tekrar').addEventListener('click', tesekkur);
  }
}

// ---------- Tema ----------
function temaDegistir(e) {
  const kok = document.documentElement;
  const koyu = kok.dataset.tema !== 'koyu';
  const uygula = () => {
    if (koyu) kok.dataset.tema = 'koyu'; else delete kok.dataset.tema;
    try { localStorage.setItem('tema', koyu ? 'koyu' : 'acik'); } catch (_) { /* bu oturumla sınırlı */ }
  };
  if (azHareket || !document.startViewTransition) return uygula();
  const r = e.currentTarget.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  kok.style.setProperty('--tx', x + 'px');
  kok.style.setProperty('--ty', y + 'px');
  kok.style.setProperty('--tr', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
  document.startViewTransition(uygula);
}

// ---------- Olaylar ----------
geriBtn.addEventListener('click', geri);
document.getElementById('tema').addEventListener('click', temaDegistir);
document.addEventListener('keydown', (e) => {
  if (ekran !== 'test' || e.target.closest('input, textarea')) return;
  if (e.key === 'Backspace') { e.preventDefault(); geri(); return; }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 4) sec(n - 1);
});

giris();

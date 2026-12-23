const sahne = document.getElementById('sahne');
const geriBtn = document.getElementById('geri');
const adimEl = document.getElementById('adim');
const izEl = document.getElementById('iz');
const E = 'cubic-bezier(0.2, 0.8, 0.2, 1)';
const azHareket = matchMedia('(prefers-reduced-motion: reduce)').matches;

let cevaplar = null; // null: giriş ekranı
let hastalik = null; // { k: [...], diger } — hastalik.js; null: henüz sorulmadı
let kilit = false;

const TIK = '<svg class="tik" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const renk = (k) => `var(--m-${k})`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- Ekran geçişi ----------
async function degistir(html, yon = 1) {
  const eski = sahne.firstElementChild;
  if (eski && !azHareket) {
    await eski.animate(
      [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${-10 * yon}px)` }],
      { duration: 180, easing: 'ease-in', fill: 'forwards' }
    ).finished;
  }
  sahne.innerHTML = `<section class="ekran">${html}</section>`;
  sahne.scrollTop = 0;
  const yeni = sahne.firstElementChild;
  if (azHareket) return yeni;
  yeni.animate(
    [{ opacity: 0, transform: `translateY(${16 * yon}px)` }, { opacity: 1, transform: 'none' }],
    { duration: 360, easing: E }
  );
  yeni.querySelectorAll('[data-sira]').forEach((el, i) => {
    el.animate(
      [{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }],
      { duration: 360, delay: 80 + i * 45, easing: E, fill: 'backwards' }
    );
  });
  return yeni;
}

// ---------- Mizaç çarkı ----------
// Kânûn düzeni: üstte sıcak, altta soğuk; solda nemli, sağda kuru.
const KONUM = { d: [-1, -1], s: [1, -1], v: [1, 1], b: [-1, 1] };
function dilim(k, r, c = 200) {
  // Saat yönünde çeyrek yay: önce yatay ya da dikey kenar, sonra yay.
  const bas = { d: [c - r, c], s: [c, c - r], v: [c + r, c], b: [c, c + r] }[k];
  const son = { d: [c, c - r], s: [c + r, c], v: [c, c + r], b: [c - r, c] }[k];
  return `M${c} ${c}L${bas[0]} ${bas[1]}A${r} ${r} 0 0 1 ${son[0]} ${son[1]}Z`;
}
function cark(yuzde) {
  const R = 170, c = 200;
  const enBuyuk = yuzde ? Math.max(...SIRA.map((k) => yuzde[k])) : 1;
  let s = `<svg viewBox="-36 -8 472 420" role="img" aria-label="${yuzde ? 'Mizaç dağılımı' : 'Dört mizaç'}">`;
  [0.25, 0.5, 0.75, 1].forEach((f) => { s += `<circle class="rehber" cx="${c}" cy="${c}" r="${R * f}"/>`; });
  SIRA.forEach((k) => {
    s += `<path d="${dilim(k, R, c)}" style="fill:${renk(k)}" opacity="${yuzde ? 0.1 : 0.16}"/>`;
    if (yuzde && yuzde[k] > 0) {
      const r = Math.max(R * Math.sqrt(yuzde[k] / enBuyuk), 18);
      s += `<path class="dilim" data-k="${k}" d="${dilim(k, r, c)}" style="fill:${renk(k)}" opacity="0.9"/>`;
    }
  });
  s += `<line class="eksen" x1="${c - R - 8}" y1="${c}" x2="${c + R + 8}" y2="${c}"/><line class="eksen" x1="${c}" y1="${c - R - 8}" x2="${c}" y2="${c + R + 8}"/>`;
  s += `<text class="eksen-ad" x="${c}" y="${c - R - 16}">Sıcak</text><text class="eksen-ad" x="${c}" y="${c + R + 26}">Soğuk</text>`;
  s += `<text class="eksen-ad" x="${c - R - 14}" y="${c + 4}" text-anchor="end" style="text-anchor:end">Nemli</text><text class="eksen-ad" x="${c + R + 14}" y="${c + 4}" style="text-anchor:start">Kuru</text>`;
  SIRA.forEach((k) => {
    const [x, y] = KONUM[k];
    const tx = c + x * R * 0.5, ty = c + y * R * 0.5;
    s += `<text class="dilim-ad" x="${tx}" y="${ty}" style="fill:${yuzde && yuzde[k] >= 20 ? 'var(--murekkep-ust)' : renk(k)}">${MIZAC[k].ad}</text>`;
    s += `<text class="dilim-yuzde" x="${tx}" y="${ty + 18}" ${yuzde && yuzde[k] >= 20 ? 'style="fill:var(--murekkep-ust);opacity:.85"' : ''}>${yuzde ? '%' + yuzde[k] : MIZAC[k].unsur}</text>`;
  });
  return s + '</svg>';
}
function carkCanlandir(kok) {
  if (azHareket) return;
  kok.querySelectorAll('.dilim').forEach((el, i) => {
    el.animate([{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 700, delay: 200 + i * 90, easing: E, fill: 'backwards' });
  });
  kok.querySelectorAll('.dolu').forEach((el, i) => {
    el.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 700, delay: 300 + i * 70, easing: E, fill: 'backwards' });
  });
}

// ---------- Üst çubuk ve iz ----------
function gecmis() {
  return cevaplar.map((c, i) => ({ adim: akis(cevaplar.slice(0, i)).sonraki, c }));
}
function cubukGuncelle(sonraki) {
  geriBtn.hidden = !cevaplar;
  if (!cevaplar) { adimEl.textContent = ''; izEl.innerHTML = ''; izEl.style.width = '0'; return; }
  const g = gecmis();
  const renkli = g.filter((x) => x.adim.t === 'ana' || x.adim.t === 'ek');
  const ekSayi = g.some((x) => x.adim.t === 'ek') || (sonraki && sonraki.t === 'ek') ? 3 : 0;
  const toplam = SORULAR.length + ekSayi;
  izEl.innerHTML = renkli.map((x) => `<i style="background:${renk(SIRA[x.c])}"></i>`).join('');
  izEl.style.width = (renkli.length / toplam) * 100 + '%';
  if (!sonraki) { adimEl.textContent = 'Sonuç'; return; }
  const anaNo = g.filter((x) => x.adim.t === 'ana').length + 1;
  const ekNo = g.filter((x) => x.adim.t === 'ek').length + 1;
  adimEl.textContent = {
    yas: 'Başlarken',
    ana: `Soru ${anaNo} / ${SORULAR.length}`,
    ne: 'Ara soru',
    ek: `Ek soru ${ekNo} / 3`
  }[sonraki.t];
}

// ---------- Ekranlar ----------
function giris() {
  cevaplar = null; hastalik = null;
  cubukGuncelle(null);
  degistir(`
    <div class="giris">
      <div>
        <p class="ust-etiket" data-sira>Mizaç ilmi · İbn Sînâ, el-Kânûn</p>
        <h1 data-sira>Doğuştan gelen mizacını ve bugün baskın gelen hıltı bul</h1>
        <p class="ozet" data-sira>${SORULAR.length} soru. Bir cevabın mizacınla çelişirse “ne zamandır?” diye ayrıca sorulur, böylece cibillî mizaç ile galebe ayrılır.</p>
        <div class="eylem" data-sira>
          <button class="btn" id="basla" type="button">Teste başla <kbd>Enter</kbd></button>
          <span class="ipucu">Yaklaşık 4 dakika</span>
        </div>
        <p class="not" data-sira>Mizaç ilmi tarihî ve kültürel bir bilgi geleneğidir. Bu değerlendirme tıbbi teşhis veya tedavi yerine geçmez.</p>
      </div>
      <div class="cark" data-sira>${cark(null)}</div>
    </div>`).then((el) => el.querySelector('#basla').addEventListener('click', basla));
}

function basla() { if (cevaplar) return; cevaplar = []; hastalikSor(1); }

// Testin ilk sorusu. Cevap puana katılmaz, sonuçta uzmanın o hastalık için yazdığı öneriyi getirir.
function hastalikSor(yon) {
  const onceki = hastalik;
  hastalik = null;
  cubukGuncelle(null);
  geriBtn.hidden = false;
  adimEl.textContent = 'Başlarken';
  kilit = true;
  degistir(hastalikHtml(onceki), yon).then((el) => {
    kilit = false;
    hastalikBagla(el, { geri, bitti: async (s) => { kilit = true; await bekle(azHareket ? 0 : 320); hastalik = s; ilerle(1); } });
  });
}

function soruHtml(a) {
  if (a.t === 'yas') {
    return { bolum: 'Başlarken', soru: YAS.soru, aciklama: 'Her yaş dönemi bir hılta meyleder. Puana katılmaz, sonuçta not olarak gösterilir.', secenekler: YAS.s.map((x) => x.metin) };
  }
  if (a.t === 'ne') {
    const metin = a.q.s[SIRA.indexOf(a.secilen)];
    return {
      bolum: 'Ara soru · galebe kontrolü',
      baglam: `“${metin}” dedin.`,
      soru: NE_ZAMAN.soru,
      aciklama: 'Bu cevap şu ana kadarki mizacınla çelişiyor. Sonradan başladıysa galebe olabilir.',
      secenekler: NE_ZAMAN.s.map((x) => x.metin)
    };
  }
  return { bolum: a.q.bolum, soru: a.q.soru, secenekler: a.q.s, renkler: true };
}

function ilerle(yon) {
  const { sonraki } = akis(cevaplar);
  cubukGuncelle(sonraki);
  if (!sonraki) return sonucGoster();
  const v = soruHtml(sonraki);
  const html = `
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
      <div class="soru-alt" data-sira>
        ${GERI_BTN}
        <p class="alt-ipucu"><kbd>1</kbd>–<kbd>${v.secenekler.length}</kbd> ile seç, <kbd>Backspace</kbd> ile geri dön</p>
      </div>
    </div>`;
  kilit = true;
  degistir(html, yon).then((el) => {
    kilit = false;
    el.querySelector('[data-geri]').addEventListener('click', geri);
    el.querySelectorAll('.secenek').forEach((b) => b.addEventListener('click', () => sec(+b.dataset.i)));
  });
}

async function sec(i) {
  if (kilit || !cevaplar) return;
  const btn = sahne.querySelector(`.secenek[data-i="${i}"]`);
  if (!btn) return;
  kilit = true;
  btn.classList.add('secili');
  btn.parentElement.classList.add('kilitli');
  if (!azHareket) btn.animate([{ transform: 'scale(0.985)' }, { transform: 'scale(1)' }], { duration: 260, easing: E });
  cevaplar.push(i);
  await bekle(azHareket ? 0 : 420);
  ilerle(1);
}

function geri() {
  if (kilit || !cevaplar) return;
  if (!hastalik) return giris();
  if (!cevaplar.length) return hastalikSor(-1);
  cevaplar.pop();
  ilerle(-1);
}

// ---------- Tema ----------
function temaDegistir(e) {
  const kok = document.documentElement;
  const koyu = kok.dataset.tema !== 'koyu';
  const uygula = () => {
    if (koyu) kok.dataset.tema = 'koyu'; else delete kok.dataset.tema;
    try { localStorage.setItem('tema', koyu ? 'koyu' : 'acik'); } catch (_) { /* depolama yoksa sadece bu oturum */ }
  };
  if (azHareket || !document.startViewTransition) return uygula();
  // Yeni tema butonun ortasından açılan bir daireyle gelir.
  const r = e.currentTarget.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  kok.style.setProperty('--tx', x + 'px');
  kok.style.setProperty('--ty', y + 'px');
  kok.style.setProperty('--tr', Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 'px');
  document.startViewTransition(uygula);
}

// ---------- Dengeleme planı ----------
const IKON_EVET = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const IKON_HAYIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
const IKON_INDIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 19h14"/></svg>';
const liste = (a) => `<ul class="liste">${a.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;

function plan(k, tur) {
  const m = MIZAC[k], p = m[tur], cib = tur === 'cibilli';
  return `<div class="plan" style="--pc:${renk(k)}">
    <div class="plan-ust">
      <span class="etiket">${cib ? `${m.ad} mizacın cibillî ise · sağlık benzeriyle korunur` : `${m.hilt} galebe ise · hastalık zıddıyla tedavi edilir`}</span>
      <p>${esc(p.ilke)}</p>
    </div>
    <div class="plan-govde">
      <div><h4>Ne yapmalı</h4>${liste(p.yap)}</div>
      <div class="besin">
        <div class="evet"><h4>${IKON_EVET}${cib ? 'Çoğunlukla bunları ye' : 'Bunlara ağırlık ver'}</h4>${liste(p.faydali)}</div>
        <div class="hayir"><h4>${IKON_HAYIR}${cib ? 'Ölçülü ye, aşırıya kaçma' : 'Bir süre uzak dur'}</h4>${liste(cib ? p.olculu : p.kacin)}</div>
      </div>
      <div><h4>Nasıl yemeli · ıslah</h4><div class="etiketler">${m.islah.map((x) => `<span>${esc(x)}</span>`).join('')}</div></div>
    </div>
  </div>`;
}

// İlk sekme hep cibillî koruma; ikinci sekme gerçek galebe ya da "galebe olursa".
function planlar(r) {
  return [
    { k: r.ilk, tur: 'cibilli', ad: `${MIZAC[r.ilk].ad} · cibillî` },
    r.galebe
      ? { k: r.galebe, tur: 'galebe', ad: `${MIZAC[r.galebe].hilt} · galebe` }
      : { k: r.ilk, tur: 'galebe', ad: `${MIZAC[r.ilk].ad} galebe olursa` }
  ];
}

function sekmeKur(kok, r) {
  const ps = planlar(r);
  const alan = kok.querySelector('#plan-alan');
  const gosterge = kok.querySelector('.sekme-gosterge');
  const sekmeler = [...kok.querySelectorAll('.sekme')];
  const yerlestir = (b) => { gosterge.style.width = b.offsetWidth + 'px'; gosterge.style.transform = `translateX(${b.offsetLeft}px)`; };
  let secili = -1;

  const sec = async (i, odak) => {
    if (i === secili && alan.innerHTML) return;
    const yon = i > secili ? 1 : -1;
    secili = i;
    sekmeler.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
    if (odak) sekmeler[i].focus();
    yerlestir(sekmeler[i]);
    let cikis = null;
    if (alan.innerHTML && !azHareket) {
      cikis = alan.animate([{ opacity: 1 }, { opacity: 0, transform: `translateX(${-12 * yon}px)` }], { duration: 140, easing: 'ease-in', fill: 'forwards' });
      await cikis.finished;
    }
    alan.innerHTML = plan(ps[i].k, ps[i].tur);
    cikis?.cancel(); // forwards dolgusu kalırsa yeni plan görünmez
    if (!azHareket) {
      alan.animate([{ opacity: 0, transform: `translateX(${16 * yon}px)` }, { opacity: 1, transform: 'none' }], { duration: 300, easing: E });
      alan.querySelectorAll('li, .etiketler span').forEach((el, j) =>
        el.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 280, delay: 60 + j * 18, easing: E, fill: 'backwards' }));
    }
  };

  sekmeler.forEach((b, i) => {
    b.addEventListener('click', () => sec(i));
    b.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); sec((i + 1) % sekmeler.length, true); }
    });
  });
  sec(r.galebe ? 1 : 0);
  gosterge.style.transition = 'none';
  yerlestir(sekmeler[secili]);
  requestAnimationFrame(() => { gosterge.style.transition = ''; });
}

// ---------- Bildirim ----------
let bildirimZaman;
function bildirim(metin, eylem, kalici = false) {
  document.querySelector('.bildirim')?.remove();
  clearTimeout(bildirimZaman);
  const el = document.createElement('div');
  el.className = 'bildirim';
  el.setAttribute('role', 'status');
  el.innerHTML = `<span>${esc(metin)}</span>${eylem ? `<button type="button">${esc(eylem.ad)}</button>` : ''}`;
  if (eylem) el.querySelector('button').addEventListener('click', eylem.yap);
  document.body.appendChild(el);
  if (!azHareket) el.animate([{ opacity: 0, transform: 'translate(-50%, 12px)' }, { opacity: 1, transform: 'translate(-50%, 0)' }], { duration: 280, easing: E });
  if (kalici) return;
  bildirimZaman = setTimeout(async () => {
    if (!azHareket) await el.animate([{ opacity: 1 }, { opacity: 0, transform: 'translate(-50%, 8px)' }], { duration: 200, fill: 'forwards' }).finished;
    el.remove();
  }, 5000);
}

// ---------- Ortak parçalar ----------
function galebeBlok(r) {
  const m = MIZAC[r.ilk];
  if (!r.galebe) {
    return `<div class="blok" data-sira>
      <h3><span class="nokta" style="background:${renk(r.ilk)}"></span>Belirgin bir galebe görünmüyor</h3>
      <p>Sonradan başlayan şikâyetlerin tek bir hılta toplanmıyor. Kânûn'a göre sağlık benzeriyle korunur; mizacına uygun düzeni sürdürmen yeterli.</p>
    </div>`;
  }
  const g = MIZAC[r.galebe];
  return `<div class="blok" data-sira>
    <h3><span class="nokta" style="background:${renk(r.galebe)}"></span>Şu an baskın gelen: ${g.hilt} (galebe)</h3>
    <p>Son dönemde başlayan şikâyetlerin ${g.ad.toLowerCase()} yönde. ${r.galebe === r.ilk ? `Bu, kendi ${m.ad.toLowerCase()} mizacının aşırıya kaçtığını gösterir.` : `Doğuştan gelen ${m.ad.toLowerCase()} mizacından farklı bir hılt baskın gelmiş.`}</p>
    <p>Dengeleme sadece galebeye yapılır; cibillî mizaç değiştirilmez. Galebe planı aşağıda.</p>
  </div>`;
}
// Danışanın hastalığı ve uzmanın Katalog'da o hastalık için yazdığı öneri (hastalikOneri: uzman.js).
const hastalikBlok = () => {
  const adlar = hastalikAdlari(hastalik);
  return adlar.length ? `<div class="blok" data-sira><h3>Belirttiğin hastalık</h3>${adlar.map((ad) => {
    const oneri = hastalikOneri(ad);
    return `<p><b>${esc(ad)}</b>${oneri ? `: ${esc(oneri)}` : ''}</p>`;
  }).join('')}</div>` : '';
};
const yasBlok = (r) => `<div class="blok" data-sira>
    <h3><span class="nokta" style="background:${renk(r.yas)}"></span>Yaş dönemin</h3>
    <p>Yaş dönemin ${MIZAC[r.yas].hilt.toLowerCase()} hıltına meyleder (Gholizadeh & Bayrami). Bu, mizacının değil yaşının etkisidir.</p>
  </div>`;
const sitteBlok = () => `<div class="sitte">${GENEL.sitte.map((x, i) => `<span><b>${i + 1}</b>${x}</span>`).join('')}</div>`;
const cubuklar = (r) => SIRA.slice().sort((a, b) => r.yuzde[b] - r.yuzde[a]).map((k) => `
    <div class="cubuk"><span>${MIZAC[k].ad}</span><div class="yol"><div class="dolu" style="width:${r.yuzde[k]}%;background:${renk(k)}"></div></div><span class="y">%${r.yuzde[k]}</span></div>`).join('');
const baslikAd = (r) => (r.karma ? `${MIZAC[r.ilk].ad} – ${MIZAC[r.ikinci].ad}` : MIZAC[r.ilk].ad);
const olgular = (m) => `
    <div><dt>Nitelik</dt><dd>${m.nitelik}</dd></div>
    <div><dt>Unsur</dt><dd>${m.unsur}</dd></div>
    <div><dt>Mevsim · gün</dt><dd>${m.mevsim} · ${m.gun}</dd></div>
    <div><dt>Hılt</dt><dd>${m.hilt}</dd></div>`;
const portre = (r) => `${MIZAC[r.ilk].portre}${r.karma ? ` İkinci sıradaki ${MIZAC[r.ikinci].ad.toLowerCase()} mizaç çok yakın, karma bir yapın var.` : ''}`;
const ikili = (m) => `<div class="ikili" data-sira>
    <div class="blok"><h3>Güçlü yönlerin</h3><p>${m.guclu}</p></div>
    <div class="blok"><h3>Dikkat etmen gereken zaman</h3><p>${m.dikkat}</p></div>
  </div>`;

// ---------- Sonuç ----------
function sonucGoster() {
  const r = sonuc(cevaplar);
  const m = MIZAC[r.ilk];
  const ps = planlar(r);

  cubukGuncelle(null);
  degistir(`
    <div class="sonuc">
      <div class="cark" data-sira>${cark(r.yuzde)}</div>
      <div>
        <p class="ust-etiket" data-sira>Cibillî mizacın</p>
        <h1 data-sira style="color:${renk(r.ilk)}">${baslikAd(r)}</h1>
        <dl class="olgular" data-sira>${olgular(m)}</dl>
        <p class="portre" data-sira>${portre(r)}</p>
        <div class="cubuklar" data-sira>${cubuklar(r)}</div>
        ${ikili(m)}
        ${galebeBlok(r)}
        ${yasBlok(r)}
        ${hastalikBlok()}

        <h2 class="bolum-baslik" data-sira>Dengeleme planı</h2>
        <p class="bolum-alt" data-sira>Cibillî mizaç korunur, galebe zıddıyla dengelenir. İki durumu sekmelerle karşılaştırabilirsin.</p>
        <div class="sekmeler" role="tablist" aria-label="Dengeleme planı" data-sira>
          <span class="sekme-gosterge" aria-hidden="true"></span>
          ${ps.map((p, i) => `<button class="sekme" role="tab" type="button" id="sekme-${i}" aria-controls="plan-alan"><span class="nokta" style="background:${renk(p.k)}"></span>${p.ad}</button>`).join('')}
        </div>
        <div id="plan-alan" role="tabpanel" data-sira></div>

        <h2 class="bolum-baslik" data-sira>Sağlığın altı zorunlu şartı</h2>
        <p class="bolum-alt" data-sira>Sitte-i Zarûriyye. Dengeleme sadece yemekle olmaz; bu altısı birlikte düzenlenir.</p>
        <div data-sira>${sitteBlok()}</div>

        <p class="uyari" data-sira>${GENEL.uyari} Bu sonuç bir öğrenme ve kendini tanıma aracıdır; mizaç ilmi tarihî bir gelenektir ve tıbbi teşhis veya tedavi yerine geçmez.</p>
        <div class="eylem" data-sira>
          <button class="btn" id="pdf" type="button">${IKON_INDIR}PDF olarak indir</button>
          <button class="btn ikincil" id="yeniden" type="button">Yeniden başla</button>
          <button class="btn ikincil" id="son" type="button">Son soruya dön</button>
        </div>
      </div>
    </div>`).then((el) => {
    carkCanlandir(el);
    sekmeKur(el, r);
    el.querySelector('#pdf').addEventListener('click', (e) => pdfIndir(r, e.currentTarget));
    el.querySelector('#yeniden').addEventListener('click', giris);
    el.querySelector('#son').addEventListener('click', geri);
  });
}

// ---------- PDF ----------
function raporDoldur(r) {
  const m = MIZAC[r.ilk];
  const tarih = new Date().toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  document.getElementById('rapor').innerHTML = `
    <div class="r-ust">
      <div class="marka">${document.querySelector('.marka').innerHTML}</div>
      <span>Mizaç değerlendirme raporu · ${tarih}</span>
    </div>
    <div class="r-hero">
      <div>
        <p class="r-etiket">Cibillî mizacın</p>
        <h1 style="color:${renk(r.ilk)}">${baslikAd(r)}</h1>
        <dl class="olgular">${olgular(m)}</dl>
        <p class="portre">${portre(r)}</p>
      </div>
      <div class="cark">${cark(r.yuzde)}</div>
    </div>
    <div class="cubuklar">${cubuklar(r)}</div>
    ${ikili(m)}
    <div class="ikili">${galebeBlok(r)}${yasBlok(r)}</div>
    ${hastalikBlok()}
    <h2 class="r-baslik">Dengeleme planı</h2>
    <p class="bolum-alt">Cibillî mizaç benzeriyle korunur, galebe zıddıyla dengelenir.</p>
    ${planlar(r).map((p) => plan(p.k, p.tur)).join('')}
    <h2 class="r-baslik">Sağlığın altı zorunlu şartı</h2>
    <p class="bolum-alt">Sitte-i Zarûriyye. Dengeleme bu altısının birlikte düzenlenmesiyle olur.</p>
    ${sitteBlok()}
    <div class="r-alt">
      <p>${GENEL.uyari}</p>
      <p>Mizaç ilmi tarihî ve kültürel bir bilgi geleneğidir; bu rapor tıbbi teşhis veya tedavi yerine geçmez. Kaynaklar: İbn Sînâ, el-Kânûn fi't-Tıb; Gholizadeh & Bayrami, İnsan Mizaçları ve Sağlıklı Beslenme.</p>
    </div>`;
}

async function pdfIndir(r, btn) {
  raporDoldur(r);
  if (!window.fdr) return window.print(); // tarayıcıda denerken
  btn.disabled = true;
  try {
    const ad = await window.fdr.pdfKaydet(`FDRVerse Mizac Sonucu ${new Date().toISOString().slice(0, 10)}.pdf`);
    if (ad) bildirim(`Kaydedildi: ${ad}`, { ad: 'Aç', yap: () => window.fdr.pdfAc() });
  } catch (e) {
    bildirim('PDF kaydedilemedi. Klasöre yazma iznini kontrol edip tekrar dene.');
  } finally {
    btn.disabled = false;
  }
}

// ---------- Klavye ----------
geriBtn.addEventListener('click', geri);
document.getElementById('tema').addEventListener('click', temaDegistir);
document.addEventListener('keydown', (e) => {
  if (document.body.dataset.mod === 'uzman') return;
  if (e.target.closest && e.target.closest('.sekmeler')) return;
  if (!cevaplar) { if (e.key === 'Enter' && !(e.target.closest('button') && e.target.id !== 'basla')) basla(); return; }
  if (e.target.closest && e.target.closest('input')) return;
  if (e.key === 'Backspace' || e.key === 'ArrowLeft') { e.preventDefault(); geri(); return; }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 4) sec(n - 1);
});

// Güncelleme hazır olunca kalıcı bildirim; doktor kapatmazsa program kapanırken kurulur.
window.fdr?.guncellemeHazir?.((surum) => bildirim(`Yeni sürüm hazır (${surum})`, { ad: 'Yeniden başlat', yap: () => window.fdr.guncellemeKur() }, true));
window.fdr?.surum?.().then((v) => { document.title = `FDRVerse Mizaç ${v}`; });

giris();

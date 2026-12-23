// Başlangıçtaki hastalık sorusu. assets/ ve masaustu/src/ kopyaları aynı olmalı (test.js denetler).
// Seçim { k: ['karaciger'], diger: '' } biçiminde tutulur; hastalık yoksa ikisi de boştur. Hastalığa göre öneriyi uzman panelinden uzman yazar.
const HASTALIKLAR = [
  { k: 'karaciger', ad: 'Karaciğer' },
  { k: 'safra', ad: 'Safra kesesi' },
  { k: 'mide', ad: 'Mide, bağırsak' },
  { k: 'kalp', ad: 'Kalp, damar, tansiyon' },
  { k: 'seker', ad: 'Şeker (diyabet)' },
  { k: 'bobrek', ad: 'Böbrek' },
  { k: 'akciger', ad: 'Akciğer, astım' },
  { k: 'tiroid', ad: 'Tiroid' },
  { k: 'eklem', ad: 'Eklem, romatizma' },
  { k: 'cilt', ad: 'Cilt' }
];
const HASTALIK_YOK = () => ({ k: [], diger: '' });
const hastalikAdlari = (h) => [...HASTALIKLAR.filter((x) => Array.isArray(h?.k) && h.k.includes(x.k)).map((x) => x.ad), ...(h?.diger ? [String(h.diger)] : [])];

// ---------- Soru ekranı: esc, TIK gibi yardımcılar sayfanın kendi betiğinden gelir ----------
const GERI_BTN = '<button class="btn ikincil geri-btn" type="button" data-geri><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>Geri</button>';
function hastalikHtml(h) {
  const secenek = (k, ad, acik) => `<button class="secenek" type="button" data-h="${k}" aria-pressed="${acik}" data-sira>
    <span>${ad}</span>${TIK}</button>`;
  return `
    <div class="kart">
      <p class="bolum" data-sira><span class="nokta"></span>Başlarken</p>
      <h2 data-sira>Hâlihazırda bir hastalığın var mı?</h2>
      <p class="aciklama" data-sira>Uzman, önerilerini buna göre hazırlar. Test puanını etkilemez.</p>
      <div class="secenekler">${secenek('yok', 'Hayır, hastalığım yok', false)}</div>
      <p class="hastalik-baslik" id="h-var" data-sira>Şu hastalığım var <span>birden fazla seçebilirsin</span></p>
      <div class="secenekler hastaliklar" role="group" aria-labelledby="h-var">
        ${HASTALIKLAR.map((x) => secenek(x.k, x.ad, !!h?.k.includes(x.k))).join('')}
        ${secenek('diger', 'Başka bir hastalık', !!h?.diger)}
      </div>
      <div class="diger-alan" ${h?.diger ? '' : 'hidden'}>
        <label for="h-diger">Hastalığın adı</label>
        <input id="h-diger" type="text" maxlength="120" autocomplete="off" value="${esc(h?.diger || '')}" aria-describedby="h-hata">
      </div>
      <p class="soru-hata" id="h-hata" role="alert"></p>
      <div class="soru-alt" data-sira>${GERI_BTN}<button class="btn" type="button" id="h-devam">Devam et</button></div>
    </div>`;
}
// bitti(secim): "Hayır" hemen, diğerleri "Devam et" ile ilerler.
function hastalikBagla(el, { bitti, geri }) {
  const btnler = [...el.querySelectorAll('[data-h]')];
  const alan = el.querySelector('.diger-alan'), inp = el.querySelector('#h-diger'), hata = el.querySelector('#h-hata');
  const isaretle = (b, v) => { b.setAttribute('aria-pressed', v); b.classList.toggle('secili', v); };
  const secili = (k) => btnler.find((b) => b.dataset.h === k).getAttribute('aria-pressed') === 'true';
  let gitti = false;
  const git = (s) => { if (!gitti) { gitti = true; bitti(s); } };
  btnler.forEach((b) => {
    isaretle(b, b.getAttribute('aria-pressed') === 'true');
    b.addEventListener('click', () => {
      if (gitti) return;
      hata.textContent = '';
      if (b.dataset.h === 'yok') {
        btnler.forEach((x) => isaretle(x, x === b));
        alan.hidden = true;
        return git(HASTALIK_YOK());
      }
      isaretle(b, b.getAttribute('aria-pressed') !== 'true');
      if (b.dataset.h === 'diger') { alan.hidden = !secili('diger'); if (!alan.hidden) inp.focus(); }
    });
  });
  inp.addEventListener('input', () => { if (inp.value.trim()) hata.textContent = ''; });
  inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); el.querySelector('#h-devam').click(); } });
  el.querySelector('#h-devam').addEventListener('click', () => {
    const s = { k: HASTALIKLAR.map((x) => x.k).filter(secili), diger: secili('diger') ? inp.value.trim().replace(/\s+/g, ' ') : '' };
    if (secili('diger') && !s.diger) { hata.textContent = 'Hastalığın adını yaz ya da bu seçeneği kaldır.'; inp.focus(); return; }
    if (!s.k.length && !s.diger) { hata.textContent = 'Bir seçenek işaretle. Hastalığın yoksa “Hayır, hastalığım yok” seçeneğine dokun.'; return; }
    git(s);
  });
  el.querySelector('[data-geri]').addEventListener('click', geri);
}

if (typeof module !== 'undefined') module.exports = { HASTALIKLAR, HASTALIK_YOK, hastalikAdlari };

// Soru akışı ve puanlama. Cevap listesi baştan tekrar oynatılır; böylece "geri" sadece son cevabı silmektir.
// Tarayıcıda data.js'ten global gelir; testte test.js global'e koyar.

const DUR = Symbol('dur');
const SICAK = { d: 1, s: 1, b: 0, v: 0 };
const YAKIN = 0.08; // ilk iki mizaç farkı toplamın %8'inden azsa eşitlik bozucu sorular sorulur
const EK_SAYI = 3;

function lider(p) {
  const sirali = SIRA.slice().sort((a, b) => p[b] - p[a]);
  return p[sirali[0]] > 0 ? sirali : null;
}

function akis(cevaplar) {
  const cib = { d: 0, s: 0, b: 0, v: 0 };
  const gal = { d: 0, s: 0, b: 0, v: 0 };
  let k = 0, yas = null, son = null;
  const sor = (adim) => {
    if (k >= cevaplar.length) { son = adim; throw DUR; }
    return cevaplar[k++];
  };

  try {
    yas = YAS.s[sor({ t: 'yas' })].hilt;

    for (const q of SORULAR) {
      const anahtar = SIRA[sor({ t: 'ana', q })];
      const l = lider(cib);
      // Kural: mizacına karşı bir şey söylüyorsa galebe olabilir, "ne zamandır?" diye sorulur.
      if (q.ne && l && l[0] !== anahtar) {
        const n = NE_ZAMAN.s[sor({ t: 'ne', q, secilen: anahtar })];
        cib[anahtar] += q.w * n.cib;
        gal[anahtar] += q.w * n.gal;
      } else {
        cib[anahtar] += q.w;
      }
    }

    const [a, b] = lider(cib);
    const top = SIRA.reduce((t, x) => t + cib[x], 0);
    if ((cib[a] - cib[b]) / top < YAKIN) {
      // Sıcak–soğuk farkı etkin nitelik olduğu için önce gelir.
      const eksen = SICAK[a] !== SICAK[b] ? 'isi' : 'nem';
      for (const q of EK_SORULAR.filter(e => e.eksen === eksen).slice(0, EK_SAYI)) {
        cib[SIRA[sor({ t: 'ek', q })]] += q.w;
      }
    }
  } catch (e) {
    if (e !== DUR) throw e;
  }
  return { sonraki: son, cib, gal, yas };
}

function sonuc(cevaplar) {
  const { cib, gal, yas } = akis(cevaplar);
  const top = SIRA.reduce((t, x) => t + cib[x], 0);
  const yuzde = {};
  SIRA.forEach(x => { yuzde[x] = Math.round((cib[x] / top) * 100); });
  const [ilk, ikinci] = lider(cib);
  const galTop = SIRA.reduce((t, x) => t + gal[x], 0);
  const g = lider(gal);
  return {
    yuzde, ilk, ikinci, yas,
    karma: yuzde[ilk] - yuzde[ikinci] <= 6,
    galebe: g && galTop >= 1.5 ? g[0] : null
  };
}

if (typeof module !== 'undefined') module.exports = { akis, sonuc };

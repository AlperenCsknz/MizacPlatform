// Puanlama öz-kontrolü: node test.js
const assert = require('assert');
Object.assign(global, require('./src/data.js'));
const { akis, sonuc } = require('./src/scoring.js');

function oyna(secim) { // secim(adim) -> cevap indeksi
  const c = [];
  for (let a; (a = akis(c).sonraki); ) c.push(secim(a));
  return c;
}
// Hep demevî: ara soru çıkmaz, sonuç demevî.
let c = oyna(a => 0);
assert.strictEqual(c.length, 1 + SORULAR.length);
assert.strictEqual(sonuc(c).ilk, 'd');
assert.strictEqual(sonuc(c).galebe, null);

// Zahir balgamî, şikâyetler safrâvî ve "son birkaç aydır": ara sorular gelir, galebe safra.
c = oyna(a => a.t === 'ne' ? 2 : a.t === 'yas' ? 1 : a.q.bolum === 'Zahir' ? 2 : 1);
const r = sonuc(c);
assert.ok(c.length > 1 + SORULAR.length, 'ara soru bekleniyordu');
assert.strictEqual(r.ilk, 'b');
assert.strictEqual(r.galebe, 's');

// Dönüşümlü demevî/safrâvî: başa baş kalır, eşitlik bozucu sorular gelir.
let n = 0, ek = false;
oyna(a => { if (a.t === 'ek') ek = true; return a.t === 'ne' || a.t === 'yas' ? 0 : n++ % 2; });
assert.ok(ek, 'eşitlik bozucu bekleniyordu');

// Hastalık seçimi ad listesine çevrilir.
const fs = require('fs');
const H = require('./src/hastalik.js');
assert.deepStrictEqual(H.hastalikAdlari({ k: ['karaciger'], diger: 'Gut' }), ['Karaciğer', 'Gut']);
assert.deepStrictEqual(H.hastalikAdlari(H.HASTALIK_YOK()), []);
assert.deepStrictEqual(H.hastalikAdlari(null), []); // eski başvurularda soru yok

// Sitenin ve uygulamanın ortak dosyaları aynı kalmalı.
['data.js', 'scoring.js', 'hastalik.js'].forEach((d) =>
  assert.strictEqual(fs.readFileSync(`${__dirname}/src/${d}`, 'utf8'), fs.readFileSync(`${__dirname}/../assets/${d}`, 'utf8'), `${d} kopyaları farklı`));
console.log('tamam', r);

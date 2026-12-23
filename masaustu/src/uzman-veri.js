// Uzman planının varsayılanları. Uzman her başvuruda bunları düzenler; burası sadece başlangıç taslağıdır.
const UZMAN_VARSAYILAN = {
  d: {
    duzen: {
      sabah: 'Hafif kahvaltı: yumurta, beyaz peynir, bol yeşillik, bir dilim tam tahıllı ekmek',
      ogle: 'Izgara tavuk ya da balık, mevsim salatası, bulgur pilavı',
      aksam: 'Erken ve hafif: zeytinyağlı sebze yemeği, naneli cacık',
      ara: 'Ekşi bir meyve (nar, ayva, elma) ya da ayran'
    },
    spor: ['Haftada 4–5 gün 30–45 dk orta tempolu yürüyüş ya da bisiklet', 'Yüzme', 'Egzersizi sabah saatlerinde yap'],
    uyku: { yat: '22:30', kalk: '06:30', notlar: ['Gündüz uzun uyuma', 'Yemekten hemen sonra yatma'] },
    yaglar: [{ ad: 'Gül yağı', kullanim: 'Masajda taşıyıcı yağla seyreltilmiş, serinletici' }, { ad: 'Tatlı badem yağı', kullanim: 'Taşıyıcı yağ olarak masajda' }],
    kurlar: [{ ad: 'Sirkencübin şerbeti', kullanim: 'Bal ve sirke, ılık suyla; miktarı uzman belirler' }],
    kurallar: ['Ağır yemekten sonra 10 dakika yürü', 'İlkbaharda tatlı ve şerbeti azalt', 'Öfkeliyken karar verme']
  },
  s: {
    duzen: {
      sabah: 'Kahvaltıyı atlama: yoğurt, salatalık, zeytin, tam tahıllı ekmek',
      ogle: 'Sebze yemeği, pirinç pilavı, ayran',
      aksam: 'Haşlama tavuk ya da balık, kabak, semizotu salatası',
      ara: 'Karpuz, kavun, erik ya da bir kâse yoğurt'
    },
    spor: ['Yüzme', 'Sabah ya da akşamüstü yürüyüş', 'Yoga ve esneme', 'Öğle sıcağında yoğun spordan kaçın'],
    uyku: { yat: '22:00', kalk: '06:00', notlar: ['Gece geç saate kadar oturma', 'Öğleden sonra 20 dakikalık şekerleme iyi gelebilir'] },
    yaglar: [{ ad: 'Menekşe yağı', kullanim: 'Masajda seyreltilmiş, serinletici' }, { ad: 'Gül yağı', kullanim: 'Masajda seyreltilmiş' }],
    kurlar: [{ ad: 'Arpa suyu', kullanim: 'Gün içinde serinletici içecek olarak' }],
    kurallar: ['Öğün atlama', 'Kahveyi günde bir fincanla sınırla', 'Acı ve kızartmayı azalt']
  },
  b: {
    duzen: {
      sabah: 'Ilık başlangıç: tarçınlı ılık su, yumurta, zeytin, az ekmek',
      ogle: 'Izgara et ya da kimyonlu nohut, az pilav, yeşillik',
      aksam: 'Erken ve hafif: zencefilli sebze çorbası',
      ara: 'Bir avuç ceviz, fındık ya da kuru üzüm'
    },
    spor: ['Her gün 45 dk tempolu yürüyüş', 'Haftada 2–3 gün terleten kardiyo (koşu, ip atlama)', 'Kısa süreli sauna (gelenekte önerilir)'],
    uyku: { yat: '23:00', kalk: '06:30', notlar: ['Gündüz uyuma', 'Uykuyu 7–8 saatle sınırla'] },
    yaglar: [{ ad: 'Susam yağı', kullanim: 'Ilık masaj, ısıtıcı' }, { ad: 'Çörek otu yağı', kullanim: 'Masajda seyreltilmiş' }],
    kurlar: [{ ad: 'Zencefilli bal', kullanim: 'Sabah aç karnına; miktarı uzman belirler' }, { ad: 'Kimyon–rezene çayı', kullanim: 'Yemekten sonra bir fincan' }],
    kurallar: ['Soğuk içecek içme', 'Yemekten sonra uzanma', 'Ayaklarını sıcak tut']
  },
  v: {
    duzen: {
      sabah: 'Ilık süt ya da sütlü yulaf, incir, ceviz',
      ogle: 'Zeytinyağlı sebze ya da kuzu etli sulu yemek',
      aksam: 'Tavuk suyu çorba, pirinç',
      ara: 'Kuru üzüm, badem ya da sütlaç'
    },
    spor: ['Her gün 30 dk doğada hafif yürüyüş', 'Esneme ve pilates', 'Grup aktiviteleri, dans'],
    uyku: { yat: '22:00', kalk: '07:00', notlar: ['Uyku saatini sabitle', 'Yatmadan önce ılık banyo', 'Akşam ekran süresini azalt'] },
    yaglar: [{ ad: 'Tatlı badem yağı', kullanim: 'Ilık masaj' }, { ad: 'Zeytinyağı', kullanim: 'Yemeklerde bol' }],
    kurlar: [{ ad: 'İncir ve zeytinyağı', kullanim: 'Sabah aç karnına; miktarı uzman belirler' }, { ad: 'Melisa çayı', kullanim: 'Akşam bir fincan' }],
    kurallar: ['Mercimek ve patlıcanı bir süre bırak', 'Kahveyi azalt', 'Her gün güneş gör']
  }
};

// Uzmanın kendi kataloğu ilk açılışta bununla başlar. mizac: önerildiği mizaçlar.
const KATALOG_TOHUM = {
  urun: [
    { ad: 'Ham bal', kullanim: 'Günde 1 tatlı kaşığı', mizac: ['b', 'v'] },
    { ad: 'Üzüm pekmezi', kullanim: 'Kahvaltıda 1 yemek kaşığı', mizac: ['v', 'b'] },
    { ad: 'Elma sirkesi', kullanim: 'Salatalarda', mizac: ['d', 's'] },
    { ad: 'Çörek otu', kullanim: 'Yemeklere serpiştirerek', mizac: ['b'] }
  ],
  yag: [
    { ad: 'Gül yağı', kullanim: 'Masajda seyreltilmiş', mizac: ['d', 's'] },
    { ad: 'Menekşe yağı', kullanim: 'Masajda seyreltilmiş', mizac: ['s', 'd'] },
    { ad: 'Susam yağı', kullanim: 'Ilık masaj', mizac: ['b', 'v'] },
    { ad: 'Tatlı badem yağı', kullanim: 'Taşıyıcı yağ, ılık masaj', mizac: ['v', 's'] },
    { ad: 'Çörek otu yağı', kullanim: 'Masajda seyreltilmiş', mizac: ['b'] },
    { ad: 'Zeytinyağı', kullanim: 'Yemeklik', mizac: ['v', 's'] }
  ],
  kur: [
    { ad: 'Sirkencübin', kullanim: 'Bal ve sirke şerbeti', mizac: ['s', 'd', 'b'] },
    { ad: 'Zencefilli bal', kullanim: 'Sabah aç karnına', mizac: ['b'] },
    { ad: 'İncir ve zeytinyağı', kullanim: 'Sabah aç karnına', mizac: ['v'] },
    { ad: 'Arpa suyu', kullanim: 'Gün içinde', mizac: ['s'] }
  ],
  // ad, testteki hastalık adıyla aynı olursa öneri danışanın planına kendiliğinden gelir (hastalik.js).
  hastalik: [
    { ad: 'Karaciğer', kullanim: 'Sıcak ve kuru gıdalardan tamamen uzak dur.', mizac: [] }
  ]
};
const KATALOG_TUR = { urun: 'Ürünler', yag: 'Yağlar', kur: 'Kürler', hastalik: 'Hastalıklar' };

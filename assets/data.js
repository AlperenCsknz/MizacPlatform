// Mizaç verisi. Seçenek sırası her soruda aynı: d = demevî, s = safrâvî, b = balgamî, v = sevdâvî.
// Renkler style.css'te --m-d, --m-s, --m-b, --m-v olarak tanımlı (açık ve koyu temaya göre).
// cibilli: doğuştan mizaç, "sağlık benzeriyle korunur". galebe: sonradan baskın gelen hılt, "hastalık zıddıyla tedavi edilir".
const MIZAC = {
  d: {
    ad: 'Demevî', hilt: 'Kan', nitelik: 'Sıcak – nemli', unsur: 'Hava', mevsim: 'İlkbahar', gun: 'Sabah', bati: 'Sanguine',
    portre: 'İri ve kaslı yapı, kırmızımsı ten. Sosyal, neşeli ve cömertsin. Kolay kızmazsın ama kızınca zor sakinleşirsin.',
    guclu: 'Enerji, iyimserlik, insanlarla kolay bağ kurmak',
    dikkat: 'İlkbahar ve sabah saatleri kanın arttığı zamanlardır. Ağır ve tatlı yemek, uzun süre sıcak ortam kanı yükseltir.',
    cibilli: {
      ilke: 'Mizacını değiştirmeye çalışma, ılımlı ve hafif bir düzenle koru. Amaç, kanın aşırıya kaçmasını önlemek.',
      yap: [
        'Akşam yemeğini erken ve hafif ye, gece geç saatte yemekten kaçın',
        'İlkbaharda porsiyonu biraz küçült, tatlıyı azalt',
        'Orta tempolu, düzenli hareket et: yürüyüş, bisiklet, yüzme',
        'Öfkelenince karar vermeden önce zaman tanı; öfke ruhu birden dışarıya iter'
      ],
      faydali: ['Tavuk ve balık', 'Mevsim sebzeleri, yeşillik', 'Arpa, bulgur', 'Elma, ayva, nar', 'Ayran'],
      olculu: ['Kuzu ve kırmızı et', 'Tatlı ve şerbet', 'İncir, üzüm, hurma', 'Kızartma']
    },
    galebe: {
      ilke: 'Kan galebesinde hedef hafifletmek ve serinletmektir. Hem miktarı azalt hem de serin, hafif gıdalara geç.',
      yap: [
        'Porsiyonları küçült, öğün sayısını artırma',
        'Ekşimtırak ve serinletici gıdalara ağırlık ver',
        'Terletmeyen, düzenli yürüyüş yap; sauna ve çok sıcak banyoyu kısa tut',
        'Uykuyu düzene sok, gündüz uzun uyuma',
        'Gelenekte kan galebesi için hacamat anılır; Türkiye\'de yalnızca yetkili kişilerce, izinli sağlık tesislerinde uygulanır'
      ],
      faydali: ['Salatalık, marul, kabak', 'Nar, ayva, elma, vişne', 'Sirkeli ya da limonlu salata', 'Ayran, naneli cacık', 'Tavuk, balık (haşlama, ızgara)'],
      kacin: ['Kuzu ve kırmızı et', 'Kızartma ve ağır soslar', 'Tatlı, şerbet, bal', 'İncir, üzüm, hurma', 'Gece geç yemek']
    },
    islah: ['Kırmızı eti sirke ya da limonla, yanında yeşillikle ye', 'Tatlının yanına ekşi bir meyve koy', 'Ağır yemekten sonra kısa bir yürüyüş']
  },
  s: {
    ad: 'Safrâvî', hilt: 'Sarı safra', nitelik: 'Sıcak – kuru', unsur: 'Ateş', mevsim: 'Yaz', gun: 'Öğle', bati: 'Choleric',
    portre: 'İnce ve kaslı yapı, buğday ten. Hızlı, dürüst ve lider ruhlusun. Çabuk kızar, çabuk sönersin.',
    guclu: 'Hız, kararlılık, liderlik, işi bitirmek',
    dikkat: 'Yaz ve öğle saatleri safranın arttığı zamanlardır. Açlık, uykusuzluk ve gerginlik ateşi körükler.',
    cibilli: {
      ilke: 'Sıcak ve kuru yapını koru ama ateşini körükleme. Yazın ve öğle saatlerinde serin ve nemli tarafa yaslan.',
      yap: [
        'Öğün atlama; açlık safrayı kızıştırır',
        'Gün içine yayarak bol su iç',
        'Öğle sıcağında yoğun spor yapma; sabah ya da akşamüstü çalış, yüzme iyi gelir',
        'Gece geç saate kadar oturma, uykunu kısma',
        'Çabuk kızdığında nefes al, ara ver; öfke ruhu birden dışarıya iter'
      ],
      faydali: ['Kabak, salatalık, marul', 'Karpuz, kavun, şeftali', 'Yoğurt, ayran, cacık', 'Tavuk, balık', 'Pirinç, sulu sebze yemekleri'],
      olculu: ['Acı biber, karabiber', 'Kahve', 'Kızartma, ızgara et', 'Bal ve baharatlı tatlılar']
    },
    galebe: {
      ilke: 'Safra galebesinde hedef serinletmek ve nemlendirmektir. Nem sıcağın gerçek söndürücüsüdür; yalnızca soğutmak yetmez. İbn Sînâ\'ya göre soğutmak ısıtmaktan daha risklidir, buzlu şeylerle aşırıya kaçma.',
      yap: [
        'Sulu yemeklere, çorbalara ve sebze yemeklerine geç',
        'Acı, baharat, kızartma ve kahveyi azalt',
        'Ilık (sıcak değil) duş al, serin ve havadar ortamda kal',
        'Yeterli ve düzenli uyu',
        'Gerginlik yaratan, rekabetli işleri bir süre azalt'
      ],
      faydali: ['Kabak, salatalık, marul, semizotu', 'Karpuz, kavun, erik', 'Ayran, yoğurt, naneli cacık', 'Pirinç çorbası, sebze çorbaları', 'Tavuk, balık (haşlama)'],
      kacin: ['Acı biber, karabiber, zencefil', 'Çiğ ve bol soğan, sarımsak', 'Kızartma, pastırma, sucuk', 'Kahve ve fazla çay', 'Bal ve aşırı tuz']
    },
    islah: ['Yoğurdu naneyle, cacığı nane ya da hurmayla ye', 'Baharatlı yemeğin yanına ayran ya da salata koy', 'Izgara etin yanına bol yeşillik']
  },
  b: {
    ad: 'Balgamî', hilt: 'Balgam', nitelik: 'Soğuk – nemli', unsur: 'Su', mevsim: 'Kış', gun: 'Gece', bati: 'Phlegmatic',
    portre: 'Gevşek ve dolgun yapı, açık ten. Sakin, sabırlı ve uzlaşmacısın. Çok uyur, kolay üşürsün; hazmın yavaştır.',
    guclu: 'Sabır, sakinlik, uzlaşma, sadakat',
    dikkat: 'Kış ve gece saatleri balgamın arttığı zamanlardır. Hareketsizlik, soğuk içecek ve geç yemek balgamı artırır.',
    cibilli: {
      ilke: 'Soğuk ve nemli yapın sakinlik verir. Durgunluğa düşmemek için hareketi ve ılık beslenmeyi alışkanlık yap.',
      yap: [
        'Her gün tempolu hareket et, hafifçe terle',
        'Yemekten sonra hemen uzanma, gece geç yeme',
        'Soğuk ve rutubetli havada sıcak giyin, ayaklarını sıcak tut',
        'Uykuyu 7–8 saatle sınırla, uzun öğle uykusundan kaçın'
      ],
      faydali: ['Ilık çorbalar, baharatlı yemekler', 'Kuzu ve sığır eti (zencefille)', 'Ceviz, fındık, kavrulmuş kuruyemiş', 'Zencefil, tarçın, kimyon', 'Bal (ölçülü)'],
      olculu: ['Süt, yoğurt', 'Hamur işi, beyaz ekmek', 'Pilav', 'Soğuk içecek ve buzlu tatlılar']
    },
    galebe: {
      ilke: 'Balgam galebesinde hedef ısıtmak, kurutmak ve harekete geçirmektir. Soğuk ve nemli gıdaları azalt, ılık ve kuru olanlara geç.',
      yap: [
        'Öğün sayısını azalt, hafif ve ılık ye',
        'Yemeklere zencefil, karabiber, kimyon, tarçın ekle',
        'Düzenli egzersiz yap, terlemeyi sağla; gelenekte kısa süreli sauna önerilir',
        'Sabah erken kalk, gün içinde uzanma',
        'Soğuk ve rutubetli ortamdan uzak dur'
      ],
      faydali: ['Bal, zencefil, tarçın', 'Soğan, sarımsak', 'Izgara et, kuzu', 'Nohut, kuru fasulye (kimyonla)', 'Ceviz, fındık, kuru üzüm'],
      kacin: ['Soğuk içecek, buzlu tatlı, dondurma', 'Salatalık, karpuz, kabak', 'Süt ve yoğurt (ıslahsız)', 'Hamur işi, pilav, beyaz ekmek', 'Gece geç yemek']
    },
    islah: ['Yoğurdu kimyon ya da naneyle ıslah et', 'Sığır etini zencefille pişir', 'Baklagili kimyonla pişir', 'Bal ile sirkeyi birlikte kullan (sirkencübin)']
  },
  v: {
    ad: 'Sevdâvî', hilt: 'Kara safra', nitelik: 'Soğuk – kuru', unsur: 'Toprak', mevsim: 'Sonbahar', gun: 'Akşam', bati: 'Melancholic',
    portre: 'Zayıf ve ince yapı, esmer ten. Derin düşünür, titiz ve inatçısın. Kırgınlığın uzun sürer, kaygıya yatkınsın.',
    guclu: 'Derin düşünce, titizlik, sebat, sanat ve ayrıntı duygusu',
    dikkat: 'Sonbahar ve akşam saatleri sevdânın arttığı zamanlardır. Kuru ve ekşi gıdalar, uykusuzluk ve yalnızlık sevdâyı artırır.',
    cibilli: {
      ilke: 'Soğuk ve kuru yapın derinlik ve titizlik verir. Onu değiştirmeye çalışma; sonbaharda ve akşamları ılık, nemli ve sevindirici şeylere yaslan.',
      yap: [
        'Uyku saatini sabitle; yatmadan önce ılık bir içecek iç',
        'Kuru ve ekşi gıdaları sınırlı tut',
        'Yalnız kalmayı dengele: sohbet, müzik, doğa yürüyüşü',
        'Kaygı geldiğinde yaz ya da birine anlat; hüzün ruhu yavaşça içeriye çeker',
        'Hafif ve düzenli hareket et; yorucu ve kurutan sporları abartma'
      ],
      faydali: ['Zeytinyağlı ve tereyağlı ılık yemekler', 'Kuzu eti, tavuk suyu çorbası', 'İncir, üzüm, kuru üzüm', 'Süt, sütlü tatlılar', 'Bal (ölçülü), badem, ceviz'],
      olculu: ['Mercimek, patlıcan', 'Kahve, koyu çay', 'Sirke, turşu, salamura', 'Kuru ve eski peynir']
    },
    galebe: {
      ilke: 'Sevdâ galebesinde hedef ısıtmak, nemlendirmek ve sevindirmektir. Kuru, ekşi ve ağır gıdaları azalt; ılık, yağlı ve tatlı lokmalara geç. Ruhu sevindirmek tedavinin parçasıdır.',
      yap: [
        'Sulu, zeytinyağlı ya da tereyağlı ılık yemekler ye',
        'Mercimek, patlıcan ve kurutulmuş eti bir süre bırak',
        'Ilık banyo ve yağla masaj; gelenekte sevdâ için önerilir',
        'Güneş, ışık ve dostlarla vakit geçir; sevindirici bir uğraş edin',
        'Kabızlığa dikkat et: sulu gıda ve lifli sebze'
      ],
      faydali: ['Zeytinyağı, tereyağı', 'İncir, üzüm, hurma, bal (ölçülü)', 'Kuzu eti, sulu et yemekleri', 'Süt, sütlaç, muhallebi', 'Kabak, ıspanak, pazı (yağlı)'],
      kacin: ['Mercimek (her kaynakta sevdâyı artırır)', 'Patlıcan', 'Kahve, koyu çay', 'Pastırma, sucuk, kurutulmuş et', 'Sirke, turşu, tuzlu eski peynir', 'Lahana']
    },
    islah: ['Mercimeği bol zeytinyağı ya da tereyağı ile pişir', 'Patlıcanı yağla ve uzun pişir', 'Kahvenin yanında su ve tatlı bir lokma']
  }
};
const SIRA = ['d', 's', 'b', 'v'];

// ne: "ne zamandır?" ara sorusu sorulsun mu. w: ağırlık (zahir soruları cibillî mizacı daha iyi gösterir).
const SORULAR = [
  { bolum: 'Zahir', soru: 'Beden yapın nasıl?', w: 1.5, s: ['İri ve kaslı', 'İnce ve kaslı', 'Dolgun ve yumuşak', 'Zayıf ve kemikli'] },
  { bolum: 'Zahir', soru: 'Ten rengin hangisine yakın?', w: 1.5, s: ['Kırmızımsı, pembe', 'Buğday, sarımsı', 'Açık, solgun', 'Esmer, koyu'] },
  { bolum: 'Zahir', soru: 'Saçların nasıl?', w: 1, s: ['Gür ve dalgalı', 'Önden açılmaya yatkın', 'İnce, yumuşak ve düz', 'Kalın, sert ve koyu'] },
  { bolum: 'Zahir', soru: 'Hareket ve konuşma hızın?', w: 1, s: ['Canlı ve akıcı', 'Hızlı ve keskin', 'Yavaş ve sakin', 'Ölçülü ve düşünceli'] },
  { bolum: 'Zahir', soru: 'Cildine dokununca nasıl?', w: 1, s: ['Sıcak ve yumuşak', 'Sıcak ve kuru', 'Serin ve nemli', 'Serin, kuru ve pürüzlü'] },
  { bolum: 'Beden', soru: 'En çok hangi havadan rahatsız olursun?', w: 1, ne: true, s: ['Sıcak ve nemli', 'Sıcak ve kuru, yakıcı güneş', 'Soğuk ve rutubetli', 'Soğuk ve kuru'] },
  { bolum: 'Beden', soru: 'Terlemen nasıl?', w: 1, ne: true, s: ['Kolay ve bol terlerim', 'Çabuk terler, ısınırım', 'Geç terlerim, üşümeye yatkınım', 'Neredeyse hiç terlemem'] },
  { bolum: 'Beden', soru: 'Hazmın nasıl?', w: 1, ne: true, s: ['Güçlü, iştahım yerinde', 'Hızlı; aç kalınca sinirlenirim', 'Yavaş, şişkinlik olur', 'Düzensiz, gaz ve kabızlık olur'] },
  { bolum: 'Beden', soru: 'Uykun nasıl?', w: 1, ne: true, s: ['Derin ve dinlendirici', 'Az ve hafif uyurum', 'Çok uyurum, zor uyanırım', 'Uykuya dalmakta zorlanırım'] },
  { bolum: 'Beden', soru: 'Sabah uyandığında ağzındaki tat?', w: 1, ne: true, s: ['Tatlımsı', 'Acı', 'Ekşi ya da tatsız', 'Tuzlu'] },
  { bolum: 'Beden', soru: 'Ellerin ve ayakların genelde?', w: 1, ne: true, s: ['Sıcak ve nemli', 'Sıcak ve kuru', 'Soğuk ve nemli', 'Soğuk ve kuru'] },
  { bolum: 'Beden', soru: 'Rüyalarında en sık ne görürsün?', w: 0.75, ne: true, s: ['Kırmızı renkler, kutlamalar', 'Ateş, sarı renkler, kavga', 'Su, kar, yağmur', 'Karanlık, uçurum, düşmek'] },
  { bolum: 'Beden', soru: 'Hangi mevsimde zorlanırsın?', w: 1, s: ['İlkbahar', 'Yaz', 'Kış', 'Sonbahar'] },
  { bolum: 'Nefsânî hâller', soru: 'Kızdığında ne olur?', w: 1, ne: true, s: ['Kolay kızmam, kızınca zor sakinleşirim', 'Çabuk kızar, çabuk sönerim', 'Nadiren kızar, uzlaşırım', 'İçime atarım, kırgınlığım uzun sürer'] },
  { bolum: 'Nefsânî hâller', soru: 'Hangi ortamda kendin gibisin?', w: 1, s: ['Kalabalık ve neşeli', 'Yönettiğim bir ekipte', 'Sakin, birkaç dostla', 'Yalnız ya da derin bir sohbette'] },
  { bolum: 'Nefsânî hâller', soru: 'Bir işe nasıl yaklaşırsın?', w: 1, s: ['Hevesle, birden çok işe girişirim', 'Hızlı ve hedef odaklı', 'Sabırla, yavaş ama düzenli', 'Titizlikle, ayrıntıya inerek'] },
  { bolum: 'Nefsânî hâller', soru: 'Bir sorunla karşılaşınca?', w: 1, ne: true, s: ['İyimser kalır, çabuk unuturum', 'Kontrolü ele alırım, gerilirim', 'Pek dert etmem', 'Kafamda kurar, kaygılanırım'] },
  { bolum: 'Nefsânî hâller', soru: 'Kararlarını nasıl verirsin?', w: 1, s: ['Çabuk ve gönlümle', 'Hızlı ve kesin', 'Ertelerim', 'Uzun düşünür, sonra inatla korurum'] }
];

// Eşitlik bozucu sorular. eksen: 'isi' sıcak–soğuk ayrımı, 'nem' nemli–kuru ayrımı.
const EK_SORULAR = [
  { eksen: 'isi', bolum: 'Ayrıntı', soru: 'Kışın ne kadar üşürsün?', w: 1, s: ['Pek üşümem', 'Hiç üşümem, kışı severim', 'Çok üşürüm, ellerim buz olur', 'Üşürüm, cildim çatlar'] },
  { eksen: 'isi', bolum: 'Ayrıntı', soru: 'Su içme isteğin?', w: 1, s: ['Sık ve bol içerim', 'Çok susarım, soğuk isterim', 'Az içerim, pek susamam', 'Az içerim ama ağzım kurur'] },
  { eksen: 'isi', bolum: 'Ayrıntı', soru: 'Heyecanlanınca yüzün?', w: 1, s: ['Kızarır, sıcak basar', 'Önce kızarır sonra sararır', 'Pek değişmez, solgun kalır', 'Koyulaşır, gerilir'] },
  { eksen: 'nem', bolum: 'Ayrıntı', soru: 'Kilo alıp verme?', w: 1, s: ['Kolay alırım, kaslı kalırım', 'Zor alırım, hızlı yakarım', 'Kolay alır, zor veririm', 'Zor alırım, zayıf kalırım'] },
  { eksen: 'nem', bolum: 'Ayrıntı', soru: 'Sabahları yüzün ve göz kapakların?', w: 1, s: ['Biraz dolgun olur', 'Hiç şişmez', 'Kolay şişer', 'Şişmez, kuru ve gergindir'] },
  { eksen: 'nem', bolum: 'Ayrıntı', soru: 'Cildin genel olarak?', w: 1, s: ['Nemli ve dolgun', 'Kuru ama sıcak', 'Yumuşak ve serin', 'İnce, kuru ve çatlamaya yatkın'] }
];

const NE_ZAMAN = {
  soru: 'Bu ne zamandır böyle?',
  s: [
    { metin: 'Kendimi bildim bileli', cib: 1, gal: 0 },
    { metin: 'Son birkaç yıldır', cib: 0.3, gal: 1 },
    { metin: 'Son birkaç aydır', cib: 0, gal: 1 }
  ]
};

// Gholizadeh & Bayrami'deki yaş dönemleri
const YAS = {
  soru: 'Yaş aralığın?',
  s: [
    { metin: '15 ve altı', hilt: 'd' },
    { metin: '16 – 40', hilt: 's' },
    { metin: '41 – 70', hilt: 'v' },
    { metin: '71 ve üzeri', hilt: 'b' }
  ]
};

// Altı zorunlu şart (Sitte-i Zarûriyye) ve genel ilkeler, her sonuçta gösterilir.
const GENEL = {
  sitte: ['Hava', 'Yeme-içme', 'Hareket ve dinlenme', 'Uyku ve uyanıklık', 'Boşaltım ve tutma', 'Nefsânî hâller (duygular)'],
  uyari: 'Gıdaların mizaç sınıflaması kaynaklar arasında farklılık gösterir. Alerjin, kronik bir hastalığın, düzenli kullandığın bir ilaç ya da gebeliğin varsa beslenmeni değiştirmeden önce hekimine danış.'
};

if (typeof module !== 'undefined') module.exports = { MIZAC, GENEL, SIRA, SORULAR, EK_SORULAR, NE_ZAMAN, YAS };

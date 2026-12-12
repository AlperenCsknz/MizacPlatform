// 6698 sayılı KVKK md. 10 kapsamında aydınlatma metni. Veri sorumlusu ve iletişim bilgisi config.js'ten gelir.
function kvkkMetni() {
  const vs = window.AYAR.veriSorumlusu;
  const ep = window.AYAR.iletisimEposta;
  const basvuru = ep ? `<a href="mailto:${ep}">${ep}</a> adresine` : 'veri sorumlusuna yazılı olarak';
  return `
    <p>Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu'nun (KVKK) 10. maddesi uyarınca, mizaç testi sırasında paylaştığın kişisel verilerin nasıl işlendiğini açıklar.</p>

    <h3>Veri sorumlusu</h3>
    <p>${vs}</p>

    <h3>İşlenen veriler</h3>
    <ul>
      <li>Kimlik ve iletişim: ad soyad, e-posta adresi, isteğe bağlı cep telefonu, yaşadığın şehir, yaş</li>
      <li>Test cevapları: beden yapısı, uyku, hazım, terleme gibi sorulara verdiğin cevaplar. Bu cevaplar sağlıkla ilgili bilgi içerebileceği için KVKK md. 6 kapsamında özel nitelikli kişisel veri sayılabilir ve yalnızca açık rızanla işlenir.</li>
    </ul>

    <h3>İşleme amacı</h3>
    <p>Cevaplarının uzman tarafından incelenmesi, sana mizacına uygun bir beslenme ve yaşam önerisi hazırlanması ve bu önerinin seninle paylaşılması.</p>

    <h3>Hukuki sebep ve toplama yöntemi</h3>
    <p>Veriler bu internet sitesindeki form aracılığıyla elektronik ortamda, KVKK md. 5/1 ve md. 6/2 uyarınca açık rızana dayanılarak toplanır.</p>

    <h3>Aktarım</h3>
    <p>Veriler, hizmet sağlayıcımız Supabase'in Avrupa Birliği'ndeki (Frankfurt) sunucularında saklanır. Bu nedenle verilerin yurt dışına aktarılması söz konusudur ve KVKK md. 9 kapsamında açık rızanla gerçekleştirilir. Veriler üçüncü kişilerle reklam veya pazarlama amacıyla paylaşılmaz.</p>

    <h3>Saklama süresi</h3>
    <p>Veriler, uzman incelemesi tamamlanana kadar ve en fazla 3 gün saklanır, ardından silinir. Daha erken silinmesini istersen başvurman yeterlidir.</p>

    <h3>Hakların</h3>
    <p>KVKK md. 11 uyarınca; verilerinin işlenip işlenmediğini öğrenme, bilgi talep etme, amacını öğrenme, aktarıldığı kişileri bilme, düzeltilmesini veya silinmesini isteme, itiraz etme ve zarara uğraman hâlinde tazminat talep etme hakların vardır. Bu haklar için ${basvuru} başvurabilirsin.</p>

    <p class="kvkk-not">Açık rızanı dilediğin zaman geri alabilirsin. Rıza vermemen hâlinde test cevapların uzmana iletilemez.</p>`;
}

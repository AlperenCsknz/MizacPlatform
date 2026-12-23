// 6698 sayılı KVKK md. 10 aydınlatma metni ve ondan ayrı açık rıza metni (Kurul'un 18.02.2026 tarihli, 2026/347 sayılı ilke kararı:
// iki metin ayrı başlıkta durur, ayrı beyan alınır, aydınlatma için "onaylıyorum" denmez). Veri sorumlusu ve iletişim config.js'ten gelir.
const kvkkPosta = () => { const ep = window.AYAR.iletisimEposta; return `<a href="mailto:${ep}">${ep}</a>`; };
const kvkkMetni = () => `
    <p>Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu'nun (KVKK) 10. maddesi uyarınca, mizaç testinde paylaştığınız bilgilerin nasıl kullanıldığını açıklar.</p>
    <p><b>Verileriniz KVKK doğrultusu dışında kullanılmayacak ve paylaşılmayacaktır.</b></p>

    <h4>Veri sorumlusu</h4>
    <p>${window.AYAR.veriSorumlusu}, ${kvkkPosta()}</p>

    <h4>Hangi verileri, neden ve hangi hukuki sebeple işliyoruz</h4>
    <ul>
      <li><b>Ad soyad, e-posta, yaş, şehir:</b> istediğiniz kişisel planı hazırlamak ve size e-postayla ulaştırmak için. Hukuki sebep, talep ettiğiniz hizmetin kurulması ve yerine getirilmesidir (KVKK md. 5/2-c).</li>
      <li><b>Belirttiğiniz hastalıklar ve test cevaplarınız</b> (beden yapısı, uyku, hazım, ruh hâli gibi): uzmanın mizacınızı değerlendirmesi ve önerilerini hastalığınıza göre yazması için. Bunlar sağlık verisi, yani özel nitelikli veridir ve yalnızca açık rızanızla işlenir (KVKK md. 6/3-a).</li>
      <li><b>Test sayacı:</b> testin başladığını ve gönderildiğini gösteren, ad, e-posta ya da cevap içermeyen bir kayıt. Hukuki sebep, sitenin çalıştığını izlemeye yönelik meşru menfaattir (KVKK md. 5/2-f).</li>
      <li><b>İnternet adresinizin şifrelenmiş izi:</b> sahte ve otomatik gönderimleri sınırlamak için yaklaşık bir saat tutulur, sonra silinir. Adresinizin kendisi bu kayda yazılmaz. Hukuki sebep, siteyi kötüye kullanıma karşı korumaya yönelik meşru menfaattir (KVKK md. 5/2-f).</li>
    </ul>

    <h4>Nasıl topluyoruz, kimler görüyor</h4>
    <p>Bilgileriniz bu sitedeki formu ve testi doldurmanızla elektronik ortamda toplanır. Başvurunuzu yalnızca uzmanlarımız inceler. Kayıtlar, barındırma hizmeti aldığımız Supabase altyapısında tutulur. Bilgileriniz reklam ya da pazarlama için kimseyle paylaşılmaz.</p>

    <h4>Verilerinizin silinmesi</h4>
    <p>İsteğiniz doğrultusunda hesabınız ve verileriniz tamamen silinir, bunun için ${kvkkPosta()} adresine mail atmanız yeterlidir. Siz istemedikçe başvurunuz, planınızın hazırlanması ve takibi için saklanır.</p>

    <h4>Haklarınız</h4>
    <p>KVKK md. 11 uyarınca verileriniz hakkında bilgi alabilir, düzeltilmesini ya da silinmesini isteyebilir, işlenmesine itiraz edebilir ve zararınızın giderilmesini talep edebilirsiniz. Bunun için ${kvkkPosta()} adresine yazabilirsiniz.</p>`;

const rizaMetni = () => `
    <p>Uzmanın planınızı hazırlayabilmesi için sağlık bilgilerinizin işlenmesine açık rızanız gerekir. Rıza vermek zorunda değilsiniz; vermezseniz test gönderilemez ve plan hazırlanamaz. Rızanızı dilediğiniz zaman ${kvkkPosta()} adresine yazarak geri alabilirsiniz.</p>`;

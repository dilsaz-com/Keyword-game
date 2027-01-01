# KEYWORD

Türkçe ve İngilizce on parmak klavye macerası. Orman, okyanus ve uzayda 12 bölüm; canlı parmak rehberi, üç özgün fon müziği ve tarayıcıda kalıcı ilerleme.

[Oyunu aç](https://keyword.rnxyardim.com) · [GitHub](https://github.com/dilsaz-com/Keyword-game)

## Başlat

Node.js 20.19+ veya 22.12+ gerekir.

```sh
npm ci
npm run dev
```

Geliştirme sunucusu `0.0.0.0:3000` üzerinde çalışır.

```sh
npm test
npm run test:e2e
npm run build
npm run preview
```

Tarayıcı testleri sistemdeki `/usr/bin/chromium` kullanır. Başka bir Chromium yolu için `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` tanımlanabilir. Test sunucusu `http://127.0.0.1:3000` üzerinde çalışmalıdır.

## Oynanış

- Tuşlara bastıkça ormanda tilkiyle koş, denizde denizaltıyla dal ve uzayda geminle uç. Her beş doğru karakter bir kristal kazandırır. Hata seriyi sıfırlar. Toplanan kristaller ve en iyi seri bölüm sonunda görünür.
- Sağ üstteki tam ekran düğmesiyle oyun alanını genişlet. Tarayıcı tam ekranı desteklemiyorsa oyun sayfada görünen alanı kullanır. Düğmeye tekrar basarak veya tam ekrandayken Escape ile çıkabilirsin.
- Telefonda vurgulanan tuşa dokun veya **Cihaz klavyesi** ile kendi klavyeni aç. **Oyun klavyesi** düğmesiyle geri dön. Kısa yatay ekranlarda klavye ve sahne yan yana yerleşir.
- Sahne, perspektif izdüşümüyle Canvas üzerine çizilir. Sabit arka plan önbelleğe alınır. Çizim hareketsizken durur. Sistem hareket azaltma ayarı açıksa kamera doğrudan yeni konuma geçer.

- Üç dünya, her dünyada dört bölüm. %85 isabet bir, %92 iki, %98 üç yıldız kazandırır. Bir yıldız sıradaki bölümü açar.
- Hatalı tuş imleci ilerletmez. Hız, doğru karakter sayısının beşe bölünüp aktif dakikaya oranlanmasıyla hesaplanır. Hız hedefleri yönlendiricidir; bölümlerde süre baskısı yoktur.
- Arayüz dili, alıştırma dili ve klavye düzeni bağımsızdır. Türkçe Q/F ve İngilizce Q desteklenir. İşletim sisteminin giriş dilini de seçili düzene ayarlayın. Farklı alfabelerdeki özel karakterler için işletim sisteminin ilgili giriş yöntemini kullanmak gerekir.
- Pencere modunda Escape veya duraklatma düğmesi mola verir. Gizlenen sekme otomatik duraklar; mola süresi hız hesabına katılmaz.
- Müzik tarayıcının otomatik oynatma kuralları gereği kullanıcı etkileşimi sonrasında başlar. Ses kapatılabilir ve seviyesi değiştirilebilir.
- Serbest çalışmada hazır metin veya 10–2.000 karakterlik özel metin kullanılabilir. Özel metin kalıcı kayda yazılmaz.

## Veriler ve gizlilik

`localStorage` anahtarı `keyword:v1`; ayarlar, bölüm yıldızları ve en son 200 çalışma kaydı tutulur. Sonuçlar `klavye:metinDili:bölüm` anahtarıyla ayrılır. Üyelik, analiz yazılımı, takip çerezi, veritabanı ve sunucuya gönderilen yazma verisi yoktur. Site ve müzik dosyalarını barındıran sağlayıcı standart HTTP isteklerini alır.

Veriler **bu tarayıcı ve site adresine özeldir**. Başka cihazla eşitlenmez. Tarayıcı verileri silinirse ilerleme silinir; Ayarlar bölümünden JSON yedeği indirilebilir ve geri yüklenebilir. Bozuk veya eski kayıtlar güvenli biçimde doğrulanır. Kaydetme izni olmayan tarayıcıda uyarı gösterilir.

## Ücretsiz kaynaklar

- React, Vite ve Lucide: açık kaynak. Fontsource ile yerel barındırılan DM Sans ve Manrope: SIL Open Font License.
- Görseller: proje için yazılmış Canvas ve SVG sahneleri. Harici görsel servisi yoktur.
- Müzik: bu proje için Sound ile üretilmiş üç özgün, sözsüz döngü. Tarayıcıda `/audio/forest.mp3`, `/audio/ocean.mp3` ve `/audio/space.mp3` dosyaları oynatılır; çalışma anında üretim API’si veya ücretli servis çağrısı yoktur.
- Barındırma: Cloudflare Workers Static Assets. Veritabanı, ücretli abonelik, R2 veya ücretli Worker işlemine ihtiyaç duymaz. Sağlayıcının güncel ücretsiz sınırları geçerlidir.

## Dosyalar

- `src/App.jsx`: oyun, gezinme, istatistikler ve ayarlar.
- `src/curriculum.js`: klavye düzenleri, parmak eşleştirmeleri, dersler ve puanlama.
- `src/storage.js`: kayıt doğrulama ve tarayıcı saklama.
- `src/scene/` altında kamera, karakterler, parkurlar ve çizim döngüsü bulunur.
- `src/Art.jsx`: özgün üç dünya illüstrasyonu.
- `src/copy.js`: Türkçe / İngilizce arayüz metinleri.
- `public/_headers`: üretim güvenlik ve önbellek başlıkları.
- `tests/game.spec.js`: ana kullanıcı akışlarının tarayıcı testleri.

## Yayın

`npm run build` çıktısı `dist/` klasörüdür. Proje statiktir ve çalışma anında gizli anahtar gerektirmez. Cloudflare’de yeni bir Workers Static Assets uygulaması olarak dağıtılabilir. Yayın hedefi `keyword.rnxyardim.com` için Workers Custom Domain kullanılır; Cloudflare DNS ve TLS bağlamasını yönetir. Kaynak koduna API anahtarı veya yükleme oturumu jetonu eklemeyin.

Bağlı Cloudflare aracıyla dağıtım yapılmıştır. Aynı dağıtımın REST API ile tekrar edilmesi için `scripts/deploy-cloudflare.mjs` bulunur. Hesap/alan adı hedefleri dosyanın başında yer alır. Yetkili bir ortamda `CLOUDFLARE_API_TOKEN` değişkenini ayarlayıp `node scripts/deploy-cloudflare.mjs --deploy --attach-domain` çalıştırın. `--manifest` yalnızca dosya listesini üretir; `--bundle` dosya içeriklerini içeren yükleme paketini üretir. Jetonlar pakete veya depoya yazılmaz. Cloudflare Builds, `main` dalını izler ve `wrangler.jsonc` yapılandırmasını kullanır.

Bölgede tüm alt alanları yakalayan başka bir Worker rotası bulunduğundan `keyword.rnxyardim.com/*` için `script: null` istisnası vardır. Bu istisna, özel alan adının kendi statik içeriğini sunmasını sağlar. Dağıtım aracı gerektiğinde yalnızca bu istisnayı oluşturur, mevcut farklı bir hedefi değiştirmeden hata verir ve diğer rotalara dokunmaz.

Önizleme ile alan adı farklı origin olduğundan ilerleme otomatik taşınmaz; JSON yedeği kullanılabilir.

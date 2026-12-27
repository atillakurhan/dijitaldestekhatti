# Dijital Yaşlı Destek Hattı

50 yaş üstünün sağlık, teknoloji ve günlük ihtiyaçları için tek tuşla yardım isteyebildiği, taleplerin gönüllü gençlere ulaştığı destek platformu.

**Dene:** [atillakurhan.com/dydh](https://atillakurhan.com/dydh) (hesap gerekmiyor, örnek kayıtlarla çalışır)

![Ekranlar](docs/kapak.jpg)

> Proje sürümüdür. Arama altyapısı bağlı değildir, acil durumda 112 aranmalıdır. Ekranlardaki kişiler ve talepler örnek kayıttır.

## İki taraf

**Yaşlı kullanıcı** hesap açmadan kullanıyor. Büyük düğmeler, yüksek kontrast, sesli asistan ve sayfayı okutma var. Teknik destek, sohbet, randevu, sağlık ve günlük işler için talep bırakabiliyor.

**Gönüllü** başvuru yapıyor, yönetici onaylayınca panele giriyor. Talepleri listede ya da haritada görüyor, yetkinliğine uygun olanı üstleniyor. Yönetici başvuruları, duyuruları ve istatistikleri takip ediyor.

Arayüz Türkçe ve İngilizce, karanlık tema var.

| Ana ekran | Sağlık desteği | Gönüllü paneli | Başvurular |
| --- | --- | --- | --- |
| ![Ana ekran](docs/ana-ekran.webp) | ![Sağlık desteği](docs/saglik-destegi.webp) | ![Gönüllü paneli](docs/gonullu-paneli.webp) | ![Başvurular](docs/basvurular.webp) |

## Kişisel veriler

Taleplerde ad, telefon ve adres bulunduğu için:

- Talep, gönüllü ve geri bildirim listeleri yalnızca onaylanmış gönüllülere açık.
- Gönüllü yalnızca kendi profilini değiştirebiliyor, talep silmeyi yalnızca yönetici yapabiliyor.
- Şifreler PBKDF2 ile saklanıyor, oturum tarayıcının okuyamadığı bir çerezde tutuluyor.
- Giriş ve form istekleri sınırlandırılıyor.

Bu kurallar [`server/server.test.js`](server/server.test.js) içinde test ediliyor.

## Çalıştırma

```bash
# Sunucu: http://localhost:3001
cd server
npm install
cp .env.example .env
npm run dev          # ilk açılışta yönetici hesabını ekrana yazar
npm run seed         # isteğe bağlı örnek kayıtlar
npm test

# Arayüz: http://localhost:5173
npm install
npm run dev
```

`npm run build:tanitim` sunucusuz tanıtım sürümünü üretir. Bu sürümde kayıtlar yalnızca tarayıcıda durur ([`src/demo`](src/demo)).

Sunuculu yayında `JWT_SECRET` ve `FRONTEND_URL` zorunludur, tüm ayarlar `server/.env.example` dosyasında.

React, TypeScript, Tailwind, Leaflet, Express ve SQLite ile geliştirildi.

Geliştiren: [Atilla Kurhan](https://atillakurhan.com)

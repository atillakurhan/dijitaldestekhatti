# DİJİTAL DESTEK HATTI - İŞ AKIŞ ŞEMASI PROMPT

Aşağıdaki bilgilere dayanarak "Dijital Destek Hattı" projesinin detaylı iş akış şemasını görsel diagram formatında oluştur.

## PROJE ÖZETİ
Dijital Destek Hattı, yaşlı bireylerin (65+ yaş) dijital dünyada karşılaştıkları zorluklara destek olmak için geliştirilmiş bir web platformudur. Sistem üç ana kullanıcı tipine sahiptir:
1. **Yaşlı Kullanıcılar** (Senior Users) - Hizmet talep edenler
2. **Gönüllüler** (Volunteers) - Hizmet sağlayanlar
3. **Adminler** (Admins) - Sistem yöneticileri

## KULLANICI TİPLERİ VE ROLERİ

### Yaşlı Kullanıcılar
- Giriş yapmadan hizmet talep edebilir
- 5 farklı hizmet kategorisi seçebilir
- Talep oluşturabilir
- Duyuruları görüntüleyebilir
- Geri bildirim gönderebilir
- Sesli asistan kullanabilir

### Gönüllüler
- Başvuru yapabilir (onay bekler)
- Giriş yapabilir (onaylı ise)
- Talepleri görüntüleyebilir
- Talepleri kabul edebilir
- Profil yönetimi yapabilir
- Harita üzerinde talepleri görebilir
- Admin ise admin paneli kullanabilir

### Adminler
- Gönüllü başvurularını onaylayabilir/reddedebilir
- Duyuru oluşturabilir
- İstatistikleri görüntüleyebilir
- Sistem yönetimi yapabilir

## HİZMET KATEGORİLERİ
1. **Teknik Destek** - Telefon, tablet, bilgisayar yardımı
2. **Psikososyal Destek** - Sohbet, duygusal destek
3. **Gönüllü Yardımı** - Genel yardım ve rehberlik
4. **Randevu Yardımı** - Randevu alma ve yönetme
5. **Sağlık Desteği** - Sağlık konularında yardım

## TALEP DURUMLARI
- **pending** - Beklemede (henüz kabul edilmemiş)
- **accepted** - Kabul edilmiş (gönüllü atanmış)
- **in_progress** - Devam ediyor (gönüllü çalışıyor)
- **completed** - Tamamlandı

## ÖNCELİK SEVİYELERİ
- **Yüksek** - Acil durumlar
- **Orta** - Normal öncelik
- **Düşük** - Düşük öncelik

## DETAYLI İŞ AKIŞLARI

### 1. GÖNÜLLÜ BAŞVURU VE ONAY İŞ AKIŞI
```
BAŞLA
  ↓
Gönüllü Başvuru Formu Doldurur
  (Ad, Email, Şifre, Telefon, Yetenekler)
  ↓
Formu Gönderir (POST /api/volunteers)
  ↓
Veritabanına Kaydedilir
  (isApproved = 0, isAdmin = 0)
  ↓
Admin Bildirilir (Email bildirimi)
  ↓
Admin Başvuruyu İnceler
  ↓
  ├─► ONAYLA → isApproved = 1, Email gönderilir
  └─► REDDET → Veritabanından silinir
  ↓
BİTİR
```

### 2. YAŞLI KULLANICI TALEP OLUŞTURMA İŞ AKIŞI
```
BAŞLA
  ↓
Ana Sayfa (Senior Mode)
  ↓
Hizmet Kategorisi Seçer
  (Teknik, Psikososyal, Gönüllü, Randevu, Sağlık)
  ↓
Talep Formu Açılır
  ↓
Form Bilgileri Girilir:
  - Ad Soyad
  - Telefon
  - Yaş
  - Cinsiyet
  - Adres (Şehir, İlçe, Mahalle, Sokak, Daire)
  - Öncelik Seviyesi
  - Notlar
  ↓
Adres Geocoding (OpenStreetMap API)
  (Koordinatlar bulunur: lat, lng)
  ↓
Formu Gönderir (POST /api/requests)
  ↓
Veritabanına Kaydedilir
  (status = 'pending')
  ↓
Yetkinlik Eşleşmesi Yapılır
  (Uygun gönüllüler bulunur)
  ↓
Gönüllülere Bildirim Gönderilir
  ↓
Talep Haritada Görünür
  ↓
BİTİR
```

### 3. GÖNÜLLÜ TALEP KABUL İŞ AKIŞI
```
BAŞLA
  ↓
Gönüllü Giriş Yapar
  (Email, Şifre → JWT Token)
  ↓
Dashboard Yüklenir
  ↓
Talepler Listesi Görüntülenir
  (Filtreleme: Durum, Öncelik, Konum)
  ↓
Gönüllü Talep Detayını Görüntüler
  (Adres, Telefon, Notlar, Harita)
  ↓
Gönüllü Karar Verir:
  ├─► KABUL ET
  │     ↓
  │   Talep Güncellenir
  │   (status = 'accepted', assignedTo = volunteer_id)
  │     ↓
  │   Diğer Gönüllülere Bildirim
  │   (Talep artık kabul edildi)
  │     ↓
  │   Gönüllü Hizmeti Verir
  │     ↓
  │   status = 'in_progress'
  │     ↓
  │   Hizmet Tamamlanır
  │     ↓
  │   status = 'completed'
  │
  └─► REDDET / ATLA
        ↓
      Talep Listede Kalır
      (Diğer gönüllüler görebilir)
  ↓
BİTİR
```

### 4. GÖNÜLLÜ GİRİŞ VE DASHBOARD İŞ AKIŞI
```
BAŞLA
  ↓
Gönüllü Login Sayfası
  ↓
Email ve Şifre Girer
  ↓
Backend Doğrulama
  (Email kontrolü, Şifre hash karşılaştırma)
  ↓
  ├─► BAŞARILI
  │     ↓
  │   JWT Token Oluşturulur
  │     ↓
  │   Cookie'ye Kaydedilir
  │     ↓
  │   Dashboard Yüklenir
  │     ↓
  │   Veriler Yüklenir:
  │   - Talepler Listesi
  │   - Duyurular
  │   - Profil Bilgileri
  │   - İstatistikler (eğer admin ise)
  │     ↓
  │   Kullanıcı Seçim Yapar:
  │   - Ana Sayfa
  │   - Talepler
  │   - Harita Görünümü
  │   - Profil
  │   - Geri Bildirimler
  │   - Admin Paneli (eğer admin ise)
  │
  └─► BAŞARISIZ
        ↓
      Hata Mesajı Gösterilir
      (Email veya şifre hatalı)
  ↓
BİTİR
```

### 5. ADMIN GÖNÜLLÜ ONAY İŞ AKIŞI
```
BAŞLA
  ↓
Admin Giriş Yapar
  (isAdmin = 1 olan gönüllü)
  ↓
Admin Paneli Açılır
  ↓
Bekleyen Başvurular Listesi
  (isApproved = 0 olan gönüllüler)
  ↓
Admin Başvuruyu İnceler
  (Ad, Email, Telefon, Yetenekler)
  ↓
Admin Karar Verir:
  ├─► ONAYLA
  │     ↓
  │   isApproved = 1
  │   approvedAt = CURRENT_TIMESTAMP
  │   approvedBy = admin_id
  │     ↓
  │   Gönüllüye Email Gönderilir
  │   (Başvurunuz onaylandı)
  │     ↓
  │   Gönüllü Artık Giriş Yapabilir
  │
  └─► REDDET
        ↓
      Gönüllü Veritabanından Silinir
      (veya isApproved = -1 işaretlenir)
      ↓
      Gönüllüye Email Gönderilir
      (Başvurunuz reddedildi)
  ↓
BİTİR
```

### 6. DUYURU OLUŞTURMA İŞ AKIŞI
```
BAŞLA
  ↓
Admin veya Yetkili Gönüllü
  ↓
Duyuru Oluştur Formu
  ↓
Form Bilgileri:
  - Başlık
  - Mesaj
  - Öncelik (normal/urgent)
  ↓
Formu Gönderir (POST /api/announcements)
  ↓
Veritabanına Kaydedilir
  (createdBy = volunteer_id)
  ↓
Ana Sayfada Görüntülenir
  (Senior Mode'da tüm kullanıcılar görür)
  ↓
BİTİR
```

### 7. GERİ BİLDİRİM GÖNDERME İŞ AKIŞI
```
BAŞLA
  ↓
Yaşlı Kullanıcı Ana Sayfada
  ↓
Geri Bildirim Butonuna Tıklar
  ↓
Geri Bildirim Formu Açılır
  ↓
Form Bilgileri:
  - Ad (opsiyonel)
  - Telefon (opsiyonel)
  - Mesaj
  - Puan (1-5 yıldız)
  ↓
Formu Gönderir (POST /api/feedbacks)
  ↓
Veritabanına Kaydedilir
  ↓
Admin Paneli'nde Görüntülenir
  ↓
BİTİR
```

## TEKNİK DETAYLAR

### Veritabanı Tabloları
1. **volunteers** - Gönüllü bilgileri
2. **requests** - Talep bilgileri
3. **announcements** - Duyurular
4. **feedbacks** - Geri bildirimler

### API Endpoints
- `POST /api/volunteers` - Gönüllü başvurusu
- `POST /api/volunteers/login` - Gönüllü girişi
- `GET /api/volunteers` - Gönüllü listesi
- `POST /api/requests` - Talep oluşturma
- `GET /api/requests` - Talep listesi
- `PUT /api/requests/:id` - Talep güncelleme
- `POST /api/announcements` - Duyuru oluşturma
- `GET /api/announcements` - Duyuru listesi
- `POST /api/feedbacks` - Geri bildirim gönderme

### Yetkinlik Eşleşmesi
Sistem, talep tipine göre uygun gönüllüleri bulur:
- Teknik Destek → technical_repair yeteneği
- Psikososyal → psychology, companionship yetenekleri
- Sağlık → first_aid yeteneği
- vb.

## İSTENEN ÇIKTI

Lütfen aşağıdaki formatlarda görsel iş akış şemaları oluştur:

1. **Ana Sistem Akış Şeması** - Tüm sistemin genel görünümü (3 kullanıcı tipi arasındaki ilişkiler)

2. **Detaylı İş Akış Şemaları** - Her bir iş akışı için ayrı ayrı:
   - Gönüllü Başvuru ve Onay Akışı
   - Yaşlı Kullanıcı Talep Oluşturma Akışı
   - Gönüllü Talep Kabul Akışı
   - Gönüllü Giriş ve Dashboard Akışı
   - Admin Gönüllü Onay Akışı
   - Duyuru Oluşturma Akışı
   - Geri Bildirim Gönderme Akışı

3. **Veri Akış Şeması** - Sistemdeki veri akışını gösteren şema

**Format Gereksinimleri:**
- Görsel diagram formatında (flowchart, process diagram)
- Karar noktaları (diamond şekli) ile gösterilmeli
- İşlem adımları (rectangle) ile gösterilmeli
- Başlangıç/Bitiş noktaları (oval) ile gösterilmeli
- Renk kodlaması: Farklı kullanıcı tipleri için farklı renkler
- Türkçe etiketler kullanılmalı
- Detaylı ve anlaşılır olmalı

**Ek Bilgiler:**
- Her adımda hangi sistem bileşeninin (Frontend/Backend/Database) devreye girdiği belirtilmeli
- Hata durumları ve alternatif akışlar gösterilmeli
- API çağrıları ve veritabanı işlemleri işaretlenmeli






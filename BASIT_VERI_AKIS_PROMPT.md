# DİJİTAL DESTEK HATTI - BASİT VERİ AKIŞ DİYAGRAMI PROMPT

"Dijital Destek Hattı" projesi için basit ve anlaşılır bir **Veri Akış Diyagramı** oluştur.

## PROJE ÖZETİ
Yaşlılar için dijital destek platformu. 3 kullanıcı tipi var:
- **Yaşlı Kullanıcı** - Hizmet talep eder
- **Gönüllü** - Hizmet sağlar
- **Admin** - Sistemi yönetir

## SİSTEM YAPISI

**Frontend (React)** → **Backend (Node.js)** → **Veritabanı (SQLite)**

## TEMEL VERİ AKIŞLARI

### 1. YAŞLI KULLANICI TALEP OLUŞTURMA
```
Yaşlı Kullanıcı
  ↓ (Talep Bilgileri: Ad, Telefon, Adres, Hizmet Tipi)
Frontend
  ↓ (POST /api/requests)
Backend
  ↓ (Adres → Koordinat dönüşümü)
OpenStreetMap API
  ↓ (lat, lng koordinatları)
Backend
  ↓ (INSERT)
Veritabanı (requests tablosu)
  ↓ (Başarı mesajı)
Frontend
  ↓
Yaşlı Kullanıcı
```

### 2. GÖNÜLLÜ BAŞVURU
```
Gönüllü
  ↓ (Başvuru Formu: Ad, Email, Şifre, Telefon)
Frontend
  ↓ (POST /api/volunteers)
Backend
  ↓ (Şifre hash'leme)
Backend
  ↓ (INSERT - isApproved=0)
Veritabanı (volunteers tablosu)
  ↓ (Başarı mesajı)
Frontend
  ↓
Gönüllü
```

### 3. GÖNÜLLÜ GİRİŞİ
```
Gönüllü
  ↓ (Email, Şifre)
Frontend
  ↓ (POST /api/volunteers/login)
Backend
  ↓ (Email kontrolü - SELECT)
Veritabanı (volunteers tablosu)
  ↓ (Gönüllü bilgileri)
Backend
  ↓ (Şifre doğrulama + JWT token oluşturma)
Backend
  ↓ (JWT Token)
Frontend (Cookie'ye kaydedilir)
  ↓
Gönüllü (Dashboard açılır)
```

### 4. GÖNÜLLÜ TALEP KABUL ETME
```
Gönüllü
  ↓ (Talep ID, "Kabul Et" butonu)
Frontend
  ↓ (PUT /api/requests/:id - status='accepted')
Backend
  ↓ (UPDATE - assignedTo=volunteer_id)
Veritabanı (requests tablosu)
  ↓ (Güncellenmiş talep)
Frontend
  ↓
Gönüllü
```

### 5. ADMIN GÖNÜLLÜ ONAYI
```
Admin
  ↓ (Gönüllü ID, "Onayla" butonu)
Frontend
  ↓ (PUT /api/volunteers/:id - isApproved=1)
Backend
  ↓ (UPDATE)
Veritabanı (volunteers tablosu)
  ↓ (Email bildirimi)
Email Servisi
  ↓ (Onay mesajı)
Gönüllü
```

### 6. TALEP LİSTESİ GÖRÜNTÜLEME
```
Gönüllü
  ↓ (Sayfa yükleme)
Frontend
  ↓ (GET /api/requests)
Backend
  ↓ (SELECT)
Veritabanı (requests tablosu)
  ↓ (Talep listesi JSON)
Frontend
  ↓ (Liste gösterilir)
Gönüllü
```

### 7. DUYURU OLUŞTURMA
```
Admin
  ↓ (Duyuru Formu: Başlık, Mesaj)
Frontend
  ↓ (POST /api/announcements)
Backend
  ↓ (INSERT)
Veritabanı (announcements tablosu)
  ↓ (Başarı mesajı)
Frontend
  ↓
Admin
```

### 8. GERİ BİLDİRİM GÖNDERME
```
Yaşlı Kullanıcı
  ↓ (Geri Bildirim Formu: Mesaj, Puan)
Frontend
  ↓ (POST /api/feedbacks)
Backend
  ↓ (INSERT)
Veritabanı (feedbacks tablosu)
  ↓ (Başarı mesajı)
Frontend
  ↓
Yaşlı Kullanıcı
```

## VERİTABANI TABLOLARI

1. **volunteers** - Gönüllü bilgileri
2. **requests** - Talep bilgileri
3. **announcements** - Duyurular
4. **feedbacks** - Geri bildirimler

## İSTENEN ÇIKTI

**Basit bir Veri Akış Diyagramı oluştur:**

1. **Ana Diyagram** - Tüm sistemin basit görünümü:
   - 3 kullanıcı tipi (Yaşlı Kullanıcı, Gönüllü, Admin)
   - Frontend
   - Backend
   - Veritabanı
   - Dış servisler (OpenStreetMap, Email)

2. **Temel Veri Akışları:**
   - Kullanıcılar → Frontend → Backend → Veritabanı
   - Veritabanı → Backend → Frontend → Kullanıcılar
   - Backend → Dış Servisler (OpenStreetMap, Email)

**Format:**
- Basit kutu ve oklar kullan
- Her akışı tek satırda göster
- Türkçe etiketler
- Renkli olabilir (farklı kullanıcı tipleri için farklı renkler)

**Örnek Görünüm:**
```
┌─────────────────┐
│ Yaşlı Kullanıcı │
└────────┬────────┘
         │ Talep Bilgileri
         ▼
┌─────────────────┐
│   Frontend      │
└────────┬────────┘
         │ API Çağrısı
         ▼
┌─────────────────┐
│    Backend      │
└────────┬────────┘
         │ SQL
         ▼
┌─────────────────┐
│  Veritabanı     │
└─────────────────┘
```

**Önemli:**
- Çok detaylı olmasın, sadece ana akışları göster
- Her adımda ne olduğu anlaşılır olsun
- Karmaşık teknik detaylar olmasın



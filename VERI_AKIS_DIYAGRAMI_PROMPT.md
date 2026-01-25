# DİJİTAL DESTEK HATTI - VERİ AKIŞ DİYAGRAMI (DFD) PROMPT

Aşağıdaki bilgilere dayanarak "Dijital Destek Hattı" projesinin detaylı **Veri Akış Diyagramlarını (Data Flow Diagram - DFD)** görsel formatında oluştur.

## PROJE ÖZETİ
Dijital Destek Hattı, yaşlı bireylerin dijital dünyada karşılaştıkları zorluklara destek olmak için geliştirilmiş bir web platformudur. Sistem React frontend, Node.js/Express backend ve SQLite veritabanı kullanmaktadır.

## SİSTEM MİMARİSİ

### Katmanlar
1. **Frontend (React + TypeScript)**
   - Kullanıcı arayüzü
   - API çağrıları (fetch API)
   - State yönetimi
   - Cookie yönetimi (JWT token)

2. **Backend (Node.js + Express)**
   - RESTful API endpoints
   - Authentication (JWT)
   - Password hashing (PBKDF2)
   - Email servisi (Nodemailer)
   - Geocoding servisi (OpenStreetMap)

3. **Veritabanı (SQLite)**
   - volunteers tablosu
   - requests tablosu
   - announcements tablosu
   - feedbacks tablosu

### Dış Sistemler
- **OpenStreetMap API** - Adres geocoding için
- **Email Servisi (SMTP)** - Bildirim gönderme için

## DFD SEVİYELERİ

### SEVİYE 0: CONTEXT DIAGRAM (Bağlam Diyagramı)

**Dış Varlıklar:**
1. **Yaşlı Kullanıcı** - Hizmet talep eden
2. **Gönüllü** - Hizmet sağlayan
3. **Admin** - Sistem yöneticisi
4. **OpenStreetMap API** - Harita servisi
5. **Email Servisi** - Bildirim servisi

**Veri Akışları:**

**Yaşlı Kullanıcı ↔ Sistem:**
- Talep Bilgileri (giriş)
- Talep Onayı (çıkış)
- Duyuru Bilgileri (çıkış)
- Geri Bildirim Bilgileri (giriş)

**Gönüllü ↔ Sistem:**
- Başvuru Bilgileri (giriş)
- Giriş Bilgileri (Email, Şifre) (giriş)
- Talep Listesi (çıkış)
- Talep Güncelleme Bilgileri (giriş)
- Profil Bilgileri (giriş/çıkış)
- JWT Token (çıkış)

**Admin ↔ Sistem:**
- Gönüllü Onay/Red Bilgileri (giriş)
- Duyuru Bilgileri (giriş)
- İstatistik Bilgileri (çıkış)
- Geri Bildirim Listesi (çıkış)

**Sistem ↔ OpenStreetMap API:**
- Adres Bilgisi (giriş)
- Koordinat Bilgisi (lat, lng) (çıkış)

**Sistem ↔ Email Servisi:**
- Email İçeriği (giriş)
- Email Gönderim Onayı (çıkış)

### SEVİYE 1: ANA SÜREÇLER

**Ana Süreçler:**

1. **1.0 Gönüllü Yönetimi**
   - Gönüllü başvurusu alma
   - Gönüllü girişi doğrulama
   - Gönüllü bilgilerini güncelleme
   - Gönüllü listesi sağlama

2. **2.0 Talep Yönetimi**
   - Talep oluşturma
   - Talep listesi sağlama
   - Talep güncelleme
   - Talep silme
   - Yetkinlik eşleşmesi

3. **3.0 Duyuru Yönetimi**
   - Duyuru oluşturma
   - Duyuru listesi sağlama
   - Duyuru güncelleme
   - Duyuru silme

4. **4.0 Geri Bildirim Yönetimi**
   - Geri bildirim alma
   - Geri bildirim listesi sağlama

5. **5.0 Admin Yönetimi**
   - Gönüllü onay/red işlemleri
   - İstatistik hesaplama
   - Sistem yönetimi

6. **6.0 Geocoding Servisi**
   - Adres koordinat dönüşümü

7. **7.0 Email Servisi**
   - Email gönderme

**Veri Depoları:**

- **D1: Gönüllüler** (volunteers tablosu)
  - Gönüllü bilgileri
  - Onay durumu
  - Admin yetkisi

- **D2: Talepler** (requests tablosu)
  - Talep bilgileri
  - Durum bilgisi
  - Konum bilgisi

- **D3: Duyurular** (announcements tablosu)
  - Duyuru bilgileri
  - Öncelik bilgisi

- **D4: Geri Bildirimler** (feedbacks tablosu)
  - Geri bildirim bilgileri
  - Puan bilgisi

### SEVİYE 2: DETAYLI SÜREÇLER

#### 1.0 GÖNÜLLÜ YÖNETİMİ - Detaylı

**1.1 Gönüllü Başvurusu**
- Giriş: Başvuru Formu (Ad, Email, Şifre, Telefon, Yetenekler)
- İşlem: Şifre hash'leme (PBKDF2)
- Çıkış: Gönüllü Kaydı → D1 (isApproved=0)
- Çıkış: Admin Bildirimi → 7.0 Email Servisi

**1.2 Gönüllü Girişi**
- Giriş: Email, Şifre
- İşlem: Email kontrolü → D1
- İşlem: Şifre doğrulama (PBKDF2 verify)
- İşlem: JWT token oluşturma
- Çıkış: JWT Token → Cookie
- Çıkış: Gönüllü Bilgileri → Frontend

**1.3 Gönüllü Güncelleme**
- Giriş: Güncellenmiş Gönüllü Bilgileri
- İşlem: Veri doğrulama
- Çıkış: Güncellenmiş Kayıt → D1

**1.4 Gönüllü Listesi**
- Giriş: Filtre Parametreleri (opsiyonel)
- İşlem: SQL sorgusu → D1
- Çıkış: Gönüllü Listesi → Frontend

#### 2.0 TALEP YÖNETİMİ - Detaylı

**2.1 Talep Oluşturma**
- Giriş: Talep Formu (Ad, Telefon, Adres, Tip, Öncelik, Notlar)
- İşlem: Adres Geocoding → 6.0 Geocoding Servisi
- İşlem: Koordinat alma (lat, lng)
- İşlem: Talep kaydı oluşturma
- Çıkış: Talep Kaydı → D2 (status='pending')
- İşlem: Yetkinlik Eşleşmesi → D1 (gönüllü yetenekleri)
- Çıkış: Eşleşen Gönüllülere Bildirim → 7.0 Email Servisi

**2.2 Talep Listesi**
- Giriş: Filtre Parametreleri (Durum, Öncelik, Konum)
- İşlem: SQL sorgusu → D2
- Çıkış: Talep Listesi → Frontend

**2.3 Talep Güncelleme**
- Giriş: Talep ID, Güncelleme Bilgileri (status, assignedTo)
- İşlem: Veri doğrulama
- İşlem: SQL UPDATE → D2
- Çıkış: Güncellenmiş Talep → Frontend
- Çıkış: Bildirim → 7.0 Email Servisi (durum değişikliği)

**2.4 Talep Silme**
- Giriş: Talep ID
- İşlem: SQL DELETE → D2
- Çıkış: Silme Onayı → Frontend

**2.5 Yetkinlik Eşleşmesi**
- Giriş: Talep Tipi
- İşlem: Gönüllü yetenekleri sorgusu → D1
- İşlem: Eşleşme algoritması
- Çıkış: Eşleşen Gönüllü Listesi

#### 3.0 DUYURU YÖNETİMİ - Detaylı

**3.1 Duyuru Oluşturma**
- Giriş: Duyuru Formu (Başlık, Mesaj, Öncelik)
- Giriş: Gönüllü ID (createdBy)
- İşlem: Veri doğrulama
- Çıkış: Duyuru Kaydı → D3

**3.2 Duyuru Listesi**
- Giriş: Filtre Parametreleri (opsiyonel)
- İşlem: SQL sorgusu → D3
- Çıkış: Duyuru Listesi → Frontend

**3.3 Duyuru Güncelleme**
- Giriş: Duyuru ID, Güncelleme Bilgileri
- İşlem: SQL UPDATE → D3
- Çıkış: Güncellenmiş Duyuru → Frontend

**3.4 Duyuru Silme**
- Giriş: Duyuru ID
- İşlem: SQL DELETE → D3
- Çıkış: Silme Onayı → Frontend

#### 4.0 GERİ BİLDİRİM YÖNETİMİ - Detaylı

**4.1 Geri Bildirim Alma**
- Giriş: Geri Bildirim Formu (Ad, Telefon, Mesaj, Puan)
- İşlem: Veri doğrulama
- Çıkış: Geri Bildirim Kaydı → D4

**4.2 Geri Bildirim Listesi**
- Giriş: Filtre Parametreleri (opsiyonel)
- İşlem: SQL sorgusu → D4
- Çıkış: Geri Bildirim Listesi → Frontend (Admin için)

#### 5.0 ADMIN YÖNETİMİ - Detaylı

**5.1 Gönüllü Onay/Red**
- Giriş: Gönüllü ID, Onay/Red Kararı
- İşlem: SQL UPDATE → D1 (isApproved, approvedAt, approvedBy)
- Çıkış: Güncellenmiş Gönüllü → D1
- Çıkış: Email Bildirimi → 7.0 Email Servisi

**5.2 İstatistik Hesaplama**
- İşlem: SQL sorguları → D1, D2, D3, D4
- Çıkış: İstatistik Verileri (Toplam gönüllü, Toplam talep, vb.) → Frontend

**5.3 Sistem Yönetimi**
- Giriş: Sistem Ayarları
- İşlem: Ayarları kaydetme
- Çıkış: Güncellenmiş Ayarlar

#### 6.0 GEOCODING SERVİSİ - Detaylı

**6.1 Adres Koordinat Dönüşümü**
- Giriş: Adres Bilgisi (Şehir, İlçe, Mahalle, Sokak)
- İşlem: OpenStreetMap API çağrısı
- Çıkış: Koordinat Bilgisi (lat, lng)

#### 7.0 EMAIL SERVİSİ - Detaylı

**7.1 Email Gönderme**
- Giriş: Alıcı Email, Konu, İçerik
- İşlem: SMTP bağlantısı
- İşlem: Email gönderme
- Çıkış: Gönderim Onayı

## VERİ AKIŞ DETAYLARI

### Veri Akış Tanımlamaları

**1. Başvuru Formu**
- İçerik: Ad, Email, Şifre, Telefon, Yetenekler (JSON array)
- Format: JSON
- Kaynak: Gönüllü
- Hedef: 1.1 Gönüllü Başvurusu

**2. Giriş Bilgileri**
- İçerik: Email, Şifre
- Format: JSON
- Kaynak: Gönüllü
- Hedef: 1.2 Gönüllü Girişi

**3. JWT Token**
- İçerik: Token string (user_id, email, isAdmin, exp)
- Format: String
- Kaynak: 1.2 Gönüllü Girişi
- Hedef: Frontend (Cookie)

**4. Talep Formu**
- İçerik: Ad, Telefon, Yaş, Cinsiyet, Adres, Tip, Öncelik, Notlar
- Format: JSON
- Kaynak: Yaşlı Kullanıcı
- Hedef: 2.1 Talep Oluşturma

**5. Adres Bilgisi**
- İçerik: Şehir, İlçe, Mahalle, Sokak, Daire No
- Format: JSON
- Kaynak: 2.1 Talep Oluşturma
- Hedef: 6.1 Adres Koordinat Dönüşümü

**6. Koordinat Bilgisi**
- İçerik: lat (latitude), lng (longitude)
- Format: JSON
- Kaynak: 6.1 Adres Koordinat Dönüşümü
- Hedef: 2.1 Talep Oluşturma

**7. Talep Kaydı**
- İçerik: id, name, type, priority, status, location, phone, age, gender, notes, createdAt
- Format: Database Record
- Kaynak: 2.1 Talep Oluşturma
- Hedef: D2 (Talepler)

**8. Talep Listesi**
- İçerik: Talep objeleri array
- Format: JSON Array
- Kaynak: D2 (Talepler)
- Hedef: Frontend

**9. Talep Güncelleme Bilgileri**
- İçerik: status, assignedTo, notes
- Format: JSON
- Kaynak: Gönüllü
- Hedef: 2.3 Talep Güncelleme

**10. Duyuru Formu**
- İçerik: title, message, priority, createdBy
- Format: JSON
- Kaynak: Admin/Gönüllü
- Hedef: 3.1 Duyuru Oluşturma

**11. Duyuru Listesi**
- İçerik: Duyuru objeleri array
- Format: JSON Array
- Kaynak: D3 (Duyurular)
- Hedef: Frontend

**12. Geri Bildirim Formu**
- İçerik: name, phone, message, rating
- Format: JSON
- Kaynak: Yaşlı Kullanıcı
- Hedef: 4.1 Geri Bildirim Alma

**13. Gönüllü Onay/Red Bilgileri**
- İçerik: volunteer_id, action (approve/reject)
- Format: JSON
- Kaynak: Admin
- Hedef: 5.1 Gönüllü Onay/Red

**14. Email İçeriği**
- İçerik: recipient, subject, body, template
- Format: JSON
- Kaynak: 1.1, 2.1, 5.1 (çeşitli süreçler)
- Hedef: 7.1 Email Gönderme

**15. İstatistik Verileri**
- İçerik: totalVolunteers, totalRequests, pendingRequests, completedRequests, totalFeedbacks
- Format: JSON
- Kaynak: 5.2 İstatistik Hesaplama
- Hedef: Frontend (Admin Panel)

## VERİ DEPOLARI DETAYLARI

### D1: Gönüllüler (volunteers)
**Veri Yapısı:**
- id (INTEGER, PK)
- name (TEXT)
- email (TEXT, UNIQUE)
- password (TEXT) - PBKDF2 hash
- phone (TEXT)
- isActive (INTEGER)
- lastActive (TEXT)
- skills (TEXT) - JSON array
- availabilityStatus (TEXT)
- isApproved (INTEGER)
- isAdmin (INTEGER)
- createdAt (TEXT)
- approvedAt (TEXT)
- approvedBy (INTEGER, FK)

**Veri Akışları:**
- Gönüllü Kaydı → D1 (INSERT)
- Gönüllü Bilgileri ← D1 (SELECT)
- Güncellenmiş Gönüllü → D1 (UPDATE)
- Gönüllü Onay Bilgisi → D1 (UPDATE)

### D2: Talepler (requests)
**Veri Yapısı:**
- id (INTEGER, PK)
- name (TEXT)
- type (TEXT)
- priority (TEXT)
- time (TEXT)
- status (TEXT)
- phone (TEXT)
- age (INTEGER)
- gender (TEXT)
- notes (TEXT)
- city (TEXT)
- district (TEXT)
- neighborhood (TEXT)
- street (TEXT)
- apartmentNo (TEXT)
- address (TEXT)
- lat (REAL)
- lng (REAL)
- assignedTo (INTEGER, FK → volunteers.id)
- createdAt (TEXT)

**Veri Akışları:**
- Talep Kaydı → D2 (INSERT)
- Talep Listesi ← D2 (SELECT)
- Güncellenmiş Talep → D2 (UPDATE)
- Talep Silme → D2 (DELETE)

### D3: Duyurular (announcements)
**Veri Yapısı:**
- id (INTEGER, PK)
- title (TEXT)
- message (TEXT)
- priority (TEXT)
- createdBy (INTEGER, FK → volunteers.id)
- createdAt (TEXT)

**Veri Akışları:**
- Duyuru Kaydı → D3 (INSERT)
- Duyuru Listesi ← D3 (SELECT)
- Güncellenmiş Duyuru → D3 (UPDATE)
- Duyuru Silme → D3 (DELETE)

### D4: Geri Bildirimler (feedbacks)
**Veri Yapısı:**
- id (INTEGER, PK)
- name (TEXT)
- phone (TEXT)
- message (TEXT)
- rating (INTEGER)
- createdAt (TEXT)

**Veri Akışları:**
- Geri Bildirim Kaydı → D4 (INSERT)
- Geri Bildirim Listesi ← D4 (SELECT)

## İSTENEN ÇIKTI

Lütfen aşağıdaki seviyelerde **Veri Akış Diyagramları (DFD)** oluştur:

### 1. SEVİYE 0: CONTEXT DIAGRAM
- Sistem merkezde
- Tüm dış varlıklar (Yaşlı Kullanıcı, Gönüllü, Admin, OpenStreetMap API, Email Servisi)
- Sistem ile dış varlıklar arasındaki veri akışları
- Her veri akışı etiketlenmeli

### 2. SEVİYE 1: ANA SÜREÇLER DİYAGRAMI
- 7 ana süreç (1.0-7.0)
- 4 veri deposu (D1-D4)
- Dış varlıklar
- Tüm veri akışları (süreçler, veri depoları, dış varlıklar arasında)
- Her veri akışı numaralandırılmalı ve etiketlenmeli

### 3. SEVİYE 2: DETAYLI SÜREÇ DİYAGRAMLARI
Her ana süreç için ayrı detaylı diyagram:
- **1.0 Gönüllü Yönetimi** → 1.1, 1.2, 1.3, 1.4 alt süreçleri
- **2.0 Talep Yönetimi** → 2.1, 2.2, 2.3, 2.4, 2.5 alt süreçleri
- **3.0 Duyuru Yönetimi** → 3.1, 3.2, 3.3, 3.4 alt süreçleri
- **4.0 Geri Bildirim Yönetimi** → 4.1, 4.2 alt süreçleri
- **5.0 Admin Yönetimi** → 5.1, 5.2, 5.3 alt süreçleri
- **6.0 Geocoding Servisi** → 6.1 alt süreci
- **7.0 Email Servisi** → 7.1 alt süreci

### 4. VERİ DEPOSU DETAYLARI
Her veri deposu için:
- Veri yapısı (tablo şeması)
- Veri akışları (INSERT, SELECT, UPDATE, DELETE işlemleri)

## FORMAT GEREKSİNİMLERİ

**DFD Sembolleri:**
- **Daire (Oval)**: Dış Varlık (External Entity)
- **Yuvarlak Köşeli Dikdörtgen**: Süreç (Process)
- **Açık Dikdörtgen**: Veri Deposu (Data Store)
- **Ok**: Veri Akışı (Data Flow)

**Renk Kodlaması:**
- Dış Varlıklar: Mavi
- Süreçler: Yeşil
- Veri Depoları: Turuncu
- Veri Akışları: Siyah (oklar)

**Etiketleme:**
- Her veri akışı açıklayıcı bir etiket ile işaretlenmeli
- Her süreç numaralandırılmalı (1.0, 1.1, vb.)
- Her veri deposu harfle işaretlenmeli (D1, D2, vb.)
- Veri akış yönü oklarla gösterilmeli

**Ek Bilgiler:**
- Her seviyede numaralandırma tutarlı olmalı
- Alt süreçler ana süreç numarasını içermeli (örn: 2.1, 2.2 → 2.0'ın alt süreçleri)
- Veri akışları hem giriş hem çıkış yönlerini göstermeli
- Veri deposu işlemleri (oklar) üzerinde işlem tipi belirtilmeli (örn: "SELECT", "INSERT")

## ÖRNEK VERİ AKIŞI GÖSTERİMİ

**Örnek 1: Talep Oluşturma Veri Akışı**
```
[Yaşlı Kullanıcı] 
  --Talep Formu--> 
[2.1 Talep Oluşturma] 
  --Adres Bilgisi--> 
[6.1 Adres Koordinat Dönüşümü] 
  --Koordinat Bilgisi--> 
[2.1 Talep Oluşturma] 
  --Talep Kaydı (INSERT)--> 
[D2: Talepler]
```

**Örnek 2: Gönüllü Girişi Veri Akışı**
```
[Gönüllü] 
  --Giriş Bilgileri--> 
[1.2 Gönüllü Girişi] 
  --Email Sorgusu (SELECT)--> 
[D1: Gönüllüler] 
  --Gönüllü Bilgileri--> 
[1.2 Gönüllü Girişi] 
  --JWT Token--> 
[Gönüllü]
```

## ÖNEMLİ NOTLAR

1. **Veri Güvenliği**: Şifreler asla düz metin olarak akışta gösterilmemeli, sadece hash'lenmiş halleri gösterilmeli
2. **Authentication**: JWT token'lar cookie üzerinden taşınır
3. **API Çağrıları**: Frontend-Backend arası tüm iletişim RESTful API üzerinden
4. **Veritabanı İşlemleri**: Tüm veritabanı işlemleri parametreli sorgular ile (SQL injection koruması)
5. **Hata Yönetimi**: Her süreçte hata durumları için alternatif akışlar gösterilmeli






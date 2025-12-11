# Backend Server

Dijital Destek Hattı backend API server'ı.

## Kurulum

```bash
npm install
```

## Çalıştırma

Development modu:
```bash
npm run dev
```

Production modu:
```bash
npm start
```

Server `http://localhost:3001` adresinde çalışacaktır.

## API Endpoints

### Volunteers
- `GET /api/volunteers` - Tüm gönüllüleri getir
- `POST /api/volunteers` - Yeni gönüllü oluştur
- `POST /api/volunteers/login` - Gönüllü girişi

### Requests
- `GET /api/requests` - Tüm talepleri getir
- `POST /api/requests` - Yeni talep oluştur
- `PUT /api/requests/:id` - Talep güncelle
- `DELETE /api/requests/:id` - Talep sil

### Announcements
- `GET /api/announcements` - Tüm duyuruları getir
- `POST /api/announcements` - Yeni duyuru oluştur
- `PUT /api/announcements/:id` - Duyuru güncelle
- `DELETE /api/announcements/:id` - Duyuru sil

## Database

SQLite database kullanılmaktadır. Database dosyası `database.sqlite` olarak oluşturulur.

## Güvenlik

- Şifreler bcrypt ile hash'lenir
- CORS aktif
- SQL injection koruması için parametreli sorgular kullanılır


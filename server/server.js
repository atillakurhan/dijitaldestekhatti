import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import crypto from 'crypto';
import cookieParser from 'cookie-parser';
import jwt from 'jsonwebtoken';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;
const HOST = process.env.HOST || '0.0.0.0'; // Tüm network interface'lerinden dinle

const isProduction = process.env.NODE_ENV === 'production';

if (isProduction && !process.env.JWT_SECRET) {
  console.error('JWT_SECRET tanımlı değil. Sunucu gizli anahtar olmadan başlatılmaz.');
  process.exit(1);
}
// Geliştirirken her açılışta yeni anahtar üretilir, bu yüzden yeniden giriş yapmak gerekir.
const JWT_SECRET = process.env.JWT_SECRET || crypto.randomBytes(32).toString('hex');
const JWT_EXPIRES_IN = '7d'; // 7 gün

// PBKDF2-SHA256 Password Hashing
const PBKDF2_ITERATIONS = 1000000; // Django ile uyumlu (1 milyon iterasyon)
const PBKDF2_KEY_LENGTH = 32; // 256 bit (SHA-256 için)
const PBKDF2_SALT_LENGTH = 16; // 128 bit salt

// Password hash fonksiyonu (Django formatı: pbkdf2_sha256$iterations$salt$hash)
const hashPassword = (password) => {
  const salt = crypto.randomBytes(PBKDF2_SALT_LENGTH).toString('base64');
  const hash = crypto.pbkdf2Sync(
    password,
    salt,
    PBKDF2_ITERATIONS,
    PBKDF2_KEY_LENGTH,
    'sha256'
  ).toString('base64');

  // Django formatı: pbkdf2_sha256$iterations$salt$hash
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${salt}$${hash}`;
};

// Password verify fonksiyonu
const verifyPassword = (password, storedHash) => {
  // Django PBKDF2 formatı kontrolü
  if (storedHash.startsWith('pbkdf2_sha256$')) {
    const parts = storedHash.split('$');
    if (parts.length !== 4 || parts[0] !== 'pbkdf2_sha256') {
      return false;
    }

    const iterations = parseInt(parts[1], 10);
    const salt = parts[2];
    const hash = parts[3];

    const computedHash = crypto.pbkdf2Sync(
      password,
      salt,
      iterations,
      PBKDF2_KEY_LENGTH,
      'sha256'
    ).toString('base64');

    const expected = Buffer.from(hash);
    const actual = Buffer.from(computedHash);
    return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
  }

  return false;
};

// CORS ayarları - cookie'ler için credentials gerekli
// Development için tüm origin'lere izin ver (production'da sadece belirli origin'ler)
const allowedOrigins = process.env.FRONTEND_URL
  ? [process.env.FRONTEND_URL]
  : [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      /^http:\/\/10\.\d{1,3}\.\d{1,3}\.\d{1,3}:5173$/, // Local network IP'leri için regex
      /^http:\/\/192\.168\.\d{1,3}\.\d{1,3}:5173$/, // Local network IP'leri için regex
    ];

app.use(cors({
  origin: (origin, callback) => {
    // Origin yoksa (same-origin request) veya allowedOrigins'de varsa izin ver
    if (!origin || allowedOrigins.some(allowed => {
      if (typeof allowed === 'string') {
        return origin === allowed;
      }
      if (allowed instanceof RegExp) {
        return allowed.test(origin);
      }
      return false;
    })) {
      callback(null, true);
    } else {
      // Development modunda tüm origin'lere izin ver
      if (!isProduction) {
        callback(null, true);
      } else {
        callback(new Error('CORS policy: Origin not allowed'));
      }
    }
  },
  credentials: true // Cookie'lerin gönderilmesi için
}));
app.use(express.json());
app.use(cookieParser()); // Cookie parser middleware

// Database bağlantısı
const dbPath = process.env.DB_PATH || join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Database tablolarını oluştur
db.serialize(() => {
  // Volunteers tablosu
  db.run(`CREATE TABLE IF NOT EXISTS volunteers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    phone TEXT,
    isActive INTEGER DEFAULT 1,
    lastActive TEXT,
    skills TEXT, -- JSON array olarak saklanacak
    availabilityStatus TEXT DEFAULT 'offline',
    isApproved INTEGER DEFAULT 0,
    isAdmin INTEGER DEFAULT 0,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    approvedAt TEXT,
    approvedBy INTEGER
  )`);

  // Eski veritabanlarında olmayan kolonları ekler. Kolon varsa SQLite hata verir, o hata yok sayılır.
  db.run(`ALTER TABLE volunteers ADD COLUMN skills TEXT`, () => {});
  db.run(`ALTER TABLE volunteers ADD COLUMN availabilityStatus TEXT DEFAULT 'offline'`, () => {});
  db.run(`ALTER TABLE volunteers ADD COLUMN isApproved INTEGER DEFAULT 0`, () => {});
  db.run(`ALTER TABLE volunteers ADD COLUMN isAdmin INTEGER DEFAULT 0`, () => {});
  db.run(`ALTER TABLE volunteers ADD COLUMN approvedAt TEXT`, () => {});
  db.run(`ALTER TABLE volunteers ADD COLUMN approvedBy INTEGER`, () => {});
  db.run(`ALTER TABLE volunteers ADD COLUMN createdAt TEXT DEFAULT CURRENT_TIMESTAMP`, () => {});
  db.run(`ALTER TABLE volunteers ADD COLUMN preferredLanguage TEXT DEFAULT 'tr'`, () => {});

  // Requests tablosu
  db.run(`CREATE TABLE IF NOT EXISTS requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    priority TEXT NOT NULL,
    time TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    phone TEXT,
    age INTEGER,
    gender TEXT,
    notes TEXT,
    city TEXT,
    district TEXT,
    neighborhood TEXT,
    street TEXT,
    apartmentNo TEXT,
    address TEXT,
    lat REAL,
    lng REAL,
    assignedTo INTEGER,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (assignedTo) REFERENCES volunteers(id)
  )`);

  // Announcements tablosu
  db.run(`CREATE TABLE IF NOT EXISTS announcements (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    priority TEXT NOT NULL DEFAULT 'normal',
    createdBy INTEGER NOT NULL,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (createdBy) REFERENCES volunteers(id)
  )`);

  // Announcements için çok dilli kolonlar
  db.run(`ALTER TABLE announcements ADD COLUMN title_en TEXT`, () => {});
  db.run(`ALTER TABLE announcements ADD COLUMN message_en TEXT`, () => {});

  // Feedbacks tablosu (yaşlılar için geri bildirimler)
  db.run(`CREATE TABLE IF NOT EXISTS feedbacks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    phone TEXT,
    message TEXT NOT NULL,
    rating INTEGER,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`);

  // İlk kurulumda tek bir yönetici açılır. Bilgiler .env dosyasından okunur, şifre verilmezse rastgele üretilir.
  db.get('SELECT COUNT(*) as count FROM volunteers', (err, row) => {
    if (err || row.count > 0) return;

    const email = process.env.ADMIN_EMAIL || 'admin@localhost';
    const password = process.env.ADMIN_PASSWORD || crypto.randomBytes(9).toString('base64url');
    db.run(
      'INSERT INTO volunteers (name, email, password, isActive, isApproved, isAdmin) VALUES (?, ?, ?, 1, 1, 1)',
      ['Yönetici', email, hashPassword(password)],
      (insertErr) => {
        if (insertErr) return console.error('Yönetici hesabı açılamadı:', insertErr.message);
        console.log(`İlk yönetici hesabı: ${email}`);
        if (!process.env.ADMIN_PASSWORD) console.log(`Tek seferlik gösterilen şifre: ${password}`);
      }
    );
  });
});

// ========== YETKİ ==========

// Giriş yapmış ve onaylanmış gönüllü. Taleplerde adres ve telefon olduğu için liste herkese açık değildir.
const requireVolunteer = (req, res, next) => {
  let decoded;
  try {
    decoded = jwt.verify(req.cookies.volunteer_auth, JWT_SECRET);
  } catch {
    return res.status(401).json({ error: 'Giriş yapmanız gerekiyor' });
  }
  db.get('SELECT id, name, email, isAdmin, isApproved FROM volunteers WHERE id = ?', [decoded.id], (err, row) => {
    if (err) return res.status(500).json({ error: 'Sunucu hatası' });
    if (!row || (row.isApproved !== 1 && row.isAdmin !== 1)) {
      return res.status(403).json({ error: 'Bu işlem için yetkiniz yok' });
    }
    req.user = row;
    next();
  });
};

const requireAdmin = [requireVolunteer, (req, res, next) => {
  if (req.user.isAdmin !== 1) return res.status(403).json({ error: 'Admin yetkisi gerekli' });
  next();
}];

// Aynı adresten art arda yapılan istekleri sınırlar.
const rateLimit = (max, windowMs) => {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now();
    const recent = (hits.get(req.ip) || []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      return res.status(429).json({ error: 'Çok fazla deneme yapıldı, biraz sonra tekrar deneyin' });
    }
    hits.set(req.ip, [...recent, now]);
    if (hits.size > 5000) hits.clear();
    next();
  };
};

const text = (value, max = 500) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

// ========== VOLUNTEERS API ==========

// Tüm gönüllüleri getir (sadece onaylanmış olanlar)
app.get('/api/volunteers', requireVolunteer, (req, res) => {
  db.all("SELECT id, name, email, phone, isActive, lastActive, skills, availabilityStatus, isApproved, isAdmin FROM volunteers WHERE isApproved = 1", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    const volunteers = rows.map(row => ({
      ...row,
      skills: row.skills ? JSON.parse(row.skills) : [],
      availabilityStatus: row.availabilityStatus || 'offline'
    }));
    res.json(volunteers);
  });
});

// Gönüllü oluştur
app.post('/api/volunteers', rateLimit(10, 60 * 60 * 1000), (req, res) => {
  const name = text(req.body.name, 120);
  const email = text(req.body.email, 200).toLowerCase();
  const phone = text(req.body.phone, 20);
  const { password } = req.body;

  if (!name || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: 'Ad ve geçerli bir e-posta gerekli' });
  }
  if (typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({ error: 'Şifre en az 8 karakter olmalı' });
  }

  // Önce email'in zaten var olup olmadığını kontrol et
  db.get("SELECT id FROM volunteers WHERE email = ?", [email], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    if (row) {
      res.status(400).json({ error: 'Bu e-posta adresi zaten kayıtlı!' });
      return;
    }

    // Email yoksa başvuru yap (isApproved = 0)
    const hashedPassword = hashPassword(password);

    db.run(
      "INSERT INTO volunteers (name, email, password, phone, isActive, availabilityStatus, isApproved, isAdmin, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))",
      [name, email, hashedPassword, phone, 0, 'offline', 0, 0],
      function(err) {
        if (err) {
          // UNIQUE constraint hatası için özel mesaj
          if (err.message && err.message.includes('UNIQUE constraint')) {
            res.status(400).json({ error: 'Bu e-posta adresi zaten kayıtlı!' });
          } else {
            res.status(400).json({ error: err.message });
          }
          return;
        }
        // Başvuru başarılı mesajı döndür (otomatik giriş yapma)
        res.json({
          success: true,
          message: 'Başvurunuz alındı! Admin onayından sonra email ile bilgilendirileceksiniz.',
          id: this.lastID
        });
      }
    );
  });
});

// Gönüllü girişi
app.post('/api/volunteers/login', rateLimit(10, 15 * 60 * 1000), (req, res) => {
  const email = text(req.body.email, 200).toLowerCase();
  const password = typeof req.body.password === 'string' ? req.body.password : '';

  db.get("SELECT * FROM volunteers WHERE lower(email) = ?", [email], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(401).json({ error: 'E-posta veya şifre hatalı' });
      return;
    }

    if (verifyPassword(password, row.password)) {
      // Onay kontrolü (admin'ler için onay kontrolü yok)
      if (row.isApproved !== 1 && row.isAdmin !== 1) {
        res.status(403).json({ error: 'Hesabınız henüz onaylanmamış. Lütfen admin onayı bekleyin. Onaylandıktan sonra email ile bilgilendirileceksiniz.' });
        return;
      }

      // Son aktif zamanı güncelle
      db.run("UPDATE volunteers SET lastActive = datetime('now'), isActive = 1 WHERE id = ?", [row.id]);

      const { password: _, ...volunteer } = row;
      // Skills ve availabilityStatus'u parse et
      volunteer.skills = volunteer.skills ? JSON.parse(volunteer.skills) : [];
      volunteer.availabilityStatus = volunteer.availabilityStatus || 'offline';
      // isAdmin ve isApproved bilgilerini ekle
      volunteer.isAdmin = row.isAdmin || 0;
      volunteer.isApproved = row.isApproved || 0;

      // JWT Token oluştur (güvenli, imzalı token)
      const tokenPayload = {
        id: volunteer.id,
        email: volunteer.email,
        name: volunteer.name
      };

      const token = jwt.sign(tokenPayload, JWT_SECRET, {
        expiresIn: JWT_EXPIRES_IN
      });

      // Cookie ayarları
      // Not: Cookie'ler domain bazlı çalışır. Frontend IP adresinden çalışıyorsa,
      // backend de aynı IP'den çalışmalı veya frontend localhost'tan çalışmalı
      const cookieOptions = {
        httpOnly: true, // XSS saldırılarına karşı koruma
        secure: process.env.NODE_ENV === 'production', // HTTPS'de çalışır
        sameSite: 'lax', // CSRF koruması ama cross-site navigation'a izin ver
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 gün
        path: '/' // Tüm path'lerde geçerli
      };

      // Development modunda domain belirtmiyoruz (localhost ve IP adresi için)
      // Production'da domain belirtilebilir
      if (process.env.NODE_ENV === 'production' && process.env.COOKIE_DOMAIN) {
        cookieOptions.domain = process.env.COOKIE_DOMAIN;
      }

      // JWT token'ı cookie'ye kaydet (artık açık metin değil, imzalı token)
      res.cookie('volunteer_auth', token, cookieOptions);

      res.json(volunteer);
    } else {
      res.status(401).json({ error: 'E-posta veya şifre hatalı' });
    }
  });
});

// Gönüllü çıkışı
app.post('/api/volunteers/logout', (req, res) => {
  res.clearCookie('volunteer_auth', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/'
  });
  res.json({ message: 'Çıkış yapıldı' });
});

// Mevcut kullanıcı bilgisini getir (cookie'den JWT token)
app.get('/api/volunteers/me', (req, res) => {
  const token = req.cookies.volunteer_auth;

  if (!token) {
    // 401 yerine 200 ile null döndür
    res.status(200).json(null);
    return;
  }

  try {
    // JWT token'ı doğrula ve decode et
    const decoded = jwt.verify(token, JWT_SECRET);

    // Token'dan alınan ID ile veritabanından volunteer bilgisini getir
    db.get("SELECT id, name, email, phone, isActive, lastActive, skills, availabilityStatus, isApproved, isAdmin, preferredLanguage FROM volunteers WHERE id = ?", [decoded.id], (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (!row) {
        res.clearCookie('volunteer_auth', {
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax',
          path: '/'
        });
        // 401 yerine 200 ile null döndür
        res.status(200).json(null);
        return;
      }

      const volunteer = {
        ...row,
        skills: row.skills ? JSON.parse(row.skills) : [],
        availabilityStatus: row.availabilityStatus || 'offline',
        preferredLanguage: row.preferredLanguage || 'tr'
      };

      res.json(volunteer);
    });
  } catch (error) {
    // JWT verification hatası (expired, invalid signature, etc.)
    // Token geçersizse cookie'yi temizle
    res.clearCookie('volunteer_auth', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/'
    });

    // 401 yerine 200 ile null döndür
    res.status(200).json(null);
  }
});

// Dil tercihini güncelle (giriş yapmış kullanıcı)
app.patch('/api/volunteers/me', (req, res) => {
  const token = req.cookies.volunteer_auth;
  if (!token) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const { preferredLanguage } = req.body;
    if (!preferredLanguage || !['tr', 'en'].includes(preferredLanguage)) {
      res.status(400).json({ error: 'preferredLanguage must be "tr" or "en"' });
      return;
    }
    db.run('UPDATE volunteers SET preferredLanguage = ? WHERE id = ?', [preferredLanguage, decoded.id], function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Volunteer not found' });
        return;
      }
      res.json({ preferredLanguage });
    });
  } catch (error) {
    res.status(401).json({ error: 'Unauthorized' });
  }
});

// ========== REQUESTS API ==========

const REQUEST_STATUSES = ['pending', 'accepted', 'in_progress', 'completed'];

// SQLite tarihleri UTC tutar, sonuna Z eklenmezse yerel saat sanılır.
const timeAgo = (createdAt) => {
  const minutes = Math.floor((Date.now() - new Date(`${createdAt.replace(' ', 'T')}Z`)) / 60000);
  if (!(minutes >= 1)) return 'Az önce';
  if (minutes < 60) return `${minutes} dakika önce`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)} saat önce`;
  return `${Math.floor(minutes / 1440)} gün önce`;
};

// Tüm talepleri getir
app.get('/api/requests', requireVolunteer, (req, res) => {
  db.all(`
    SELECT
      id, name, type, priority, time, status, phone, age, gender, notes,
      city, district, neighborhood, street, apartmentNo, address, lat, lng, assignedTo, createdAt
    FROM requests
    ORDER BY createdAt DESC
  `, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    const requests = rows.map(({ createdAt, ...row }) => ({
      ...row,
      time: timeAgo(createdAt),
      location: row.lat && row.lng ? {
        lat: row.lat,
        lng: row.lng,
        address: row.address,
        city: row.city,
        district: row.district,
        neighborhood: row.neighborhood,
        street: row.street,
        apartmentNo: row.apartmentNo
      } : undefined
    }));
    res.json(requests);
  });
});

// Talep oluştur
app.post('/api/requests', rateLimit(20, 60 * 60 * 1000), (req, res) => {
  const { name, type, priority, phone, age, gender, notes, location } = req.body;
  if (!text(name) || !text(type) || !['Yüksek', 'Orta', 'Düşük'].includes(priority)) {
    return res.status(400).json({ error: 'Ad, talep türü ve öncelik gerekli' });
  }
  const time = 'Az önce';
  const status = 'pending';

  db.run(
    `INSERT INTO requests
      (name, type, priority, time, status, phone, age, gender, notes,
       city, district, neighborhood, street, apartmentNo, address, lat, lng)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      name, type, priority, time, status, phone, age, gender, notes,
      location?.city, location?.district, location?.neighborhood,
      location?.street, location?.apartmentNo, location?.address,
      location?.lat, location?.lng
    ],
    function(err) {
      if (err) {
        res.status(400).json({ error: err.message });
        return;
      }
      res.json({ id: this.lastID, ...req.body, time, status });
    }
  );
});

// Talep güncelle
app.put('/api/requests/:id', requireVolunteer, (req, res) => {
  const { id } = req.params;
  const { status, assignedTo } = req.body;

  if (status !== undefined && !REQUEST_STATUSES.includes(status)) {
    return res.status(400).json({ error: 'Geçersiz durum' });
  }

  const updates = [];
  const values = [];

  if (status !== undefined) {
    updates.push('status = ?');
    values.push(status);
  }
  // Talebi kabul eden gönüllü otomatik atanır; başkasına atamayı yalnızca yönetici yapar.
  const assignee = req.user.isAdmin === 1 && assignedTo !== undefined
    ? assignedTo
    : status === 'accepted' ? req.user.id : undefined;
  if (assignee !== undefined) {
    updates.push('assignedTo = ?');
    values.push(assignee);
  }

  if (updates.length === 0) {
    res.status(400).json({ error: 'Güncellenecek alan bulunamadı' });
    return;
  }

  values.push(id);

  db.run(
    `UPDATE requests SET ${updates.join(', ')} WHERE id = ?`,
    values,
    function(err) {
      if (err) {
        res.status(400).json({ error: err.message });
        return;
      }
      res.json({ message: 'Talep güncellendi', changes: this.changes });
    }
  );
});

// Talep sil
app.delete('/api/requests/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM requests WHERE id = ?", [id], function(err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.json({ message: 'Talep silindi', changes: this.changes });
  });
});

// Gönüllü profil güncelle
app.put('/api/volunteers/:id', requireVolunteer, (req, res) => {
  const id = Number(req.params.id);
  if (id !== req.user.id && req.user.isAdmin !== 1) {
    return res.status(403).json({ error: 'Yalnızca kendi profilinizi değiştirebilirsiniz' });
  }
  const { skills, availabilityStatus, phone } = req.body;

  const updates = [];
  const values = [];

  if (skills !== undefined) {
    updates.push('skills = ?');
    values.push(JSON.stringify(skills));
  }
  if (availabilityStatus !== undefined) {
    updates.push('availabilityStatus = ?');
    values.push(availabilityStatus);
  }
  if (phone !== undefined) {
    updates.push('phone = ?');
    values.push(phone);
  }

  if (updates.length === 0) {
    res.status(400).json({ error: 'Güncellenecek alan bulunamadı' });
    return;
  }

  values.push(id);

  db.run(
    `UPDATE volunteers SET ${updates.join(', ')} WHERE id = ?`,
    values,
    function(err) {
      if (err) {
        res.status(400).json({ error: err.message });
        return;
      }
      // Güncellenmiş gönüllüyü döndür
      db.get("SELECT id, name, email, phone, isActive, lastActive, skills, availabilityStatus FROM volunteers WHERE id = ?", [id], (err, row) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        const volunteer = {
          ...row,
          skills: row.skills ? JSON.parse(row.skills) : [],
          availabilityStatus: row.availabilityStatus || 'offline'
        };
        res.json(volunteer);
      });
    }
  );
});

// ========== ANNOUNCEMENTS API ==========

// Tüm duyuruları getir (?lang=tr|en ile dil seçimi)
app.get('/api/announcements', (req, res) => {
  const lang = (req.query.lang || 'tr').toString().toLowerCase() === 'en' ? 'en' : 'tr';
  db.all(`
    SELECT a.*, v.name as creatorName
    FROM announcements a
    LEFT JOIN volunteers v ON a.createdBy = v.id
    ORDER BY a.createdAt DESC
  `, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    const result = rows.map(row => ({
      ...row,
      title: lang === 'en' && row.title_en ? row.title_en : (row.title || ''),
      message: lang === 'en' && row.message_en ? row.message_en : (row.message || '')
    }));
    res.json(result);
  });
});

// Duyuru oluştur (title_en, message_en isteğe bağlı)
app.post('/api/announcements', requireVolunteer, (req, res) => {
  const { title, message, priority, title_en, message_en } = req.body;
  const createdBy = req.user.id;
  if (!text(title) || !text(message, 5000)) {
    return res.status(400).json({ error: 'Başlık ve mesaj gerekli' });
  }

  db.run(
    "INSERT INTO announcements (title, message, priority, createdBy, title_en, message_en) VALUES (?, ?, ?, ?, ?, ?)",
    [title, message, priority || 'normal', createdBy, title_en || null, message_en || null],
    function(err) {
      if (err) {
        res.status(400).json({ error: err.message });
        return;
      }
      db.get("SELECT * FROM announcements WHERE id = ?", [this.lastID], (err, row) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        res.json(row);
      });
    }
  );
});

// Duyuru güncelle (title_en, message_en isteğe bağlı)
app.put('/api/announcements/:id', requireVolunteer, (req, res) => {
  const { id } = req.params;
  const { title, message, priority, title_en, message_en } = req.body;

  db.run(
    "UPDATE announcements SET title = ?, message = ?, priority = ?, title_en = COALESCE(?, title_en), message_en = COALESCE(?, message_en) WHERE id = ?",
    [title, message, priority, title_en !== undefined ? title_en : null, message_en !== undefined ? message_en : null, id],
    function(err) {
      if (err) {
        res.status(400).json({ error: err.message });
        return;
      }
      res.json({ message: 'Duyuru güncellendi', changes: this.changes });
    }
  );
});

// Duyuru sil
app.delete('/api/announcements/:id', requireVolunteer, (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM announcements WHERE id = ?", [id], function(err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.json({ message: 'Duyuru silindi', changes: this.changes });
  });
});

// ========== FEEDBACKS API ==========

// Tüm geri bildirimleri getir
app.get('/api/feedbacks', requireVolunteer, (req, res) => {
  db.all("SELECT * FROM feedbacks ORDER BY createdAt DESC", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Yeni geri bildirim oluştur
app.post('/api/feedbacks', rateLimit(20, 60 * 60 * 1000), (req, res) => {
  const { name, phone, message, rating } = req.body;

  if (!text(message, 5000)) {
    res.status(400).json({ error: 'Mesaj gereklidir' });
    return;
  }

  db.run(
    "INSERT INTO feedbacks (name, phone, message, rating) VALUES (?, ?, ?, ?)",
    [name || null, phone || null, message.trim(), rating || null],
    function(err) {
      if (err) {
        res.status(400).json({ error: err.message });
        return;
      }
      // Yeni oluşturulan geri bildirimi getir
      db.get("SELECT * FROM feedbacks WHERE id = ?", [this.lastID], (err, row) => {
        if (err) {
          res.status(500).json({ error: err.message });
          return;
        }
        res.json(row);
      });
    }
  );
});

// Geri bildirim sil
app.delete('/api/feedbacks/:id', requireVolunteer, (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM feedbacks WHERE id = ?", [id], function(err) {
    if (err) {
      res.status(400).json({ error: err.message });
      return;
    }
    res.json({ message: 'Geri bildirim silindi', changes: this.changes });
  });
});

// Root path - Health check
app.get('/', (req, res) => {
  res.json({
    message: 'Digital Support API Server',
    status: 'running',
    version: '1.0.0'
  });
});

// ========== ADMIN API ==========

// Bekleyen başvuruları getir
app.get('/api/admin/pending-volunteers', requireAdmin, (req, res) => {
  db.all(`
    SELECT id, name, email, phone,
           COALESCE(createdAt, datetime('now')) as createdAt,
           skills
    FROM volunteers
    WHERE (isApproved = 0 OR isApproved IS NULL)
    ORDER BY COALESCE(createdAt, datetime('now')) DESC
  `, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    const volunteers = rows.map(row => ({
      ...row,
      skills: row.skills ? JSON.parse(row.skills) : [],
      createdAt: row.createdAt || new Date().toISOString()
    }));
    res.json(volunteers);
  });
});

// Gönüllüyü onayla
app.post('/api/admin/approve-volunteer/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const adminId = req.user.id;

  // Gönüllüyü getir
  db.get("SELECT * FROM volunteers WHERE id = ?", [id], async (err, volunteer) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    if (!volunteer) {
      res.status(404).json({ error: 'Gönüllü bulunamadı' });
      return;
    }

    if (volunteer.isApproved === 1) {
      res.status(400).json({ error: 'Bu gönüllü zaten onaylanmış' });
      return;
    }

    // Onayla
    db.run(
      "UPDATE volunteers SET isApproved = 1, approvedAt = datetime('now'), approvedBy = ?, isActive = 1 WHERE id = ?",
      [adminId, id],
      async function(updateErr) {
        if (updateErr) {
          res.status(500).json({ error: updateErr.message });
          return;
        }

        // Email gönder
        try {
          const { sendApprovalEmail } = await import('./utils/email.js');
          const emailResult = await sendApprovalEmail(volunteer.email, volunteer.name);

          res.json({
            success: true,
            message: 'Gönüllü onaylandı',
            emailSent: emailResult.success
          });
        } catch (emailError) {
          // Email gönderilemese bile onay işlemi başarılı
          console.error('Email gönderme hatası:', emailError);
          res.json({
            success: true,
            message: 'Gönüllü onaylandı (email gönderilemedi)',
            emailSent: false
          });
        }
      }
    );
  });
});

// Gönüllüyü reddet
app.post('/api/admin/reject-volunteer/:id', requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { reason } = req.body;

  // Gönüllüyü getir
  db.get("SELECT * FROM volunteers WHERE id = ?", [id], async (err, volunteer) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }

    if (!volunteer) {
      res.status(404).json({ error: 'Gönüllü bulunamadı' });
      return;
    }

    // Gönüllüyü sil (veya isApproved = -1 olarak işaretle)
    db.run("DELETE FROM volunteers WHERE id = ?", [id], async function(deleteErr) {
      if (deleteErr) {
        res.status(500).json({ error: deleteErr.message });
        return;
      }

      // Red emaili gönder (opsiyonel)
      try {
        const { sendRejectionEmail } = await import('./utils/email.js');
        await sendRejectionEmail(volunteer.email, volunteer.name, reason);
      } catch (emailError) {
        console.error('Email gönderme hatası:', emailError);
      }

      res.json({ success: true, message: 'Başvuru reddedildi' });
    });
  });
});

// Tüm gönüllüleri getir (admin için - onaylanmamışlar dahil)
app.get('/api/admin/all-volunteers', requireAdmin, (req, res) => {
  db.all(`
    SELECT id, name, email, phone, isActive, lastActive, skills, availabilityStatus,
           isApproved, isAdmin, createdAt, approvedAt, approvedBy
    FROM volunteers
    ORDER BY createdAt DESC
  `, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    const volunteers = rows.map(row => ({
      ...row,
      skills: row.skills ? JSON.parse(row.skills) : [],
      availabilityStatus: row.availabilityStatus || 'offline'
    }));
    res.json(volunteers);
  });
});

// Gönüllüye admin yetkisi ver/kaldır
app.post('/api/admin/toggle-admin/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { isAdmin } = req.body;

  // Kendi kendine admin yetkisini kaldırmayı engelle
  if (req.user.id === parseInt(id)) {
    res.status(400).json({ error: 'Kendi admin yetkinizi kaldıramazsınız' });
    return;
  }

  db.run(
    "UPDATE volunteers SET isAdmin = ? WHERE id = ?",
    [isAdmin ? 1 : 0, id],
    function(err) {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      if (this.changes === 0) {
        res.status(404).json({ error: 'Gönüllü bulunamadı' });
        return;
      }
      res.json({
        success: true,
        message: isAdmin
          ? 'Admin yetkisi verildi'
          : 'Admin yetkisi kaldırıldı'
      });
    }
  );
});

// Admin Dashboard İstatistikleri
app.get('/api/admin/stats', requireAdmin, (req, res) => {
  const { period = 'month' } = req.query; // day, week, month

  // Tarih aralığını hesapla
  let dateFilter = '';
  if (period === 'day') {
    dateFilter = "datetime('now', '-1 day')";
  } else if (period === 'week') {
    dateFilter = "datetime('now', '-7 days')";
  } else {
    dateFilter = "datetime('now', '-30 days')";
  }

  // SQL injection koruması için dateFilter'i doğrudan kullanacağız (güvenli çünkü kontrol edilmiş değerler)

  // Genel istatistikler
  const stats = {
    period,
    summary: {},
    requests: {
      byStatus: [],
      byType: [],
      byPriority: [],
      daily: [],
      byCity: []
    },
    volunteers: {
      total: 0,
      active: 0,
      pending: 0,
      byStatus: [],
      topPerformers: []
    }
  };

  // Tüm istatistikleri topla
  db.serialize(() => {
    // Genel özet
    db.get(`
      SELECT
        COUNT(*) as totalRequests,
        SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pendingRequests,
        SUM(CASE WHEN status IN ('accepted', 'completed') THEN 1 ELSE 0 END) as completedRequests,
        SUM(CASE WHEN status = 'in_progress' THEN 1 ELSE 0 END) as inProgressRequests,
        SUM(CASE WHEN priority = 'Yüksek' THEN 1 ELSE 0 END) as highPriorityRequests
      FROM requests
      WHERE createdAt >= ${dateFilter}
    `, (err, row) => {
      if (err) {
        res.status(500).json({ error: err.message });
        return;
      }
      stats.summary = {
        totalRequests: row.totalRequests || 0,
        pendingRequests: row.pendingRequests || 0,
        completedRequests: row.completedRequests || 0,
        inProgressRequests: row.inProgressRequests || 0,
        highPriorityRequests: row.highPriorityRequests || 0
      };

      // Talepler duruma göre
      db.all(`
        SELECT status, COUNT(*) as count
        FROM requests
        WHERE createdAt >= ${dateFilter}
        GROUP BY status
      `, (err, rows) => {
        if (!err) {
          stats.requests.byStatus = rows.map(r => ({
            name: r.status === 'pending' ? 'Bekliyor' :
                  r.status === 'in_progress' ? 'Devam Ediyor' :
                  r.status === 'accepted' ? 'Kabul Edildi' :
                  r.status === 'completed' ? 'Tamamlandı' : r.status,
            value: r.count
          }));
        }

        // Talepler tipe göre
        db.all(`
          SELECT type, COUNT(*) as count
          FROM requests
          WHERE createdAt >= ${dateFilter}
          GROUP BY type
        `, (err, rows) => {
          if (!err) {
            stats.requests.byType = rows.map(r => ({
              name: r.type,
              value: r.count
            }));
          }

          // Talepler önceliğe göre
          db.all(`
            SELECT priority, COUNT(*) as count
            FROM requests
            WHERE createdAt >= ${dateFilter}
            GROUP BY priority
          `, (err, rows) => {
            if (!err) {
              stats.requests.byPriority = rows.map(r => ({
                name: r.priority,
                value: r.count
              }));
            }

            // Günlük talep sayıları
            db.all(`
              SELECT
                DATE(createdAt) as date,
                COUNT(*) as count
              FROM requests
              WHERE createdAt >= ${dateFilter}
              GROUP BY DATE(createdAt)
              ORDER BY date ASC
            `, (err, rows) => {
              if (!err) {
                stats.requests.daily = rows.map(r => ({
                  date: r.date,
                  count: r.count
                }));
              }

              // Şehirlere göre talepler
              db.all(`
                SELECT city, COUNT(*) as count
                FROM requests
                WHERE createdAt >= ${dateFilter} AND city IS NOT NULL AND city != ''
                GROUP BY city
                ORDER BY count DESC
                LIMIT 10
              `, (err, rows) => {
                if (!err) {
                  stats.requests.byCity = rows.map(r => ({
                    name: r.city,
                    value: r.count
                  }));
                }

                // Gönüllü istatistikleri
                db.get(`
                  SELECT
                    COUNT(*) as total,
                    SUM(CASE WHEN isActive = 1 THEN 1 ELSE 0 END) as active,
                    SUM(CASE WHEN isApproved = 0 OR isApproved IS NULL THEN 1 ELSE 0 END) as pending
                  FROM volunteers
                `, (err, row) => {
                  if (!err) {
                    stats.volunteers.total = row.total || 0;
                    stats.volunteers.active = row.active || 0;
                    stats.volunteers.pending = row.pending || 0;
                  }

                  // Gönüllü durumları
                  db.all(`
                    SELECT
                      CASE
                        WHEN isApproved = 0 OR isApproved IS NULL THEN 'pending'
                        WHEN isActive = 0 THEN 'inactive'
                        WHEN availabilityStatus = 'available' THEN 'available'
                        WHEN availabilityStatus = 'busy' THEN 'busy'
                        ELSE 'offline'
                      END as status,
                      COUNT(*) as count
                    FROM volunteers
                    GROUP BY status
                  `, (err, rows) => {
                    if (!err) {
                      stats.volunteers.byStatus = rows.map(r => ({
                        name: r.status === 'pending' ? 'Bekliyor' :
                              r.status === 'available' ? 'Müsait' :
                              r.status === 'busy' ? 'Meşgul' :
                              r.status === 'inactive' ? 'Pasif' : 'Çevrimdışı',
                        value: r.count
                      }));
                    }

                    // En aktif gönüllüler
                    db.all(`
                      SELECT
                        v.id,
                        v.name,
                        v.email,
                        COUNT(r.id) as requestCount,
                        SUM(CASE WHEN r.status IN ('accepted', 'completed') THEN 1 ELSE 0 END) as completedCount
                      FROM volunteers v
                      LEFT JOIN requests r ON r.assignedTo = v.id AND r.createdAt >= ${dateFilter}
                      WHERE v.isApproved = 1
                      GROUP BY v.id, v.name, v.email
                      ORDER BY requestCount DESC, completedCount DESC
                      LIMIT 10
                    `, (err, rows) => {
                      if (!err) {
                        stats.volunteers.topPerformers = rows.map(r => ({
                          id: r.id,
                          name: r.name,
                          email: r.email,
                          totalRequests: r.requestCount || 0,
                          completedRequests: r.completedCount || 0
                        }));
                      }

                      res.json(stats);
                    });
                  });
                });
              });
            });
          });
        });
      });
    });
  });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

app.listen(PORT, HOST, () => {
  console.log(`Sunucu hazır: http://localhost:${PORT}/api`);
});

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

// JWT Secret Key - Production'da environment variable'dan alınmalı
const JWT_SECRET = process.env.JWT_SECRET || '';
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

// Password verify fonksiyonu (hem Django formatını hem de eski bcrypt formatını destekler)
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
    
    return computedHash === hash;
  }
  
  // Eski bcrypt formatı için (backward compatibility)
  // Not: bcrypt desteği kaldırıldı, ama eski hash'ler için kontrol edebiliriz
  // Şimdilik sadece PBKDF2 destekliyoruz
  return false;
};

// CORS ayarları - cookie'ler için credentials gerekli
// Development için tüm origin'lere izin ver (production'da sadece belirli origin'ler)
const allowedOrigins = process.env.FRONTEND_URL 
  ? [process.env.FRONTEND_URL]
  : [
      'http://localhost:5173',
      'http://127.0.0.1:5173',
      /^http:\/\/10\.78\.\d{1,3}\.\d{1,3}:5173$/, // Local network IP'leri için regex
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
      if (process.env.NODE_ENV !== 'production') {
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
const dbPath = join(__dirname, 'database.sqlite');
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
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`);
  
  // Mevcut tabloya kolonlar ekle (eğer yoksa)
  db.run(`ALTER TABLE volunteers ADD COLUMN skills TEXT`, (err) => {
    // Kolon zaten varsa hata alırız, bu normal
  });
  db.run(`ALTER TABLE volunteers ADD COLUMN availabilityStatus TEXT DEFAULT 'offline'`, (err) => {
    // Kolon zaten varsa hata alırız, bu normal
  });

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

  // Feedbacks tablosu (yaşlılar için geri bildirimler)
  db.run(`CREATE TABLE IF NOT EXISTS feedbacks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    phone TEXT,
    message TEXT NOT NULL,
    rating INTEGER,
    createdAt TEXT DEFAULT CURRENT_TIMESTAMP
  )`);

  // Varsayılan gönüllüleri ekle
  db.get("SELECT COUNT(*) as count FROM volunteers", (err, row) => {
    if (err) {
      return;
    }
    if (row.count === 0) {
      const defaultPassword = hashPassword('ornek-sifre');
      db.run(`INSERT INTO volunteers (name, email, password, phone, isActive) VALUES 
        ('Mehmet Demir', 'mehmet@example.com', ?, '0555 000 00 00', 1),
        ('Ayşe Kaya', 'ayse@example.com', ?, '0555 000 00 00', 1)`, 
        [defaultPassword, defaultPassword]
      );
    }
  });
});

// ========== VOLUNTEERS API ==========

// Tüm gönüllüleri getir
app.get('/api/volunteers', (req, res) => {
  db.all("SELECT id, name, email, phone, isActive, lastActive, skills, availabilityStatus FROM volunteers", (err, rows) => {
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
app.post('/api/volunteers', (req, res) => {
  const { name, email, password, phone } = req.body;
  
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
    
    // Email yoksa kayıt yap
    const hashedPassword = hashPassword(password);
    
    db.run(
      "INSERT INTO volunteers (name, email, password, phone, isActive, availabilityStatus) VALUES (?, ?, ?, ?, ?, ?)",
      [name, email, hashedPassword, phone, 1, 'offline'],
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
        // Yeni oluşturulan gönüllüyü tam bilgileriyle döndür
        db.get("SELECT id, name, email, phone, isActive, lastActive, skills, availabilityStatus FROM volunteers WHERE id = ?", [this.lastID], (err, row) => {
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
});

// Gönüllü girişi
app.post('/api/volunteers/login', (req, res) => {
  const { email, password } = req.body;
  
  db.get("SELECT * FROM volunteers WHERE email = ?", [email], (err, row) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    if (!row) {
      res.status(401).json({ error: 'E-posta veya şifre hatalı' });
      return;
    }
    
    if (verifyPassword(password, row.password)) {
      // Son aktif zamanı güncelle
      db.run("UPDATE volunteers SET lastActive = datetime('now'), isActive = 1 WHERE id = ?", [row.id]);
      
      const { password: _, ...volunteer } = row;
      // Skills ve availabilityStatus'u parse et
      volunteer.skills = volunteer.skills ? JSON.parse(volunteer.skills) : [];
      volunteer.availabilityStatus = volunteer.availabilityStatus || 'offline';
      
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
    db.get("SELECT id, name, email, phone, isActive, lastActive, skills, availabilityStatus FROM volunteers WHERE id = ?", [decoded.id], (err, row) => {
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
        availabilityStatus: row.availabilityStatus || 'offline'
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

// ========== REQUESTS API ==========

// Tüm talepleri getir
app.get('/api/requests', (req, res) => {
  db.all(`
    SELECT 
      id, name, type, priority, time, status, phone, age, gender, notes,
      city, district, neighborhood, street, apartmentNo, address, lat, lng, assignedTo
    FROM requests
    ORDER BY createdAt DESC
  `, (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    const requests = rows.map(row => ({
      ...row,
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
app.post('/api/requests', (req, res) => {
  const { name, type, priority, phone, age, gender, notes, location } = req.body;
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
app.put('/api/requests/:id', (req, res) => {
  const { id } = req.params;
  const { status, assignedTo } = req.body;
  
  const updates = [];
  const values = [];
  
  if (status !== undefined) {
    updates.push('status = ?');
    values.push(status);
  }
  if (assignedTo !== undefined) {
    updates.push('assignedTo = ?');
    values.push(assignedTo);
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
app.delete('/api/requests/:id', (req, res) => {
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
app.put('/api/volunteers/:id', (req, res) => {
  const { id } = req.params;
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

// Tüm duyuruları getir
app.get('/api/announcements', (req, res) => {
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
    res.json(rows);
  });
});

// Duyuru oluştur
app.post('/api/announcements', (req, res) => {
  const { title, message, priority, createdBy } = req.body;
  
  db.run(
    "INSERT INTO announcements (title, message, priority, createdBy) VALUES (?, ?, ?, ?)",
    [title, message, priority || 'normal', createdBy],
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

// Duyuru güncelle
app.put('/api/announcements/:id', (req, res) => {
  const { id } = req.params;
  const { title, message, priority } = req.body;
  
  db.run(
    "UPDATE announcements SET title = ?, message = ?, priority = ? WHERE id = ?",
    [title, message, priority, id],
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
app.delete('/api/announcements/:id', (req, res) => {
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
app.get('/api/feedbacks', (req, res) => {
  db.all("SELECT * FROM feedbacks ORDER BY createdAt DESC", (err, rows) => {
    if (err) {
      res.status(500).json({ error: err.message });
      return;
    }
    res.json(rows);
  });
});

// Yeni geri bildirim oluştur
app.post('/api/feedbacks', (req, res) => {
  const { name, phone, message, rating } = req.body;
  
  if (!message || message.trim() === '') {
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
app.delete('/api/feedbacks/:id', (req, res) => {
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

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok',
    timestamp: new Date().toISOString()
  });
});

// Server'ı başlat
app.listen(PORT, HOST, () => {
  console.log('═══════════════════════════════════════════════════════════');
  console.log('Digital Support API Server Başlatıldı');
  console.log('═══════════════════════════════════════════════════════════');
  console.log(`Server Adresi: http://${HOST}:${PORT}`);
  console.log(`API Endpoint: http://${HOST}:${PORT}/api`);
  console.log(`Localhost: http://localhost:${PORT}/api`);
  console.log(`Health Check: http://${HOST}:${PORT}/api/health`);
  console.log(`Ortam: ${process.env.NODE_ENV || 'development'}`);
  console.log('═══════════════════════════════════════════════════════════');
  console.log('Server hazır ve istekleri dinliyor...');
  console.log('═══════════════════════════════════════════════════════════\n');
});


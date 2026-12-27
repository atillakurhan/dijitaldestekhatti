import sqlite3 from 'sqlite3';
import crypto from 'crypto';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = process.env.DB_PATH || join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

// Tüm tabloları temizle (isteğe bağlı - yorum satırından çıkarabilirsiniz)
const CLEAR_EXISTING_DATA = process.argv.includes('--clear');

// PBKDF2-SHA256 Password Hashing (Django uyumlu)
const PBKDF2_ITERATIONS = 1000000;
const PBKDF2_KEY_LENGTH = 32;
const PBKDF2_SALT_LENGTH = 16;

const hashPassword = (password) => {
  const salt = crypto.randomBytes(PBKDF2_SALT_LENGTH).toString('base64');
  const hash = crypto.pbkdf2Sync(
    password,
    salt,
    PBKDF2_ITERATIONS,
    PBKDF2_KEY_LENGTH,
    'sha256'
  ).toString('base64');
  
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${salt}$${hash}`;
};

if (process.env.NODE_ENV === 'production') {
  console.error('Örnek kayıtlar canlı ortama eklenmez.');
  process.exit(1);
}

// Yalnızca yerelde kullanılan örnek hesapların ortak şifresi
const defaultPassword = hashPassword(process.env.SEED_PASSWORD || 'ornek-sifre');

// Örnek kayıtlar tanıtım sürümüyle ortak (src/demo)
const { volunteers, requests, announcements } = JSON.parse(readFileSync(join(__dirname, 'ornekler.json'), 'utf-8'));


// İstanbul koordinatları (örnek)
const getIstanbulCoords = () => ({ lat: 41.0082 + (Math.random() - 0.5) * 0.1, lng: 28.9784 + (Math.random() - 0.5) * 0.1 });
const getAnkaraCoords = () => ({ lat: 39.9334 + (Math.random() - 0.5) * 0.1, lng: 32.8597 + (Math.random() - 0.5) * 0.1 });
const getIzmirCoords = () => ({ lat: 38.4237 + (Math.random() - 0.5) * 0.1, lng: 27.1428 + (Math.random() - 0.5) * 0.1 });
const getBursaCoords = () => ({ lat: 40.1826 + (Math.random() - 0.5) * 0.05, lng: 29.0665 + (Math.random() - 0.5) * 0.05 });
const getAntalyaCoords = () => ({ lat: 36.8969 + (Math.random() - 0.5) * 0.05, lng: 30.7133 + (Math.random() - 0.5) * 0.05 });

const getCoordsForCity = (city) => {
  const cityMap = {
    'İstanbul': getIstanbulCoords,
    'Ankara': getAnkaraCoords,
    'İzmir': getIzmirCoords,
    'Bursa': getBursaCoords,
    'Antalya': getAntalyaCoords
  };
  const getter = cityMap[city] || getIstanbulCoords;
  return getter();
};

// Seed fonksiyonu
const seed = () => {
  return new Promise((resolve, reject) => {
    db.serialize(() => {
      if (CLEAR_EXISTING_DATA) {
        // Önce bağımlı tabloları sil (foreign key constraint'ler için)
        db.run('DELETE FROM requests', (err) => {
          if (err) {
            if (err) console.error('Örnek kayıt eklenemedi:', err.message);
          }
          // Requests silindikten sonra announcements'ı sil
          db.run('DELETE FROM announcements', (err) => {
            if (err) {
              if (err) console.error('Örnek kayıt eklenemedi:', err.message);
            }
            // Announcements silindikten sonra volunteers'ı sil
            db.run('DELETE FROM volunteers', (err) => {
              if (err) {
                if (err) console.error('Örnek kayıt eklenemedi:', err.message);
              }
              // Tüm silme işlemleri tamamlandıktan sonra seed'e başla
              startSeeding();
            });
          });
        });
      } else {
        // Clear yoksa direkt seed'e başla
        startSeeding();
      }

      function startSeeding() {
        // Gönüllüleri ekle
        let volunteerIndex = 0;
        const insertVolunteer = () => {
          if (volunteerIndex >= volunteers.length) {
            // Gönüllüler eklendikten sonra talepleri ekle
            insertRequests();
            return;
          }

          const vol = volunteers[volunteerIndex];
          const skillsJson = JSON.stringify(vol.skills);
          
          db.run(
            `INSERT INTO volunteers (name, email, password, phone, isActive, skills, availabilityStatus, isApproved, isAdmin) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [vol.name, vol.email, defaultPassword, vol.phone, 1, skillsJson, vol.status, 1, 0],
            function(err) {
              if (err) {
                // UNIQUE constraint hatası normal, diğer hatalar sessizce yok sayılıyor
              }
              volunteerIndex++;
              insertVolunteer();
            }
          );
        };

        // Talepleri ekle
        const insertRequests = () => {
          let requestIndex = 0;
          
          const insertRequest = () => {
            if (requestIndex >= requests.length) {
              // Talepler eklendikten sonra duyuruları ekle
              insertAnnouncements();
              return;
            }

            const req = requests[requestIndex];
            const coords = getCoordsForCity(req.city);
            const address = `${req.city}, ${req.district}${req.neighborhood ? `, ${req.neighborhood}` : ''}${req.street ? `, ${req.street}` : ''}${req.apartmentNo ? `, Apt: ${req.apartmentNo}` : ''}`;
            const now = new Date();
            const timeAgo = Math.floor(Math.random() * 14 * 24 * 60); // son iki hafta
            const requestTime = new Date(now.getTime() - timeAgo * 60000).toISOString().slice(0, 19).replace('T', ' ');

            db.run(
              `INSERT INTO requests (
                name, type, priority, time, status, phone, age, gender, notes,
                city, district, neighborhood, street, apartmentNo, address, lat, lng, assignedTo, createdAt
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                req.name, req.type, req.priority, requestTime, req.status,
                req.phone, req.age, req.gender, req.notes,
                req.city, req.district, req.neighborhood, req.street, req.apartmentNo, address,
                coords.lat, coords.lng, req.assignedTo || null, requestTime
              ],
              function(err) {
                if (err) console.error('Örnek kayıt eklenemedi:', err.message);
                requestIndex++;
                insertRequest();
              }
            );
          };

          insertRequest();
        };

        // Duyuruları ekle
        const insertAnnouncements = () => {
          let announcementIndex = 0;
          
          const insertAnnouncement = () => {
            if (announcementIndex >= announcements.length) {
              resolve();
              return;
            }

            const ann = announcements[announcementIndex];
            const now = new Date();
            const createdAt = new Date(now.getTime() - Math.random() * 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 19).replace('T', ' ');

            db.run(
              `INSERT INTO announcements (title, message, priority, createdBy, createdAt) 
               VALUES (?, ?, ?, ?, ?)`,
              [ann.title, ann.message, ann.priority, ann.createdBy, createdAt],
              function(err) {
                if (err) console.error('Örnek kayıt eklenemedi:', err.message);
                announcementIndex++;
                insertAnnouncement();
              }
            );
          };

          insertAnnouncement();
        };

        // İlk gönüllüyü ekle
        insertVolunteer();
      }
    });
  });
};

// Seed'i çalıştır
seed()
  .then(() => {
    console.log(`${volunteers.length} gönüllü, ${requests.length} talep ve ${announcements.length} duyuru eklendi.`);
    db.close();
    process.exit(0);
  })
  .catch((err) => {
    db.close();
    process.exit(1);
  });


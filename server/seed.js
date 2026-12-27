import sqlite3 from 'sqlite3';
import crypto from 'crypto';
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

// Gönüllüler - farklı becerilerle
const volunteers = [
  { name: 'Mehmet Demir', email: 'mehmet@example.com', phone: '0555 000 00 01', skills: ['first_aid', 'technical_repair'], status: 'offline' },
  { name: 'Ayşe Kaya', email: 'ayse@example.com', phone: '0555 000 00 02', skills: ['psychology', 'first_aid'], status: 'offline' },
  { name: 'Ali Öz', email: 'ali@example.com', phone: '0555 000 00 03', skills: ['technical_repair'], status: 'busy' },
  { name: 'Zeynep Şahin', email: 'zeynep@example.com', phone: '0555 000 00 04', skills: ['psychology', 'companionship'], status: 'offline' },
  { name: 'Can Yıldız', email: 'can@example.com', phone: '0555 000 00 05', skills: ['cooking', 'shopping'], status: 'offline' },
  { name: 'Selin Aydın', email: 'selin@example.com', phone: '0555 000 00 06', skills: ['first_aid', 'transportation'], status: 'offline' },
  { name: 'Deniz Can', email: 'deniz@example.com', phone: '0555 000 00 07', skills: ['technical_repair', 'transportation'], status: 'offline' },
  { name: 'Ebru Güneş', email: 'ebru@example.com', phone: '0555 000 00 08', skills: ['psychology', 'companionship'], status: 'offline' },
  { name: 'Fatih Aksoy', email: 'fatih@example.com', phone: '0555 000 00 09', skills: ['first_aid', 'cooking'], status: 'offline' },
  { name: 'Gizem Yücel', email: 'gizem@example.com', phone: '0555 000 00 10', skills: ['shopping', 'transportation'], status: 'busy' },
  { name: 'Hakan Aslan', email: 'hakan@example.com', phone: '0555 000 00 11', skills: ['technical_repair', 'first_aid'], status: 'offline' },
  { name: 'İpek Çakır', email: 'ipek@example.com', phone: '0555 000 00 12', skills: ['psychology', 'first_aid', 'companionship'], status: 'offline' },
  { name: 'Kemal Yılmaz', email: 'kemal@example.com', phone: '0555 000 00 13', skills: ['transportation', 'shopping'], status: 'offline' },
  { name: 'Leyla Arslan', email: 'leyla@example.com', phone: '0555 000 00 14', skills: ['cooking', 'companionship'], status: 'offline' },
  { name: 'Murat Doğan', email: 'murat@example.com', phone: '0555 000 00 15', skills: ['technical_repair'], status: 'offline' },
  { name: 'Nazlı Korkmaz', email: 'nazli@example.com', phone: '0555 000 00 16', skills: ['psychology', 'first_aid'], status: 'offline' },
  { name: 'Okan Şen', email: 'okan@example.com', phone: '0555 000 00 17', skills: ['transportation', 'first_aid'], status: 'offline' },
  { name: 'Pınar Özdemir', email: 'pinar@example.com', phone: '0555 000 00 18', skills: ['cooking', 'shopping', 'companionship'], status: 'offline' },
  { name: 'Rıza Çelik', email: 'riza@example.com', phone: '0555 000 00 19', skills: ['technical_repair', 'transportation'], status: 'busy' },
  { name: 'Seda Yavuz', email: 'seda@example.com', phone: '0555 000 00 20', skills: ['psychology'], status: 'offline' }
];

// Destek talepleri - farklı tipler, öncelikler, durumlar
const requests = [
  // Teknik Yardım
  { name: 'Ahmet Yıldız', type: 'Teknik Yardım', priority: 'Yüksek', status: 'pending', phone: '0555 000 00 21', age: 65, gender: 'Erkek', city: 'İstanbul', district: 'Kadıköy', neighborhood: 'Moda', street: 'Bağdat Caddesi', apartmentNo: '15/3', notes: 'Bilgisayar açılmıyor, acil yardım gerekiyor.' },
  { name: 'Fatma Özkan', type: 'Teknik Yardım', priority: 'Orta', status: 'accepted', phone: '0555 000 00 22', age: 72, gender: 'Kadın', city: 'Ankara', district: 'Çankaya', neighborhood: 'Kızılay', street: 'Atatürk Bulvarı', apartmentNo: '42/7', notes: 'Tablet kullanımında yardım istiyorum.', assignedTo: 1 },
  { name: 'Mehmet Çelik', type: 'Teknik Yardım', priority: 'Düşük', status: 'pending', phone: '0555 000 00 23', age: 58, gender: 'Erkek', city: 'İzmir', district: 'Konak', neighborhood: 'Alsancak', street: 'Kordon', apartmentNo: '8/2', notes: 'WiFi bağlantı sorunu var.' },
  
  // Psikososyal Destek
  { name: 'Ayşe Demir', type: 'Psikososyal Destek', priority: 'Yüksek', status: 'pending', phone: '0555 000 00 24', age: 45, gender: 'Kadın', city: 'İstanbul', district: 'Beşiktaş', neighborhood: 'Ortaköy', street: 'Çırağan Caddesi', apartmentNo: '12/5', notes: 'Deprem sonrası psikolojik destek gerekiyor.' },
  { name: 'Ali Kaya', type: 'Psikososyal Destek', priority: 'Orta', status: 'in_progress', phone: '0555 000 00 25', age: 38, gender: 'Erkek', city: 'Ankara', district: 'Yenimahalle', neighborhood: 'Batıkent', street: '100. Yıl Bulvarı', apartmentNo: '25/10', notes: 'Stres yönetimi konusunda destek istiyorum.', assignedTo: 2 },
  { name: 'Zeynep Şahin', type: 'Psikososyal Destek', priority: 'Düşük', status: 'pending', phone: '0555 000 00 26', age: 52, gender: 'Kadın', city: 'Bursa', district: 'Osmangazi', neighborhood: 'Merkez', street: 'Atatürk Caddesi', apartmentNo: '30/4', notes: 'Günlük yaşamda motivasyon desteği.' },
  
  // Acil Durum
  { name: 'Mehmet Öz - Acil Durum', type: 'Acil Durum', priority: 'Yüksek', status: 'pending', phone: '0555 000 00 27', age: 70, gender: 'Erkek', city: 'İstanbul', district: 'Şişli', neighborhood: 'Nişantaşı', street: 'Teşvikiye Caddesi', apartmentNo: '5/1', notes: 'ACİL: İlaç almak için yardım gerekiyor!' },
  { name: 'Fatma Yılmaz', type: 'Acil Durum', priority: 'Yüksek', status: 'accepted', phone: '0555 000 00 28', age: 68, gender: 'Kadın', city: 'Ankara', district: 'Keçiören', neighborhood: 'Etlik', street: 'Etlik Caddesi', apartmentNo: '18/6', notes: 'Acil tıbbi yardım gerekiyor!', assignedTo: 6 },
  
  // Sağlık Desteği
  { name: 'Can Arslan', type: 'Sağlık Desteği', priority: 'Orta', status: 'pending', phone: '0555 000 00 29', age: 55, gender: 'Erkek', city: 'İzmir', district: 'Bornova', neighborhood: 'Evka-3', street: 'Ege Üniversitesi Caddesi', apartmentNo: '22/8', notes: 'İlk yardım eğitimi almak istiyorum.' },
  { name: 'Selin Doğan', type: 'Sağlık Desteği', priority: 'Yüksek', status: 'in_progress', phone: '0555 000 00 30', age: 63, gender: 'Kadın', city: 'Antalya', district: 'Muratpaşa', neighborhood: 'Konyaaltı', street: 'Atatürk Caddesi', apartmentNo: '14/3', notes: 'Düzenli ilaç kullanımı için destek.', assignedTo: 1 },
  
  // Randevu Yardımı
  { name: 'Deniz Korkmaz', type: 'Randevu Yardımı', priority: 'Orta', status: 'pending', phone: '0555 000 00 31', age: 60, gender: 'Kadın', city: 'İstanbul', district: 'Üsküdar', neighborhood: 'Çengelköy', street: 'Çengelköy Caddesi', apartmentNo: '7/2', notes: 'Hastane randevusuna götürülmek istiyorum.' },
  { name: 'Ebru Şen', type: 'Randevu Yardımı', priority: 'Düşük', status: 'accepted', phone: '0555 000 00 32', age: 57, gender: 'Kadın', city: 'Ankara', district: 'Mamak', neighborhood: 'Demetevler', street: 'Demetevler Caddesi', apartmentNo: '11/5', notes: 'Doktor kontrolü için ulaşım desteği.', assignedTo: 13 },
  
  // Gönüllü Yardımı
  { name: 'Fatih Yavuz', type: 'Gönüllü Yardımı', priority: 'Orta', status: 'pending', phone: '0555 000 00 33', age: 75, gender: 'Erkek', city: 'İzmir', district: 'Karşıyaka', neighborhood: 'Bostanlı', street: 'Bostanlı Caddesi', apartmentNo: '20/4', notes: 'Alışveriş ve ev işlerinde yardım gerekiyor.' },
  { name: 'Gizem Özdemir', type: 'Gönüllü Yardımı', priority: 'Düşük', status: 'pending', phone: '0555 000 00 34', age: 69, gender: 'Kadın', city: 'Bursa', district: 'Nilüfer', neighborhood: 'Görükle', street: 'Uludağ Üniversitesi Caddesi', apartmentNo: '9/1', notes: 'Yemek hazırlama konusunda destek istiyorum.' },
  { name: 'Hakan Çakır', type: 'Gönüllü Yardımı', priority: 'Orta', status: 'in_progress', phone: '0555 000 00 35', age: 64, gender: 'Erkek', city: 'İstanbul', district: 'Bakırköy', neighborhood: 'Yeşilköy', street: 'Atatürk Caddesi', apartmentNo: '16/6', notes: 'Günlük alışveriş desteği gerekiyor.', assignedTo: 5 },
  
  // Daha fazla çeşitlilik için
  { name: 'İpek Yıldız', type: 'Teknik Yardım', priority: 'Yüksek', status: 'pending', phone: '0555 000 00 36', age: 71, gender: 'Kadın', city: 'Ankara', district: 'Altındağ', neighborhood: 'Ulus', street: 'Anafartalar Caddesi', apartmentNo: '3/9', notes: 'Telefon kullanımında zorlanıyorum, yardım istiyorum.' },
  { name: 'Kemal Özkan', type: 'Psikososyal Destek', priority: 'Orta', status: 'pending', phone: '0555 000 00 37', age: 48, gender: 'Erkek', city: 'İzmir', district: 'Karataş', neighborhood: 'Alsancak', street: 'Kıbrıs Şehitleri Caddesi', apartmentNo: '13/7', notes: 'Sosyal izolasyon nedeniyle destek gerekiyor.' },
  { name: 'Leyla Demir', type: 'Sağlık Desteği', priority: 'Düşük', status: 'pending', phone: '0555 000 00 38', age: 66, gender: 'Kadın', city: 'Antalya', district: 'Konyaaltı', neighborhood: 'Lara', street: 'Lara Caddesi', apartmentNo: '28/2', notes: 'Sağlık takibi için destek.' },
  { name: 'Murat Kaya', type: 'Randevu Yardımı', priority: 'Yüksek', status: 'pending', phone: '0555 000 00 39', age: 59, gender: 'Erkek', city: 'İstanbul', district: 'Kartal', neighborhood: 'Yakacık', street: 'Yakacık Caddesi', apartmentNo: '6/4', notes: 'Acil doktor randevusu için ulaşım gerekiyor.' },
  { name: 'Nazlı Arslan', type: 'Gönüllü Yardımı', priority: 'Orta', status: 'pending', phone: '0555 000 00 40', age: 73, gender: 'Kadın', city: 'Ankara', district: 'Etimesgut', neighborhood: 'Eryaman', street: 'Eryaman Caddesi', apartmentNo: '19/8', notes: 'Ev temizliği ve yemek hazırlama desteği.' },
  { name: 'Okan Doğan', type: 'Teknik Yardım', priority: 'Düşük', status: 'pending', phone: '0555 000 00 41', age: 61, gender: 'Erkek', city: 'Bursa', district: 'Osmangazi', neighborhood: 'Fomara', street: 'Fomara Caddesi', apartmentNo: '10/3', notes: 'Televizyon ayarlarında yardım gerekiyor.' },
  { name: 'Pınar Korkmaz', type: 'Psikososyal Destek', priority: 'Yüksek', status: 'pending', phone: '0555 000 00 42', age: 54, gender: 'Kadın', city: 'İzmir', district: 'Buca', neighborhood: 'Şirinyer', street: 'Şirinyer Caddesi', apartmentNo: '17/5', notes: 'Travma sonrası psikolojik destek gerekiyor.' },
  { name: 'Rıza Şen', type: 'Acil Durum', priority: 'Yüksek', status: 'pending', phone: '0555 000 00 43', age: 67, gender: 'Erkek', city: 'İstanbul', district: 'Maltepe', neighborhood: 'Bağlarbaşı', street: 'Bağlarbaşı Caddesi', apartmentNo: '4/6', notes: 'ACİL: Evde yalnız kaldım, yardım gerekiyor!' },
  { name: 'Seda Yavuz', type: 'Sağlık Desteği', priority: 'Orta', status: 'pending', phone: '0555 000 00 44', age: 56, gender: 'Kadın', city: 'Ankara', district: 'Sincan', neighborhood: 'Yenikent', street: 'Yenikent Caddesi', apartmentNo: '21/7', notes: 'İlaç kullanımı ve takibi için destek.' },
  { name: 'Tolga Özdemir', type: 'Randevu Yardımı', priority: 'Düşük', status: 'pending', phone: '0555 000 00 45', age: 62, gender: 'Erkek', city: 'Antalya', district: 'Muratpaşa', neighborhood: 'Kaleiçi', street: 'Kaleiçi Caddesi', apartmentNo: '12/1', notes: 'Düzenli kontrol için ulaşım desteği.' }
];

// Duyurular
const announcements = [
  { title: 'Hoş Geldiniz!', message: 'Dijital Destek Hattı sistemine hoş geldiniz. Size yardımcı olmak için buradayız.', priority: 'normal', createdBy: 1 },
  { title: 'Önemli Duyuru: Hafta Sonu Çalışma Saatleri', message: 'Hafta sonları 09:00-18:00 arası hizmet veriyoruz. Acil durumda 112 aranmalıdır.', priority: 'normal', createdBy: 1 },
  { title: 'Yeni Özellik: Beceri Eşleştirme', message: 'Artık sistem, taleplerinize uygun gönüllüleri otomatik olarak eşleştiriyor. Profilinizdeki yetkinlikleri güncellemeyi unutmayın!', priority: 'urgent', createdBy: 1 },
  { title: 'Gönüllü Eğitim Programı', message: 'Yeni gönüllülerimiz için eğitim programı düzenleniyor. Katılmak isteyenler lütfen iletişime geçsin.', priority: 'normal', createdBy: 2 },
  { title: 'Acil Durum Protokolü', message: 'Acil durum talepleri için özel protokolümüz bulunmaktadır. Lütfen acil durumlarınızı "Acil Durum" kategorisinde oluşturun.', priority: 'urgent', createdBy: 1 }
];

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


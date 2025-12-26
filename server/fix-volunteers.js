// Bu script mevcut gönüllüleri onaylar ve createdAt ekler
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Gönüllüleri kontrol ediliyor...');

// Önce createdAt kolonunu ekle (yoksa)
db.run(`
  ALTER TABLE volunteers 
  ADD COLUMN createdAt TEXT DEFAULT CURRENT_TIMESTAMP
`, (err) => {
  // Hata olabilir (kolon zaten varsa), önemli değil
  if (err && !err.message.includes('duplicate column')) {
    console.error('Kolon ekleme hatası:', err.message);
  }
  
  // Mevcut gönüllüleri kontrol et
  db.all("SELECT id, name, email, isApproved, createdAt FROM volunteers", (err, rows) => {
    if (err) {
      console.error('Hata:', err.message);
      db.close();
      process.exit(1);
    }
    
    console.log(`\nToplam ${rows.length} gönüllü bulundu:`);
    rows.forEach(row => {
      console.log(`  - ${row.name} (${row.email}) - Onay: ${row.isApproved || 0}, CreatedAt: ${row.createdAt || 'YOK'}`);
    });
    
    // createdAt olmayanları güncelle
    let updatedCount = 0;
    let approvedCount = 0;
    
    rows.forEach((row, index) => {
      const updates = [];
      
      // createdAt yoksa ekle
      if (!row.createdAt) {
        updates.push(`createdAt = datetime('now')`);
      }
      
      // isApproved NULL veya 0 ise ve admin değilse, onayla (seed'den gelenler için)
      if ((row.isApproved === 0 || row.isApproved === null) && row.email !== 'admin@example.com') {
        // Seed'den gelen gönüllüleri otomatik onayla
        if (row.email.includes('@example.com')) {
          updates.push(`isApproved = 1`);
          approvedCount++;
        }
      }
      
      // Eğer hiç güncelleme yoksa ama isApproved 0 ise ve example.com ise onayla
      if (updates.length === 0 && (row.isApproved === 0 || row.isApproved === null) && row.email.includes('@example.com') && row.email !== 'admin@example.com') {
        updates.push(`isApproved = 1`);
        approvedCount++;
      }
      
      if (updates.length > 0) {
        db.run(
          `UPDATE volunteers SET ${updates.join(', ')} WHERE id = ?`,
          [row.id],
          (err) => {
            if (err) {
              console.error(`Güncelleme hatası (ID: ${row.id}):`, err.message);
            } else {
              updatedCount++;
            }
            
            // Son güncelleme
            if (index === rows.length - 1) {
              console.log(`\n✅ ${updatedCount} gönüllü güncellendi`);
              console.log(`✅ ${approvedCount} gönüllü onaylandı`);
              console.log('\nTamamlandı!');
              db.close();
              process.exit(0);
            }
          }
        );
      } else {
        // Güncelleme yoksa
        if (index === rows.length - 1) {
          console.log(`\n✅ Tüm gönüllüler güncel`);
          db.close();
          process.exit(0);
        }
      }
    });
    
    // Hiç gönüllü yoksa
    if (rows.length === 0) {
      console.log('\n⚠️  Veritabanında gönüllü bulunamadı. Seed script çalıştırın: node seed.js');
      db.close();
      process.exit(0);
    }
  });
});


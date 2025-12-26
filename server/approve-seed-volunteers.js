// Seed'den gelen gönüllüleri otomatik onayla
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const dbPath = join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

console.log('Seed gönüllülerini onaylanıyor...');

// Example.com email'li ve onaylanmamış gönüllüleri onayla
db.run(`
  UPDATE volunteers 
  SET isApproved = 1, isActive = 1
  WHERE email LIKE '%@example.com' 
    AND (isApproved = 0 OR isApproved IS NULL)
    AND email != 'admin@example.com'
`, function(err) {
  if (err) {
    console.error('Hata:', err.message);
    db.close();
    process.exit(1);
  }
  
  console.log(`✅ ${this.changes} gönüllü onaylandı!`);
  
  // Sonucu göster
  db.all(`
    SELECT id, name, email, isApproved 
    FROM volunteers 
    WHERE email LIKE '%@example.com'
    ORDER BY name
  `, (err, rows) => {
    if (err) {
      console.error('Hata:', err.message);
    } else {
      console.log('\nGüncel durum:');
      rows.forEach(row => {
        console.log(`  - ${row.name} (${row.email}) - Onay: ${row.isApproved || 0}`);
      });
    }
    db.close();
    process.exit(0);
  });
});


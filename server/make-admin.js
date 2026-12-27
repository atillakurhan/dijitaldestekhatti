// Bu script'i kullanarak mevcut bir kullanıcıya admin yetkisi verebilirsiniz
// Kullanım: node make-admin.js <email>

import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const email = process.argv[2];

if (!email) {
  console.error('Kullanım: node make-admin.js <email>');
  console.error('Örnek: node make-admin.js admin@example.com');
  process.exit(1);
}

const dbPath = process.env.DB_PATH || join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.run(
  "UPDATE volunteers SET isAdmin = 1, isApproved = 1 WHERE email = ?",
  [email],
  function(err) {
    if (err) {
      console.error('Hata:', err.message);
      process.exit(1);
    }
    if (this.changes === 0) {
      console.error(`❌ Kullanıcı bulunamadı: ${email}`);
      process.exit(1);
    }
    console.log(`✅ ${email} kullanıcısına admin yetkisi verildi!`);
    console.log(`   Şimdi bu email ile giriş yapabilirsiniz.`);
    db.close();
  }
);


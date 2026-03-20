const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'astrium.db');
const db = new sqlite3.Database(dbPath);

db.all("PRAGMA table_info(invoices)", (err, rows) => {
  if (err) console.error(err);
  console.log('Columns in invoices table:');
  rows.forEach(row => console.log(`- ${row.name} (${row.type})`));
  db.close();
});

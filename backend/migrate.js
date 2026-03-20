const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'astrium.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  const columns = [
    "ALTER TABLE invoices ADD COLUMN taxRate REAL DEFAULT 15",
    "ALTER TABLE invoices ADD COLUMN notes TEXT",
    "ALTER TABLE invoices ADD COLUMN businessName TEXT DEFAULT 'Astrium Software Solutions'",
    "ALTER TABLE invoices ADD COLUMN businessAddress TEXT",
    "ALTER TABLE invoices ADD COLUMN businessEmail TEXT",
    "ALTER TABLE invoices ADD COLUMN sentAt DATE",
    "ALTER TABLE invoices ADD COLUMN paidAt DATE"
  ];

  columns.forEach(cmd => {
    db.run(cmd, (err) => {
      if (err) {
        if (err.message.includes("duplicate column name")) {
          console.log(`Column already exists: ${cmd}`);
        } else {
          console.error(`Error adding column: ${err.message}`);
        }
      } else {
        console.log(`Successfully added: ${cmd}`);
      }
    });
  });

  // Ensure items table exists
  db.run(`CREATE TABLE IF NOT EXISTS invoice_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoiceId INTEGER,
    description TEXT NOT NULL,
    quantity REAL DEFAULT 1,
    unitPrice REAL NOT NULL,
    total REAL NOT NULL,
    FOREIGN KEY (invoiceId) REFERENCES invoices (id) ON DELETE CASCADE
  )`);
});

db.close();

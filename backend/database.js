const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'astrium.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Clients Table
  db.run(`CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT,
    company TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Projects Table
  db.run(`CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    clientId INTEGER,
    name TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'active',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (clientId) REFERENCES clients (id)
  )`);

  // Invoices Table - Enhanced
  db.run(`CREATE TABLE IF NOT EXISTS invoices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    projectId INTEGER,
    amount REAL NOT NULL DEFAULT 0,
    status TEXT DEFAULT 'draft',
    dueDate DATE,
    taxRate REAL DEFAULT 15,
    notes TEXT,
    businessName TEXT DEFAULT 'Astrium Software Solutions',
    businessAddress TEXT,
    businessEmail TEXT,
    sentAt DATE,
    paidAt DATE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (projectId) REFERENCES projects (id)
  )`);

  // Invoice Items Table (Line Items)
  db.run(`CREATE TABLE IF NOT EXISTS invoice_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    invoiceId INTEGER,
    description TEXT NOT NULL,
    quantity REAL DEFAULT 1,
    unitPrice REAL NOT NULL,
    total REAL NOT NULL,
    FOREIGN KEY (invoiceId) REFERENCES invoices (id) ON DELETE CASCADE
  )`);

  // Todos Table
  db.run(`CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    projectId INTEGER,
    task TEXT NOT NULL,
    description TEXT,
    startDate DATE,
    endDate DATE,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (projectId) REFERENCES projects (id)
  )`);

  // Meetings Table
  db.run(`CREATE TABLE IF NOT EXISTS meetings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    projectId INTEGER,
    title TEXT NOT NULL,
    date DATE NOT NULL,
    duration TEXT,
    participants TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (projectId) REFERENCES projects (id)
  )`);

  // Inbox (Notepad) Table - using a single row for the 'notepad'
  db.run(`CREATE TABLE IF NOT EXISTS inbox (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Initialize Inbox if empty
  db.get("SELECT COUNT(*) as count FROM inbox", (err, row) => {
    if (row && row.count === 0) {
      db.run("INSERT INTO inbox (content) VALUES ('# Welcome to your Inbox\n\nStart writing notes here...')");
    }
  });
});

module.exports = db;

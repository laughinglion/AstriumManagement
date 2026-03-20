const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const dbPath = path.resolve(__dirname, 'astrium.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Set all existing invoices to 0% tax
  db.run("UPDATE invoices SET taxRate = 0", (err) => {
    if (err) console.error(err);
    else console.log("Successfully set all taxRates to 0.");
  });
});

db.close();

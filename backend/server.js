const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const morgan = require('morgan');
const PDFDocument = require('pdfkit');
const db = require('./database');

const app = express();
const PORT = 5000;

app.use(cors());
app.use(bodyParser.json());
app.use(morgan('dev'));

// Clients API
app.get('/api/clients', (req, res) => {
  db.all("SELECT * FROM clients", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/clients', (req, res) => {
  const { name, email, company } = req.body;
  db.run("INSERT INTO clients (name, email, company) VALUES (?, ?, ?)", [name, email, company], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, name, email, company });
  });
});

// Projects API
app.get('/api/projects', (req, res) => {
  db.all("SELECT p.*, c.name as clientName FROM projects p LEFT JOIN clients c ON p.clientId = c.id", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/projects', (req, res) => {
  const { clientId, name, description, status } = req.body;
  db.run("INSERT INTO projects (clientId, name, description, status) VALUES (?, ?, ?, ?)", [clientId, name, description, status], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, clientId, name, description, status });
  });
});

app.put('/api/projects/:id', (req, res) => {
  const { name, description, status, clientId } = req.body;
  db.run(
    "UPDATE projects SET name = ?, description = ?, status = ?, clientId = ? WHERE id = ?",
    [name, description, status, clientId, req.params.id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ success: true });
    }
  );
});

// Invoices API - Enhanced with nested items
app.get('/api/invoices', (req, res) => {
  const query = `
    SELECT i.*, p.name as projectName, c.name as clientName, c.email as clientEmail
    FROM invoices i 
    LEFT JOIN projects p ON i.projectId = p.id
    LEFT JOIN clients c ON p.clientId = c.id
    ORDER BY i.created_at DESC
  `;
  db.all(query, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    
    // Get items for each invoice (simplified for demo, in production use one join or better orchestration)
    const invoicesWithItems = rows.map(inv => {
      return new Promise((resolve) => {
        db.all("SELECT * FROM invoice_items WHERE invoiceId = ?", [inv.id], (err, items) => {
          inv.items = items || [];
          resolve(inv);
        });
      });
    });

    Promise.all(invoicesWithItems).then(results => res.json(results));
  });
});

app.post('/api/invoices', (req, res) => {
  const { projectId, amount, status, dueDate, notes, items } = req.body;
  const taxRate = 0; // Astrium not registered for VAT
  
  db.run(
    "INSERT INTO invoices (projectId, amount, status, dueDate, taxRate, notes) VALUES (?, ?, ?, ?, ?, ?)",
    [projectId, amount, status, dueDate, taxRate, notes],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      const invoiceId = this.lastID;

      // Insert line items
      if (items && items.length > 0) {
        const stmt = db.prepare("INSERT INTO invoice_items (invoiceId, description, quantity, unitPrice, total) VALUES (?, ?, ?, ?, ?)");
        items.forEach(item => {
          stmt.run(invoiceId, item.description, item.quantity, item.unitPrice, item.total);
        });
        stmt.finalize();
      }
      res.json({ id: invoiceId, success: true });
    }
  );
});

app.put('/api/invoices/:id', (req, res) => {
  const { projectId, dueDate, notes, items, amount, status, sentAt, paidAt } = req.body;
  const taxRate = 0;
  const invId = req.params.id;

  db.serialize(() => {
    // Update main invoice data
    db.run(
      "UPDATE invoices SET projectId = ?, dueDate = ?, taxRate = ?, notes = ?, amount = ?, status = ?, sentAt = ?, paidAt = ? WHERE id = ?",
      [projectId, dueDate, taxRate, notes, amount, status, sentAt, paidAt, invId],
      function(err) {
        if (err) return res.status(500).json({ error: err.message });

        // If items are provided, replace them
        if (items) {
          db.run("DELETE FROM invoice_items WHERE invoiceId = ?", [invId], (err) => {
            if (err) return res.status(500).json({ error: err.message });

            const stmt = db.prepare("INSERT INTO invoice_items (invoiceId, description, quantity, unitPrice, total) VALUES (?, ?, ?, ?, ?)");
            items.forEach(item => {
              stmt.run(invId, item.description, item.quantity, item.unitPrice, item.total);
            });
            stmt.finalize();
            res.json({ success: true });
          });
        } else {
          res.json({ success: true });
        }
      }
    );
  });
});

// PDF Generation Route
app.get('/api/invoices/:id/pdf', (req, res) => {
  const invId = req.params.id;
  
  const query = `
    SELECT i.*, p.name as projectName, c.name as clientName, c.email as clientEmail, c.company as clientCompany
    FROM invoices i 
    LEFT JOIN projects p ON i.projectId = p.id
    LEFT JOIN clients c ON p.clientId = c.id
    WHERE i.id = ?
  `;

  db.get(query, [invId], (err, inv) => {
    if (err || !inv) return res.status(404).send('Invoice not found');

    db.all("SELECT * FROM invoice_items WHERE invoiceId = ?", [invId], (err, items) => {
      const doc = new PDFDocument({ margin: 50 });
      let filename = `Invoice_${invId}.pdf`;
      
      res.setHeader('Content-disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-type', 'application/pdf');
      
      doc.pipe(res);

      // Header
      doc.fillColor('#2563eb').fontSize(24).text('ASTRIUM', { align: 'right' });
      doc.fillColor('#64748b').fontSize(10).text('Software Solutions', { align: 'right' });
      doc.moveDown();

      // Info
      doc.fillColor('#1e293b').fontSize(18).text('INVOICE', 50, 100);
      doc.fontSize(10).text(`Invoice #: ${invId}`, 50, 130);
      doc.text(`Date: ${new Date(inv.created_at).toLocaleDateString()}`, 50, 145);
      doc.text(`Due Date: ${inv.dueDate || 'N/A'}`, 50, 160);

      // Client Info
      doc.fontSize(12).text('BILL TO:', 350, 100);
      doc.fontSize(10).text(inv.clientName, 350, 120);
      if (inv.clientCompany) doc.text(inv.clientCompany, 350, 135);
      doc.text(inv.clientEmail, 350, 150);

      // Table Header
      const tableTop = 230;
      doc.fontSize(10).font('Helvetica-Bold');
      doc.text('Description', 50, tableTop);
      doc.text('Qty', 300, tableTop);
      doc.text('Unit Price', 380, tableTop);
      doc.text('Total', 480, tableTop);
      doc.moveTo(50, tableTop + 15).lineTo(550, tableTop + 15).stroke();

      // Table Items
      let position = tableTop + 30;
      doc.font('Helvetica');
      items.forEach(item => {
        doc.text(item.description, 50, position);
        doc.text(item.quantity.toString(), 300, position);
        doc.text(`R ${item.unitPrice.toLocaleString()}`, 380, position);
        doc.text(`R ${item.total.toLocaleString()}`, 480, position);
        position += 20;
      });

      // Totals
      const totalPos = position + 30;
      doc.moveTo(350, totalPos).lineTo(550, totalPos).stroke();
      
      doc.fontSize(12).font('Helvetica-Bold');
      doc.text('TOTAL DUE:', 380, totalPos + 15);
      doc.text(`R ${inv.amount.toLocaleString()}`, 480, totalPos + 15);

      // VAT Note
      doc.fontSize(8).font('Helvetica-Oblique').fillColor('#64748b');
      doc.text('* Astrium Software Solutions is not registered for VAT.', 50, totalPos + 50);

      // Footer
      doc.fontSize(10).font('Helvetica').fillColor('#1e293b').text('Thank you for your business!', 50, 700, { align: 'center', width: 500 });

      doc.end();
    });
  });
});

// Todos API
app.get('/api/todos', (req, res) => {
  db.all("SELECT t.*, p.name as projectName FROM todos t LEFT JOIN projects p ON t.projectId = p.id ORDER BY t.created_at DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/todos', (req, res) => {
  const { projectId, task, description, startDate, endDate } = req.body;
  db.run("INSERT INTO todos (projectId, task, description, startDate, endDate) VALUES (?, ?, ?, ?, ?)", [projectId, task, description, startDate, endDate], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: this.lastID, projectId, task, description, startDate, endDate, status: 'pending' });
  });
});

app.patch('/api/todos/:id', (req, res) => {
  const { status } = req.body;
  db.run("UPDATE todos SET status = ? WHERE id = ?", [status, req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

// Meetings API
app.get('/api/meetings', (req, res) => {
  db.all("SELECT m.*, p.name as projectName FROM meetings m LEFT JOIN projects p ON m.projectId = p.id ORDER BY m.date DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

app.post('/api/meetings', (req, res) => {
  const { projectId, title, date, duration, participants, notes } = req.body;
  db.run(
    "INSERT INTO meetings (projectId, title, date, duration, participants, notes) VALUES (?, ?, ?, ?, ?, ?)",
    [projectId, title, date, duration, participants, notes],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: this.lastID, success: true });
    }
  );
});

// Inbox API (single document)
app.get('/api/inbox', (req, res) => {
  db.get("SELECT content FROM inbox ORDER BY id DESC LIMIT 1", [], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(row || { content: '' });
  });
});

app.post('/api/inbox', (req, res) => {
  const { content } = req.body;
  db.run("UPDATE inbox SET content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = (SELECT id FROM inbox ORDER BY id LIMIT 1)", [content], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ success: true });
  });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});

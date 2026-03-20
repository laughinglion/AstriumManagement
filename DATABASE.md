# Database Schema

SQLite database stored at `backend/astrium.db`. Tables are auto-created on startup via `backend/database.js`.

## Tables

### clients
| Column       | Type     | Constraints                  |
|--------------|----------|------------------------------|
| `id`         | INTEGER  | PRIMARY KEY AUTOINCREMENT    |
| `name`       | TEXT     | NOT NULL                     |
| `email`      | TEXT     |                              |
| `company`    | TEXT     |                              |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP    |

### projects
| Column       | Type     | Constraints                  |
|--------------|----------|------------------------------|
| `id`         | INTEGER  | PRIMARY KEY AUTOINCREMENT    |
| `clientId`   | INTEGER  | FK → clients(id)             |
| `name`       | TEXT     | NOT NULL                     |
| `description`| TEXT     |                              |
| `status`     | TEXT     | DEFAULT 'active'             |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP    |

### invoices
| Column           | Type     | Constraints                               |
|------------------|----------|-------------------------------------------|
| `id`             | INTEGER  | PRIMARY KEY AUTOINCREMENT                 |
| `projectId`      | INTEGER  | FK → projects(id)                         |
| `amount`         | REAL     | NOT NULL, DEFAULT 0                       |
| `status`         | TEXT     | DEFAULT 'draft'                           |
| `dueDate`        | DATE     |                                           |
| `taxRate`        | REAL     | DEFAULT 15 (overridden to 0 in app logic) |
| `notes`          | TEXT     |                                           |
| `businessName`   | TEXT     | DEFAULT 'Astrium Software Solutions'      |
| `businessAddress`| TEXT     |                                           |
| `businessEmail`  | TEXT     |                                           |
| `sentAt`         | DATE     |                                           |
| `paidAt`         | DATE     |                                           |
| `created_at`     | DATETIME | DEFAULT CURRENT_TIMESTAMP                 |

### invoice_items
| Column        | Type    | Constraints                            |
|---------------|---------|----------------------------------------|
| `id`          | INTEGER | PRIMARY KEY AUTOINCREMENT              |
| `invoiceId`   | INTEGER | FK → invoices(id) ON DELETE CASCADE    |
| `description` | TEXT    | NOT NULL                               |
| `quantity`    | REAL    | DEFAULT 1                              |
| `unitPrice`   | REAL    | NOT NULL                               |
| `total`       | REAL    | NOT NULL                               |

### todos
| Column       | Type     | Constraints                  |
|--------------|----------|------------------------------|
| `id`         | INTEGER  | PRIMARY KEY AUTOINCREMENT    |
| `projectId`  | INTEGER  | FK → projects(id)            |
| `task`       | TEXT     | NOT NULL                     |
| `description`| TEXT     |                              |
| `startDate`  | DATE     |                              |
| `endDate`    | DATE     |                              |
| `status`     | TEXT     | DEFAULT 'pending'            |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP    |

### meetings
| Column        | Type     | Constraints                  |
|---------------|----------|------------------------------|
| `id`          | INTEGER  | PRIMARY KEY AUTOINCREMENT    |
| `projectId`   | INTEGER  | FK → projects(id)            |
| `title`       | TEXT     | NOT NULL                     |
| `date`        | DATE     | NOT NULL                     |
| `duration`    | TEXT     |                              |
| `participants`| TEXT     |                              |
| `notes`       | TEXT     |                              |
| `created_at`  | DATETIME | DEFAULT CURRENT_TIMESTAMP    |

### inbox
| Column       | Type     | Constraints                  |
|--------------|----------|------------------------------|
| `id`         | INTEGER  | PRIMARY KEY AUTOINCREMENT    |
| `content`    | TEXT     |                              |
| `updated_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP    |

Single-row table, auto-seeded with a welcome message on first run.

## Relationships

```
clients 1──* projects 1──* invoices 1──* invoice_items
                      1──* todos
                      1──* meetings
```

## Utility Scripts

| Script             | Purpose                                  |
|--------------------|------------------------------------------|
| `migrate.js`       | Add columns to invoices table (safe to re-run) |
| `check_schema.js`  | Print current invoices table columns     |
| `set_vat_zero.js`  | Set all existing invoice tax rates to 0  |

Run with: `node backend/<script>`

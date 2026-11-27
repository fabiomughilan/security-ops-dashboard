const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '..', 'data', 'soc.db');
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA journal_mode = WAL');
db.exec('PRAGMA foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS incidents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_id TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    priority TEXT DEFAULT 'Medium' CHECK(priority IN ('Critical','High','Medium','Low')),
    status TEXT DEFAULT 'New' CHECK(status IN ('New','In Progress','Pending','Resolved','Closed')),
    category TEXT DEFAULT 'General',
    assigned_to TEXT DEFAULT 'Unassigned',
    created_by TEXT NOT NULL,
    created_at DATETIME DEFAULT (datetime('now')),
    updated_at DATETIME DEFAULT (datetime('now')),
    resolved_at DATETIME,
    sla_due DATETIME,
    sla_breached INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS changes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    change_id TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    type TEXT DEFAULT 'Standard' CHECK(type IN ('Standard','Normal','Emergency')),
    status TEXT DEFAULT 'Draft' CHECK(status IN ('Draft','Submitted','Approved','Implementing','Completed','Rejected')),
    risk_level TEXT DEFAULT 'Low' CHECK(risk_level IN ('Low','Medium','High')),
    device TEXT,
    created_by TEXT NOT NULL,
    created_at DATETIME DEFAULT (datetime('now')),
    scheduled_at DATETIME,
    completed_at DATETIME,
    rollback_plan TEXT
  );

  CREATE TABLE IF NOT EXISTS knowledge_articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT DEFAULT 'General',
    tags TEXT DEFAULT '',
    author TEXT NOT NULL,
    views INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT (datetime('now')),
    updated_at DATETIME DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS handovers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    shift TEXT NOT NULL CHECK(shift IN ('Morning','Afternoon','Night')),
    shift_date TEXT NOT NULL,
    engineer TEXT NOT NULL,
    summary TEXT,
    open_incidents TEXT DEFAULT '[]',
    pending_actions TEXT,
    notes TEXT,
    created_at DATETIME DEFAULT (datetime('now'))
  );
`);

// Auto-generate ticket IDs
function nextTicketId(prefix, table, field) {
  const row = db.prepare(`SELECT ${field} FROM ${table} ORDER BY id DESC LIMIT 1`).get();
  if (!row) return `${prefix}-0001`;
  const last = parseInt(row[field].split('-')[1] || '0', 10);
  return `${prefix}-${String(last + 1).padStart(4, '0')}`;
}

module.exports = { db, nextTicketId };

const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

let dbInstance;

const createMockResult = (result) => {
  return [{ insertId: result.lastID, affectedRows: result.changes }, null];
};

const pool = {
  execute: async (sql, params = []) => {
    try {
      if (sql.trim().toUpperCase().startsWith('SELECT')) {
        const rows = await dbInstance.all(sql, params);
        return [rows, null];
      } else {
        const result = await dbInstance.run(sql, params);
        return createMockResult(result);
      }
    } catch (e) {
      console.error('SQL Error:', e);
      throw e;
    }
  },
  getConnection: async () => ({
    beginTransaction: async () => await dbInstance.run('BEGIN TRANSACTION'),
    commit: async () => await dbInstance.run('COMMIT'),
    rollback: async () => await dbInstance.run('ROLLBACK'),
    execute: async (sql, params = []) => {
      try {
        if (sql.trim().toUpperCase().startsWith('SELECT')) {
          const rows = await dbInstance.all(sql, params);
          return [rows, null];
        } else {
          const result = await dbInstance.run(sql, params);
          return createMockResult(result);
        }
      } catch (e) {
        throw e;
      }
    },
    release: () => {}
  })
};

const connectDB = async () => {
  try {
    const dbPath = path.join(__dirname, '..', 'demo_v2.sqlite');
    dbInstance = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });

    // Make sure foreign keys are enabled in SQLite
    await dbInstance.run('PRAGMA foreign_keys = ON');

    try {
      const notifTableInfo = await dbInstance.all("PRAGMA table_info(Notifications)");
      const shopOwnerIdCol = notifTableInfo.find(c => c.name === 'shop_owner_id');
      if (shopOwnerIdCol && shopOwnerIdCol.notnull === 1) {
        await dbInstance.run("PRAGMA foreign_keys = OFF");
        await dbInstance.run(`
          CREATE TABLE IF NOT EXISTS Notifications_temp (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            shop_owner_id INTEGER NULL,
            type TEXT DEFAULT 'shop',
            message TEXT NOT NULL,
            is_read INTEGER DEFAULT 0,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (shop_owner_id) REFERENCES ShopOwners(id) ON DELETE CASCADE
          )
        `);
        await dbInstance.run(`INSERT INTO Notifications_temp (id, shop_owner_id, message, is_read, created_at) SELECT id, shop_owner_id, message, is_read, created_at FROM Notifications`);
        await dbInstance.run(`DROP TABLE Notifications`);
        await dbInstance.run(`ALTER TABLE Notifications_temp RENAME TO Notifications`);
        await dbInstance.run("PRAGMA foreign_keys = ON");
        console.log('✅ Migrated Notifications table schema to support Admin notifications');
      } else {
        try {
          await dbInstance.run("ALTER TABLE Notifications ADD COLUMN type TEXT DEFAULT 'shop'");
        } catch (e) {}
      }
      try {
        await dbInstance.run("ALTER TABLE ShopOwners ADD COLUMN password TEXT");
      } catch (e) {}
      try {
        await dbInstance.run("CREATE UNIQUE INDEX IF NOT EXISTS idx_owner_name_unique ON ShopOwners(owner_name)");
      } catch (e) {}
      try {
        await dbInstance.run(`
          CREATE TABLE IF NOT EXISTS Catalogues (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            brand_name TEXT NOT NULL,
            file_url TEXT NOT NULL,
            file_name TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `);
      } catch (e) {}
    } catch (e) {
      console.error('Migration notice:', e.message);
    }

    console.log('✅ Demo SQLite Database connected successfully');
    
    // Check if tables exist
    const tableExists = await dbInstance.get("SELECT name FROM sqlite_master WHERE type='table' AND name='Admin'");
    if (!tableExists) {
      console.log('⏳ Initializing demo database schema...');
      const schema = fs.readFileSync(path.join(__dirname, 'sqlite_schema.sql'), 'utf-8');
      
      const statements = schema.split(';');
      for (const stmt of statements) {
        if (stmt.trim()) {
          await dbInstance.run(stmt);
        }
      }
      console.log('✅ Demo Database Schema Initialized');
    }
  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  }
};

module.exports = { pool, connectDB };

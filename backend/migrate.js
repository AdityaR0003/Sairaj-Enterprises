const { open } = require('sqlite');
const sqlite3 = require('sqlite3');
const path = require('path');

async function migrate() {
  const dbPath = path.join(__dirname, '..', 'demo_v2.sqlite');
  console.log('Connecting to', dbPath);
  const db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  await db.run(`
    CREATE TABLE IF NOT EXISTS Notifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      shop_owner_id INTEGER NOT NULL,
      message TEXT NOT NULL,
      is_read INTEGER DEFAULT 0,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (shop_owner_id) REFERENCES ShopOwners(id) ON DELETE CASCADE
    )
  `);

  console.log('Table Notifications created or already exists.');
}

migrate().catch(console.error);

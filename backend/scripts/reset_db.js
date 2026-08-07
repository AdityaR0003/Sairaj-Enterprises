const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const bcrypt = require('bcryptjs');
const path = require('path');

async function resetDatabase() {
  try {
    const dbPath = path.join(__dirname, '..', 'demo_v2.sqlite');
    const db = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });

    console.log('⏳ Clearing all user and sample data...');

    await db.run('PRAGMA foreign_keys = OFF');
    await db.run('DELETE FROM OrderItems');
    await db.run('DELETE FROM Orders');
    await db.run('DELETE FROM Notifications');
    await db.run('DELETE FROM Catalogues');
    await db.run('DELETE FROM Stock');
    await db.run('DELETE FROM Brands');
    await db.run('DELETE FROM ShopOwners');
    await db.run('DELETE FROM Admin');

    // Reset auto-increment counters
    try {
      await db.run("DELETE FROM sqlite_sequence WHERE name IN ('OrderItems', 'Orders', 'Notifications', 'Catalogues', 'Stock', 'Brands', 'ShopOwners', 'Admin')");
    } catch (e) {}

    // Ensure default admin account exists (username: sairaj, password: sage@1105)
    const hashedPassword = bcrypt.hashSync('sage@1105', 10);
    await db.run(
      'INSERT INTO Admin (username, password, email) VALUES (?, ?, ?)',
      ['sairaj', hashedPassword, 'sairaj@sairajenterprises.com']
    );

    await db.run('PRAGMA foreign_keys = ON');
    console.log('✨ All data successfully removed! Admin user updated to (sairaj / sage@1105).');
    await db.close();
  } catch (err) {
    console.error('❌ Error resetting database:', err);
  }
}

resetDatabase();

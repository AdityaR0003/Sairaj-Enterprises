const sqlite3 = require('sqlite3').verbose();
const { open } = require('sqlite');
const bcrypt = require('bcryptjs');
const path = require('path');

async function updateAdminCredentials() {
  try {
    const dbPath = path.join(__dirname, '..', 'demo_v2.sqlite');
    const db = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });

    const username = 'sairaj';
    const plainPassword = 'sage@1105';
    const hashedPassword = bcrypt.hashSync(plainPassword, 10);
    const email = 'sairaj@sairajenterprises.com';

    // Clear existing admin entries and insert new admin credentials
    await db.run('DELETE FROM Admin');
    await db.run(
      'INSERT INTO Admin (username, password, email) VALUES (?, ?, ?)',
      [username, hashedPassword, email]
    );

    console.log(`✅ Admin credentials updated successfully!`);
    console.log(`Username: ${username}`);
    console.log(`Password: ${plainPassword}`);

    await db.close();
  } catch (err) {
    console.error('❌ Error updating admin credentials:', err);
  }
}

updateAdminCredentials();

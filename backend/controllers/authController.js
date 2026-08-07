const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

// Admin Login
const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password required' });
    }
    const [rows] = await pool.execute('SELECT * FROM Admin WHERE username = ?', [username]);
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const admin = rows[0];
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { id: admin.id, username: admin.username, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    res.json({ success: true, token, user: { id: admin.id, username: admin.username, role: 'admin' } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Shop Owner Login
const shopOwnerLogin = async (req, res) => {
  try {
    const { shop_name, owner_name, password } = req.body;
    const identifier = (owner_name || shop_name || '').trim();
    if (!identifier || !password) {
      return res.status(400).json({ success: false, message: 'Shop/Owner name and password required' });
    }
    const [rows] = await pool.execute(
      'SELECT * FROM ShopOwners WHERE (LOWER(owner_name) = LOWER(?) OR LOWER(shop_name) = LOWER(?)) AND is_active = TRUE',
      [identifier, identifier]
    );
    if (rows.length === 0) {
      return res.status(401).json({ success: false, message: 'Shop owner account not found. Please register first.' });
    }

    let shop = null;
    for (const r of rows) {
      if (r.password) {
        const isMatch = await bcrypt.compare(password, r.password);
        if (isMatch) {
          shop = r;
          break;
        }
      } else {
        shop = r;
        const hashedPassword = await bcrypt.hash(password, 10);
        await pool.execute('UPDATE ShopOwners SET password = ? WHERE id = ?', [hashedPassword, shop.id]);
        break;
      }
    }

    if (!shop) {
      return res.status(401).json({ success: false, message: 'Invalid password' });
    }

    const token = jwt.sign(
      { id: shop.id, shop_name: shop.shop_name, owner_name: shop.owner_name || '', shop_location: shop.shop_location || '', role: 'shop_owner' },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    );
    res.json({
      success: true,
      token,
      user: {
        id: shop.id,
        shop_name: shop.shop_name,
        owner_name: shop.owner_name || '',
        shop_location: shop.shop_location || '',
        role: 'shop_owner'
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Register Shop Owner
const registerShopOwner = async (req, res) => {
  try {
    const { shop_name, owner_name, password, shop_location, phone, email } = req.body;
    if (!owner_name || !owner_name.trim()) {
      return res.status(400).json({ success: false, message: 'Owner name is required and must be unique' });
    }
    if (!shop_name || !shop_name.trim() || !password) {
      return res.status(400).json({ success: false, message: 'Shop name and password are required' });
    }

    // Check unique owner_name
    const [existingOwner] = await pool.execute(
      'SELECT id FROM ShopOwners WHERE LOWER(owner_name) = LOWER(?)',
      [owner_name.trim()]
    );
    if (existingOwner.length > 0) {
      return res.status(409).json({ success: false, message: 'A shop owner with this name already exists. Owner name must be unique.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    await pool.execute(
      'INSERT INTO ShopOwners (shop_name, owner_name, password, shop_location, phone, email) VALUES (?, ?, ?, ?, ?, ?)',
      [shop_name.trim(), owner_name.trim(), hashedPassword, shop_location?.trim() || 'Local Store', phone || '', email || '']
    );
    res.status(201).json({ success: true, message: 'Shop registered successfully. You can now login.' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Delete Shop Owner (Admin only)
const deleteShopOwner = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await pool.execute('SELECT id, shop_name FROM ShopOwners WHERE id = ? AND is_active = TRUE', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Shop not found or already deleted' });
    }

    // Soft delete to maintain relational integrity for existing orders
    await pool.execute('UPDATE ShopOwners SET is_active = FALSE WHERE id = ?', [id]);
    res.json({ success: true, message: `Shop "${rows[0].shop_name}" deleted successfully` });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

module.exports = { adminLogin, shopOwnerLogin, registerShopOwner, deleteShopOwner };

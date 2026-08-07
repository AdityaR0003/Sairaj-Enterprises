const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const ShopOwner = require('../models/ShopOwner');

// Admin Login
const adminLogin = async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: 'Username and password required' });
    }
    const cleanUser = username.trim().toLowerCase();
    const admin = await Admin.findOne({ username: new RegExp(`^${cleanUser}$`, 'i') });
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { id: admin._id.toString(), username: admin.username, role: 'admin' },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '24h' }
    );
    res.json({ success: true, token, user: { id: admin._id.toString(), username: admin.username, role: 'admin' } });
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

    const cleanId = identifier.toLowerCase();
    const shops = await ShopOwner.find({ is_active: true });

    const matchedCandidates = shops.filter(s =>
      (s.owner_name && s.owner_name.trim().toLowerCase() === cleanId) ||
      (s.shop_name && s.shop_name.trim().toLowerCase() === cleanId) ||
      (s.owner_name && s.owner_name.trim().toLowerCase().includes(cleanId)) ||
      (s.shop_name && s.shop_name.trim().toLowerCase().includes(cleanId))
    );

    if (matchedCandidates.length === 0) {
      return res.status(401).json({ success: false, message: 'Shop owner account not found. Please register first.' });
    }

    let matchedShop = null;
    for (const shop of matchedCandidates) {
      if (shop.password) {
        const isMatch = await bcrypt.compare(password, shop.password);
        if (isMatch) { matchedShop = shop; break; }
      }
    }

    if (!matchedShop) {
      return res.status(401).json({ success: false, message: 'Invalid password' });
    }

    const token = jwt.sign(
      { id: matchedShop._id.toString(), shop_name: matchedShop.shop_name, owner_name: matchedShop.owner_name, role: 'shop' },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      token,
      user: {
        id: matchedShop._id.toString(),
        shop_name: matchedShop.shop_name,
        owner_name: matchedShop.owner_name,
        shop_location: matchedShop.shop_location,
        role: 'shop'
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Register Shop Owner
const registerShopOwner = async (req, res) => {
  try {
    const { shop_name, owner_name, shop_location, phone, email, password } = req.body;
    if (!shop_name || !owner_name || !password) {
      return res.status(400).json({ success: false, message: 'Shop Name, Owner Name, and Password required' });
    }

    const cleanOwner = owner_name.trim();
    const cleanShop = shop_name.trim();

    const existing = await ShopOwner.findOne({
      $or: [
        { owner_name: new RegExp(`^${cleanOwner.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}$`, 'i') },
        { shop_name: new RegExp(`^${cleanShop.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')}$`, 'i') }
      ],
      is_active: true
    });

    if (existing) {
      return res.status(400).json({ success: false, message: 'A shop or owner with this name is already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const shop = await ShopOwner.create({
      shop_name: cleanShop,
      owner_name: cleanOwner,
      shop_location: (shop_location || 'Not Specified').trim(),
      phone: (phone || '').trim(),
      email: (email || '').trim(),
      password: hashedPassword,
      is_active: true
    });

    const token = jwt.sign(
      { id: shop._id.toString(), shop_name: shop.shop_name, owner_name: shop.owner_name, role: 'shop' },
      process.env.JWT_SECRET || 'secret_key',
      { expiresIn: '24h' }
    );

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: shop._id.toString(),
        shop_name: shop.shop_name,
        owner_name: shop.owner_name,
        shop_location: shop.shop_location,
        role: 'shop'
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Get All Registered Shop Owners (Admin)
const getShopOwners = async (req, res) => {
  try {
    const shops = await ShopOwner.find({ is_active: true }).sort({ createdAt: -1 });
    res.json({
      success: true,
      data: shops.map(s => ({
        id: s._id.toString(),
        shop_name: s.shop_name,
        owner_name: s.owner_name,
        shop_location: s.shop_location,
        phone: s.phone,
        email: s.email,
        created_at: s.createdAt
      }))
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Soft Delete Registered Shop Owner (Admin)
const deleteShopOwner = async (req, res) => {
  try {
    const { id } = req.params;
    const shop = await ShopOwner.findByIdAndUpdate(id, { is_active: false }, { new: true });
    if (!shop) {
      return res.status(404).json({ success: false, message: 'Shop owner not found' });
    }
    res.json({ success: true, message: 'Shop owner deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

module.exports = { adminLogin, shopOwnerLogin, registerShopOwner, getShopOwners, deleteShopOwner };

const { pool } = require('../config/db');

// Get all stock with brand info
const getAllStock = async (req, res) => {
  try {
    const { brand_id, search, low_stock } = req.query;
    let query = `
      SELECT s.*, b.name as brand_name, b.image_url as brand_image
      FROM Stock s
      JOIN Brands b ON s.brand_id = b.id
      WHERE s.is_active = TRUE
    `;
    const params = [];
    if (brand_id) { query += ' AND s.brand_id = ?'; params.push(brand_id); }
    if (search) { query += ' AND (s.model_name LIKE ? OR b.name LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    if (low_stock === 'true') { query += ' AND s.quantity <= s.low_stock_threshold'; }
    query += ' ORDER BY b.name, s.model_name';
    const [rows] = await pool.execute(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Add stock item
const addStock = async (req, res) => {
  try {
    const { brand_id, model_name, mrp, distributor_price, quantity, low_stock_threshold, image_url, description, colours } = req.body;
    if (!brand_id || !model_name || !mrp) {
      return res.status(400).json({ success: false, message: 'Brand, model name and MRP are required' });
    }
    const [result] = await pool.execute(
      'INSERT INTO Stock (brand_id, model_name, mrp, distributor_price, quantity, low_stock_threshold, image_url, description, colours) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [brand_id, model_name, mrp, distributor_price || mrp * 0.75, quantity || 0, low_stock_threshold || 10, image_url || '', description || '', colours || '']
    );
    res.status(201).json({ success: true, message: 'Stock item added', id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Update stock
const updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { model_name, mrp, distributor_price, quantity, low_stock_threshold, image_url, description, colours } = req.body;
    await pool.execute(
      'UPDATE Stock SET model_name=?, mrp=?, distributor_price=?, quantity=?, low_stock_threshold=?, image_url=?, description=?, colours=? WHERE id=?',
      [model_name, mrp, distributor_price, quantity, low_stock_threshold, image_url || '', description || '', colours || '', id]
    );
    res.json({ success: true, message: 'Stock updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Delete stock
const deleteStock = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.execute('UPDATE Stock SET is_active = FALSE WHERE id = ?', [id]);
    res.json({ success: true, message: 'Stock item removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Get all brands
const getBrands = async (req, res) => {
  try {
    const [rows] = await pool.execute('SELECT * FROM Brands WHERE is_active = TRUE ORDER BY name');
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

module.exports = { getAllStock, addStock, updateStock, deleteStock, getBrands };

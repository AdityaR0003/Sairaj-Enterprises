const { pool } = require('../config/db');

// Get all catalogues
const getCatalogues = async (req, res) => {
  try {
    const { search, brand } = req.query;
    let query = 'SELECT * FROM Catalogues WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (title LIKE ? OR brand_name LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (brand) {
      query += ' AND brand_name = ?';
      params.push(brand);
    }

    query += ' ORDER BY created_at DESC';
    const [catalogues] = await pool.execute(query, params);
    res.json({ success: true, data: catalogues });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Add new catalogue (Admin only)
const addCatalogue = async (req, res) => {
  try {
    const { title, brand_name, file_url, file_name } = req.body;
    if (!title || !brand_name || !file_url) {
      return res.status(400).json({ success: false, message: 'Title, brand name, and PDF file are required' });
    }

    const [result] = await pool.execute(
      'INSERT INTO Catalogues (title, brand_name, file_url, file_name) VALUES (?, ?, ?, ?)',
      [title.trim(), brand_name.trim(), file_url, file_name || 'catalogue.pdf']
    );

    res.status(201).json({
      success: true,
      message: 'Catalogue uploaded successfully',
      id: result[0]?.insertId || result.insertId
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Update catalogue (Admin only)
const updateCatalogue = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, brand_name, file_url, file_name } = req.body;

    const [existing] = await pool.execute('SELECT * FROM Catalogues WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Catalogue not found' });
    }

    const updatedTitle = title ? title.trim() : existing[0].title;
    const updatedBrand = brand_name ? brand_name.trim() : existing[0].brand_name;
    const updatedFileUrl = file_url || existing[0].file_url;
    const updatedFileName = file_name || existing[0].file_name;

    await pool.execute(
      'UPDATE Catalogues SET title = ?, brand_name = ?, file_url = ?, file_name = ? WHERE id = ?',
      [updatedTitle, updatedBrand, updatedFileUrl, updatedFileName, id]
    );

    res.json({ success: true, message: 'Catalogue updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Delete catalogue (Admin only)
const deleteCatalogue = async (req, res) => {
  try {
    const { id } = req.params;
    const [existing] = await pool.execute('SELECT id FROM Catalogues WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Catalogue not found' });
    }

    await pool.execute('DELETE FROM Catalogues WHERE id = ?', [id]);
    res.json({ success: true, message: 'Catalogue deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

module.exports = { getCatalogues, addCatalogue, updateCatalogue, deleteCatalogue };

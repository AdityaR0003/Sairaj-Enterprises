const Catalogue = require('../models/Catalogue');

// Get Catalogues
const getCatalogues = async (req, res) => {
  try {
    const { search, brand } = req.query;
    const filter = {};

    if (brand) filter.brand_name = new RegExp(brand, 'i');
    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { brand_name: new RegExp(search, 'i') }
      ];
    }

    const catalogues = await Catalogue.find(filter).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: catalogues.map(c => ({
        id: c._id,
        title: c.title,
        brand_name: c.brand_name,
        file_url: c.file_url,
        file_name: c.file_name,
        created_at: c.createdAt
      }))
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Add Catalogue
const addCatalogue = async (req, res) => {
  try {
    const { title, brand_name, file_url, file_name } = req.body;
    if (!title || !brand_name || !file_url) {
      return res.status(400).json({ success: false, message: 'Title, Brand Name, and File URL required' });
    }

    const newCatalogue = await Catalogue.create({
      title: title.trim(),
      brand_name: brand_name.trim(),
      file_url: file_url.trim(),
      file_name: file_name ? file_name.trim() : `${brand_name.trim()}_Catalogue.pdf`
    });

    res.status(201).json({ success: true, message: 'Catalogue added successfully', data: { id: newCatalogue._id } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Update Catalogue
const updateCatalogue = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, brand_name, file_url, file_name } = req.body;

    const updateData = {};
    if (title) updateData.title = title.trim();
    if (brand_name) updateData.brand_name = brand_name.trim();
    if (file_url) updateData.file_url = file_url.trim();
    if (file_name) updateData.file_name = file_name.trim();

    const updated = await Catalogue.findByIdAndUpdate(id, updateData, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Catalogue not found' });

    res.json({ success: true, message: 'Catalogue updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Delete Catalogue
const deleteCatalogue = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Catalogue.findByIdAndDelete(id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Catalogue not found' });

    res.json({ success: true, message: 'Catalogue deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

module.exports = { getCatalogues, addCatalogue, updateCatalogue, deleteCatalogue };

const Stock = require('../models/Stock');
const Brand = require('../models/Brand');

// Get all stock items
const getAllStock = async (req, res) => {
  try {
    const { search, brand_id, low_stock } = req.query;
    const filter = { is_active: true };

    if (brand_id) filter.brand_id = brand_id;
    if (low_stock === 'true') {
      filter.$expr = { $lte: ['$quantity', '$low_stock_threshold'] };
    }
    if (search) {
      filter.$or = [
        { model_name: new RegExp(search, 'i') },
        { brand_name: new RegExp(search, 'i') }
      ];
    }

    const items = await Stock.find(filter).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: items.map(i => ({
        id: i._id,
        brand_id: i.brand_id,
        brand_name: i.brand_name,
        model_name: i.model_name,
        mrp: i.mrp,
        distributor_price: i.distributor_price,
        quantity: i.quantity,
        low_stock_threshold: i.low_stock_threshold,
        image_url: i.image_url,
        description: i.description,
        colours: i.colours,
        created_at: i.createdAt
      }))
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Get brands
const getBrands = async (req, res) => {
  try {
    let brands = await Brand.find({ is_active: true }).sort({ name: 1 });
    if (brands.length === 0) {
      // Seed default brands if none exist
      const defaultBrands = ['Solar', 'Solace', 'Sage', 'Sage Plastic', 'Jupiter', 'Wellgain'];
      for (const name of defaultBrands) {
        await Brand.create({ name });
      }
      brands = await Brand.find({ is_active: true }).sort({ name: 1 });
    }
    res.json({
      success: true,
      data: brands.map(b => ({ id: b._id, name: b.name, description: b.description, image_url: b.image_url }))
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Add stock item
const addStock = async (req, res) => {
  try {
    const { brand_id, model_name, mrp, distributor_price, quantity, low_stock_threshold, image_url, description, colours } = req.body;
    if (!model_name || mrp === undefined) {
      return res.status(400).json({ success: false, message: 'Model name and MRP required' });
    }

    let brand = null;
    if (brand_id) {
      brand = await Brand.findById(brand_id);
    }
    const brandName = brand ? brand.name : 'General';
    const finalBrandId = brand ? brand._id : (await Brand.findOne({ name: 'General' }))?._id || (await Brand.create({ name: 'General' }))._id;

    const newItem = await Stock.create({
      brand_id: finalBrandId,
      brand_name: brandName,
      model_name,
      mrp: parseFloat(mrp),
      distributor_price: distributor_price !== undefined ? parseFloat(distributor_price) : parseFloat(mrp),
      quantity: parseInt(quantity) || 0,
      low_stock_threshold: parseInt(low_stock_threshold) || 10,
      image_url: image_url || '',
      description: description || '',
      colours: colours || ''
    });

    res.status(201).json({ success: true, message: 'Stock item added successfully', data: { id: newItem._id } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Update stock item
const updateStock = async (req, res) => {
  try {
    const { id } = req.params;
    const { brand_id, model_name, mrp, distributor_price, quantity, low_stock_threshold, image_url, description, colours } = req.body;

    const updateData = {};
    if (model_name !== undefined) updateData.model_name = model_name;
    if (mrp !== undefined) updateData.mrp = parseFloat(mrp);
    if (distributor_price !== undefined) updateData.distributor_price = parseFloat(distributor_price);
    if (quantity !== undefined) updateData.quantity = parseInt(quantity);
    if (low_stock_threshold !== undefined) updateData.low_stock_threshold = parseInt(low_stock_threshold);
    if (image_url !== undefined) updateData.image_url = image_url;
    if (description !== undefined) updateData.description = description;
    if (colours !== undefined) updateData.colours = colours;

    if (brand_id) {
      const brand = await Brand.findById(brand_id);
      if (brand) {
        updateData.brand_id = brand._id;
        updateData.brand_name = brand.name;
      }
    }

    const updated = await Stock.findByIdAndUpdate(id, updateData, { new: true });
    if (!updated) return res.status(404).json({ success: false, message: 'Stock item not found' });

    res.json({ success: true, message: 'Stock item updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Soft Delete stock item
const deleteStock = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Stock.findByIdAndUpdate(id, { is_active: false }, { new: true });
    if (!deleted) return res.status(404).json({ success: false, message: 'Stock item not found' });
    res.json({ success: true, message: 'Stock item removed' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

module.exports = { getAllStock, getBrands, addStock, updateStock, deleteStock };

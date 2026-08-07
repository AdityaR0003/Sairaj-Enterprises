const mongoose = require('mongoose');

const StockSchema = new mongoose.Schema({
  brand_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', required: true },
  brand_name: { type: String, required: true },
  model_name: { type: String, required: true },
  mrp: { type: Number, required: true },
  distributor_price: { type: Number, required: true },
  quantity: { type: Number, default: 0 },
  low_stock_threshold: { type: Number, default: 10 },
  image_url: { type: String, default: '' },
  description: { type: String, default: '' },
  colours: { type: String, default: '' },
  is_active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Stock', StockSchema);

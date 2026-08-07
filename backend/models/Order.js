const mongoose = require('mongoose');

const OrderItemSchema = new mongoose.Schema({
  stock_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Stock', required: true },
  model_name: { type: String, required: true },
  brand_name: { type: String, default: '' },
  image_url: { type: String, default: '' },
  quantity: { type: Number, required: true },
  price_per_unit: { type: Number, required: true },
  total_price: { type: Number, required: true }
});

const OrderSchema = new mongoose.Schema({
  order_number: { type: Number, required: true, default: 1 },
  shop_owner_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopOwner', required: true },
  shop_name: { type: String, required: true },
  shop_location: { type: String, default: '' },
  total_amount: { type: Number, default: 0 },
  status: { type: String, enum: ['pending', 'approved', 'rejected'], default: 'pending' },
  notes: { type: String, default: '' },
  items: [OrderItemSchema]
}, { timestamps: true });

module.exports = mongoose.model('Order', OrderSchema);

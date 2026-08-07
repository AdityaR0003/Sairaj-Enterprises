const mongoose = require('mongoose');

const ShopOwnerSchema = new mongoose.Schema({
  shop_name: { type: String, required: true },
  owner_name: { type: String, required: true },
  shop_location: { type: String, required: true },
  phone: { type: String, default: '' },
  email: { type: String, default: '' },
  password: { type: String, required: true },
  is_active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('ShopOwner', ShopOwnerSchema);

const mongoose = require('mongoose');

const NotificationSchema = new mongoose.Schema({
  shop_owner_id: { type: mongoose.Schema.Types.ObjectId, ref: 'ShopOwner', default: null },
  type: { type: String, enum: ['admin', 'shop'], default: 'shop' },
  message: { type: String, required: true },
  is_read: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Notification', NotificationSchema);

const Notification = require('../models/Notification');

// Get Notifications (Shop Owner or Admin)
const getNotifications = async (req, res) => {
  try {
    const isShop = req.user.role === 'shop' || req.user.role === 'shop_owner';
    const filter = isShop ? { shop_owner_id: req.user.id } : { type: 'admin' };

    const notifications = await Notification.find(filter).sort({ createdAt: -1 }).limit(30);

    res.json({
      success: true,
      data: notifications.map(n => ({
        id: n._id.toString(),
        shop_owner_id: n.shop_owner_id,
        type: n.type,
        message: n.message,
        is_read: n.is_read ? 1 : 0,
        created_at: n.createdAt
      }))
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Mark All Notifications Read
const markNotificationsRead = async (req, res) => {
  try {
    const isShop = req.user.role === 'shop' || req.user.role === 'shop_owner';
    const filter = isShop ? { shop_owner_id: req.user.id } : { type: 'admin' };

    await Notification.updateMany(filter, { is_read: true });
    res.json({ success: true, message: 'Notifications marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Mark Single Notification Read
const markSingleNotificationRead = async (req, res) => {
  try {
    const { id } = req.params;
    await Notification.findByIdAndUpdate(id, { is_read: true });
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

module.exports = { getNotifications, markNotificationsRead, markSingleNotificationRead };

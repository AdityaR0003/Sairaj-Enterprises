const { pool } = require('../config/db');

// Get all notifications for admin or shop owner
const getNotifications = async (req, res) => {
  try {
    let query = '';
    let params = [];
    if (req.user && req.user.role === 'admin') {
      query = "SELECT * FROM Notifications WHERE type = 'admin' OR shop_owner_id IS NULL ORDER BY created_at DESC LIMIT 50";
    } else {
      query = "SELECT * FROM Notifications WHERE shop_owner_id = ? AND (type = 'shop' OR type IS NULL) ORDER BY created_at DESC LIMIT 50";
      params.push(req.user.id);
    }
    const [notifications] = await pool.execute(query, params);
    res.json({ success: true, data: notifications });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Mark notifications as read for admin or shop owner
const markAsRead = async (req, res) => {
  try {
    if (req.user && req.user.role === 'admin') {
      await pool.execute("UPDATE Notifications SET is_read = 1 WHERE type = 'admin' OR shop_owner_id IS NULL");
    } else {
      await pool.execute("UPDATE Notifications SET is_read = 1 WHERE shop_owner_id = ? AND (type = 'shop' OR type IS NULL)", [req.user.id]);
    }
    res.json({ success: true, message: 'Notifications marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Mark single notification as read
const markSingleAsRead = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.execute("UPDATE Notifications SET is_read = 1 WHERE id = ?", [id]);
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

module.exports = { getNotifications, markAsRead, markSingleAsRead };

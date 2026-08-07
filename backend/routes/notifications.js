const router = require('express').Router();
const { getNotifications, markNotificationsRead, markSingleNotificationRead } = require('../controllers/notificationController');
const { authMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, getNotifications);
router.put('/read', authMiddleware, markNotificationsRead);
router.put('/:id/read', authMiddleware, markSingleNotificationRead);

module.exports = router;

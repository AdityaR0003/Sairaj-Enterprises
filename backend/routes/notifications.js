const router = require('express').Router();
const { getNotifications, markAsRead, markSingleAsRead } = require('../controllers/notificationController');
const { authMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, getNotifications);
router.put('/read', authMiddleware, markAsRead);
router.put('/:id/read', authMiddleware, markSingleAsRead);

module.exports = router;

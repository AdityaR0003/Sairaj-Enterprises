const router = require('express').Router();
const { placeOrder, getMyOrders, getAllOrders, updateOrderStatus, updateOrderItems, cancelOrder, getDashboardStats } = require('../controllers/orderController');
const { adminMiddleware, shopOwnerMiddleware } = require('../middleware/auth');

router.post('/', shopOwnerMiddleware, placeOrder);
router.get('/my', shopOwnerMiddleware, getMyOrders);
router.get('/dashboard', adminMiddleware, getDashboardStats);
router.get('/', adminMiddleware, getAllOrders);
router.put('/:id/status', adminMiddleware, updateOrderStatus);
router.put('/:id/items', adminMiddleware, updateOrderItems);
router.put('/:id/cancel', shopOwnerMiddleware, cancelOrder);

module.exports = router;

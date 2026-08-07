const router = require('express').Router();
const { adminLogin, shopOwnerLogin, registerShopOwner, deleteShopOwner } = require('../controllers/authController');
const { adminMiddleware } = require('../middleware/auth');

router.post('/admin/login', adminLogin);
router.post('/shop/login', shopOwnerLogin);
router.post('/shop/register', registerShopOwner);
router.delete('/shop/:id', adminMiddleware, deleteShopOwner);

module.exports = router;

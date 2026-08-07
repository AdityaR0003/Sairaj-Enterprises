const router = require('express').Router();
const { getAllStock, addStock, updateStock, deleteStock, getBrands } = require('../controllers/stockController');
const { adminMiddleware, shopOwnerMiddleware } = require('../middleware/auth');

router.get('/brands', getBrands);
router.get('/', shopOwnerMiddleware, getAllStock);
router.post('/', adminMiddleware, addStock);
router.put('/:id', adminMiddleware, updateStock);
router.delete('/:id', adminMiddleware, deleteStock);

module.exports = router;

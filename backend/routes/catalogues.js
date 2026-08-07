const router = require('express').Router();
const { getCatalogues, addCatalogue, updateCatalogue, deleteCatalogue } = require('../controllers/catalogueController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.get('/', authMiddleware, getCatalogues);
router.post('/', adminMiddleware, addCatalogue);
router.put('/:id', adminMiddleware, updateCatalogue);
router.delete('/:id', adminMiddleware, deleteCatalogue);

module.exports = router;

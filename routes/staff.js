const express = require('express');
const router = express.Router();
const { requireStaff } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');
const adminCtrl = require('../controllers/adminController');
const staffCtrl = require('../controllers/staffController');

router.use(requireStaff);

router.get('/dashboard', staffCtrl.getDashboard);
router.get('/products', adminCtrl.getProducts);
router.get('/products/new', adminCtrl.getNewProduct);
router.post('/products', upload.array('images', 6), adminCtrl.createProduct);
router.get('/products/:id/edit', adminCtrl.getEditProduct);
router.put('/products/:id', upload.array('images', 6), adminCtrl.updateProduct);
router.get('/ledger', adminCtrl.getLedger);
router.get('/ledger/:dealerId', adminCtrl.getDealerLedger);
router.post('/ledger/:dealerId', adminCtrl.addLedgerEntry);

module.exports = router;

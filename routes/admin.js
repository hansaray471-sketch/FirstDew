const express = require('express');
const router = express.Router();
const { requireOwner } = require('../middleware/auth');
const adminCtrl = require('../controllers/adminController');
const { upload } = require('../config/cloudinary');

router.use(requireOwner);

// Dashboard
router.get('/dashboard', adminCtrl.getDashboard);

// Categories
router.get('/categories', adminCtrl.getCategories);
router.post('/categories', upload.single('image'), adminCtrl.createCategory);
router.delete('/categories/:id', adminCtrl.deleteCategory);

// Collections
router.get('/collections', adminCtrl.getCollections);
router.post('/collections', upload.single('coverImage'), adminCtrl.createCollection);
router.delete('/collections/:id', adminCtrl.deleteCollection);

// Products
router.get('/products', adminCtrl.getProducts);
router.get('/products/new', adminCtrl.getNewProduct);
router.post('/products', upload.array('images', 6), adminCtrl.createProduct);
router.get('/products/:id/edit', adminCtrl.getEditProduct);
router.put('/products/:id', upload.array('images', 6), adminCtrl.updateProduct);
router.delete('/products/:id', adminCtrl.deleteProduct);

// Dealers
router.get('/dealers', adminCtrl.getDealers);
router.post('/dealers', adminCtrl.createDealer);
router.put('/dealers/:id/toggle', adminCtrl.toggleDealer);

// Staff
router.get('/staff', adminCtrl.getStaff);
router.post('/staff', adminCtrl.createStaff);
router.put('/staff/:id/toggle', adminCtrl.toggleStaff);
router.delete('/staff/:id', adminCtrl.deleteStaff);

// Ledger
router.get('/ledger', adminCtrl.getLedger);
router.get('/ledger/:dealerId', adminCtrl.getDealerLedger);
router.post('/ledger/:dealerId', adminCtrl.addLedgerEntry);

// Catalog PDF
router.get('/catalog/:collectionId/pdf', adminCtrl.generateCatalog);

module.exports = router;

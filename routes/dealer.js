const express = require('express');
const router = express.Router();
const { requireDealer } = require('../middleware/auth');
const dealerCtrl = require('../controllers/dealerController');

router.use(requireDealer);

router.get('/dashboard', dealerCtrl.getDashboard);
router.get('/browse', dealerCtrl.getBrowse);
router.get('/browse/:categorySlug', dealerCtrl.getBrowseCategory);
router.get('/product/:id', dealerCtrl.getProduct);
router.get('/ledger', dealerCtrl.getLedger);
router.get('/catalog/:collectionId/pdf', dealerCtrl.downloadCatalog);

module.exports = router;

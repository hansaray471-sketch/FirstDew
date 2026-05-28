const Product = require('../models/Product');
const Category = require('../models/Category');
const Collection = require('../models/Collection');
const LedgerEntry = require('../models/LedgerEntry');
const { generateCatalogPDF } = require('../utils/pdfGenerator');

exports.getDashboard = async (req, res) => {
  const [newArrivals, collections, entries] = await Promise.all([
    Product.find({ isNewArrival: true, isActive: true }).populate('category').sort({ createdAt: -1 }).limit(8),
    Collection.find({ isActive: true }).sort({ createdAt: -1 }),
    LedgerEntry.find({ dealer: req.session.user._id }).sort({ date: -1 }).limit(5),
  ]);
  const balance = (await LedgerEntry.find({ dealer: req.session.user._id }))
    .reduce((sum, e) => e.type === 'debit' ? sum + e.amount : sum - e.amount, 0);
  res.render('dealer/dashboard', { title: 'Dashboard', newArrivals, collections, entries, balance });
};

exports.getBrowse = async (req, res) => {
  const { collection, search } = req.query;
  const filter = { isActive: true };
  if (collection) filter.collection = collection;
  if (search) filter.title = { $regex: search, $options: 'i' };
  const [products, categories, collections] = await Promise.all([
    Product.find(filter).populate('category collection').sort({ createdAt: -1 }),
    Category.find({ isActive: true }),
    Collection.find({ isActive: true }),
  ]);
  res.render('dealer/browse', { title: 'Browse Designs', products, categories, collections, query: req.query });
};

exports.getBrowseCategory = async (req, res) => {
  const category = await Category.findOne({ slug: req.params.categorySlug });
  if (!category) return res.redirect('/dealer/browse');
  const products = await Product.find({ category: category._id, isActive: true }).populate('collection').sort({ createdAt: -1 });
  res.render('dealer/browse', { title: category.name, products, categories: await Category.find({ isActive: true }), collections: await Collection.find({ isActive: true }), query: { category: category._id } });
};

exports.getProduct = async (req, res) => {
  const product = await Product.findById(req.params.id).populate('category collection');
  if (!product) return res.redirect('/dealer/browse');
  res.render('dealer/product', { title: product.title, product });
};

exports.getLedger = async (req, res) => {
  const entries = await LedgerEntry.find({ dealer: req.session.user._id }).sort({ date: -1 });
  const balance = entries.reduce((sum, e) => e.type === 'debit' ? sum + e.amount : sum - e.amount, 0);
  res.render('dealer/ledger', { title: 'My Ledger', entries, balance });
};

exports.downloadCatalog = async (req, res) => {
  const collection = await Collection.findById(req.params.collectionId);
  const products = await Product.find({ collection: req.params.collectionId, isActive: true }).populate('category');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${collection.name}-catalog.pdf"`);
  generateCatalogPDF(collection, products, res);
};

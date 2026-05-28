const User = require('../models/User');
const Category = require('../models/Category');
const Collection = require('../models/Collection');
const Product = require('../models/Product');
const LedgerEntry = require('../models/LedgerEntry');
const { generateCatalogPDF } = require('../utils/pdfGenerator');
const { uploadToCloudinary } = require('../config/cloudinary');

exports.getDashboard = async (req, res) => {
  const [dealers, products, categories, collections] = await Promise.all([
    User.countDocuments({ role: 'dealer' }),
    Product.countDocuments(),
    Category.countDocuments(),
    Collection.countDocuments(),
  ]);
  res.render('admin/dashboard', { title: 'Admin Dashboard', dealers, products, categories, collections });
};

// --- Categories ---
exports.getCategories = async (req, res) => {
  const categories = await Category.find().sort({ createdAt: -1 });
  res.render('admin/categories', { title: 'Categories', categories });
};

exports.createCategory = async (req, res) => {
  const { name } = req.body;
  const slug = name.toLowerCase().replace(/\s+/g, '-');
  let image = '';
  if (req.file) image = await uploadToCloudinary(req.file.buffer);
  await Category.create({ name, slug, image });
  req.flash('success', 'Category added.');
  res.redirect('/admin/categories');
};

exports.deleteCategory = async (req, res) => {
  await Category.findByIdAndDelete(req.params.id);
  req.flash('success', 'Category deleted.');
  res.redirect('/admin/categories');
};

// --- Collections ---
exports.getCollections = async (req, res) => {
  const collections = await Collection.find().sort({ createdAt: -1 });
  res.render('admin/collections', { title: 'Collections', collections });
};

exports.createCollection = async (req, res) => {
  const { name, season, year } = req.body;
  let coverImage = '';
  if (req.file) coverImage = await uploadToCloudinary(req.file.buffer);
  await Collection.create({ name, season, year: parseInt(year), coverImage });
  req.flash('success', 'Collection added.');
  res.redirect('/admin/collections');
};

exports.deleteCollection = async (req, res) => {
  await Collection.findByIdAndDelete(req.params.id);
  req.flash('success', 'Collection deleted.');
  res.redirect('/admin/collections');
};

// --- Products ---
exports.getProducts = async (req, res) => {
  const { category, collection } = req.query;
  const filter = {};
  if (category) filter.category = category;
  if (collection) filter.collection = collection;
  const [products, categories, collections] = await Promise.all([
    Product.find(filter).populate('category collection').sort({ createdAt: -1 }),
    Category.find(),
    Collection.find(),
  ]);
  res.render('admin/products', { title: 'Products', products, categories, collections, query: req.query });
};

exports.getNewProduct = async (req, res) => {
  const [categories, collections] = await Promise.all([Category.find(), Collection.find()]);
  res.render('admin/product-form', { title: 'Add Product', product: null, categories, collections });
};

exports.createProduct = async (req, res) => {
  const images = req.files?.length
    ? await Promise.all(req.files.map(f => uploadToCloudinary(f.buffer)))
    : [];
  const sizes = parseSizes(req.body);
  await Product.create({ ...req.body, images, sizes, mrp: +req.body.mrp, dealerPrice: +req.body.dealerPrice });
  req.flash('success', 'Product added.');
  res.redirect('/admin/products');
};

exports.getEditProduct = async (req, res) => {
  const [product, categories, collections] = await Promise.all([
    Product.findById(req.params.id).populate('category collection'),
    Category.find(),
    Collection.find(),
  ]);
  res.render('admin/product-form', { title: 'Edit Product', product, categories, collections });
};

exports.updateProduct = async (req, res) => {
  const update = { ...req.body, mrp: +req.body.mrp, dealerPrice: +req.body.dealerPrice, sizes: parseSizes(req.body) };
  if (req.files?.length) update.images = await Promise.all(req.files.map(f => uploadToCloudinary(f.buffer)));
  await Product.findByIdAndUpdate(req.params.id, update);
  req.flash('success', 'Product updated.');
  res.redirect('/admin/products');
};

exports.deleteProduct = async (req, res) => {
  await Product.findByIdAndDelete(req.params.id);
  req.flash('success', 'Product deleted.');
  res.redirect('/admin/products');
};

// --- Dealers ---
exports.getDealers = async (req, res) => {
  const dealers = await User.find({ role: 'dealer' }).sort({ createdAt: -1 });
  res.render('admin/dealers', { title: 'Dealers', dealers });
};

exports.createDealer = async (req, res) => {
  const { name, email, password, phone, businessName, city } = req.body;
  const exists = await User.findOne({ email });
  if (exists) {
    req.flash('error', 'An account with this email already exists.');
    return res.redirect('/admin/dealers');
  }
  await User.create({ name, email, password, phone, businessName, city, role: 'dealer' });
  req.flash('success', `Dealer "${name}" created.`);
  res.redirect('/admin/dealers');
};

exports.toggleDealer = async (req, res) => {
  const dealer = await User.findById(req.params.id);
  dealer.isActive = !dealer.isActive;
  await dealer.save();
  req.flash('success', `Dealer ${dealer.isActive ? 'enabled' : 'disabled'}.`);
  res.redirect('/admin/dealers');
};

// --- Staff ---
exports.getStaff = async (req, res) => {
  const staffList = await User.find({ role: 'staff' }).sort({ createdAt: -1 });
  res.render('admin/staff', { title: 'Staff Accounts', staffList });
};

exports.createStaff = async (req, res) => {
  const { name, email, password, phone } = req.body;
  const exists = await User.findOne({ email });
  if (exists) {
    req.flash('error', 'An account with this email already exists.');
    return res.redirect('/admin/staff');
  }
  await User.create({ name, email, password, phone, role: 'staff' });
  req.flash('success', `Staff account for "${name}" created.`);
  res.redirect('/admin/staff');
};

exports.toggleStaff = async (req, res) => {
  const staff = await User.findById(req.params.id);
  staff.isActive = !staff.isActive;
  await staff.save();
  req.flash('success', `Staff account ${staff.isActive ? 'enabled' : 'disabled'}.`);
  res.redirect('/admin/staff');
};

exports.deleteStaff = async (req, res) => {
  await User.findByIdAndDelete(req.params.id);
  req.flash('success', 'Staff account deleted.');
  res.redirect('/admin/staff');
};

// --- Ledger ---
exports.getLedger = async (req, res) => {
  const dealers = await User.find({ role: 'dealer', isActive: true }).sort({ businessName: 1 });
  res.render('admin/ledger', { title: 'Ledger', dealers });
};

exports.getDealerLedger = async (req, res) => {
  const [dealer, entries] = await Promise.all([
    User.findById(req.params.dealerId),
    LedgerEntry.find({ dealer: req.params.dealerId }).sort({ date: -1 }),
  ]);
  const balance = entries.reduce((sum, e) => e.type === 'debit' ? sum + e.amount : sum - e.amount, 0);
  res.render('admin/dealer-ledger', { title: `Ledger — ${dealer.businessName || dealer.name}`, dealer, entries, balance });
};

exports.addLedgerEntry = async (req, res) => {
  const { type, amount, note, date } = req.body;
  await LedgerEntry.create({
    dealer: req.params.dealerId,
    type, amount: +amount, note,
    date: date ? new Date(date) : new Date(),
    createdBy: req.session.user._id,
  });
  req.flash('success', 'Entry added.');
  res.redirect(`/admin/ledger/${req.params.dealerId}`);
};

exports.generateCatalog = async (req, res) => {
  const collection = await Collection.findById(req.params.collectionId);
  const products = await Product.find({ collection: req.params.collectionId, isActive: true }).populate('category');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${collection.name}-catalog.pdf"`);
  generateCatalogPDF(collection, products, res);
};

function parseSizes(body) {
  const labels = Array.isArray(body.sizeLabel) ? body.sizeLabel : (body.sizeLabel ? [body.sizeLabel] : []);
  return labels.map(label => ({ label, inStock: true }));
}

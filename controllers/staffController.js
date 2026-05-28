const Product = require('../models/Product');
const Category = require('../models/Category');
const Collection = require('../models/Collection');
const User = require('../models/User');

exports.getDashboard = async (req, res) => {
  const [products, categories, collections, dealers] = await Promise.all([
    Product.countDocuments(),
    Category.countDocuments(),
    Collection.countDocuments(),
    User.countDocuments({ role: 'dealer' }),
  ]);
  res.render('staff/dashboard', { title: 'Staff Dashboard', products, categories, collections, dealers });
};

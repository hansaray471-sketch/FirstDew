const User = require('../models/User');

exports.getLogin = (req, res) => {
  if (req.session.user) return res.redirect(dashboardFor(req.session.user.role));
  res.render('auth/login', { title: 'Login — FirstDew' });
};

exports.postLogin = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !user.isActive) {
      req.flash('error', 'Invalid credentials or account disabled.');
      return res.redirect('/login');
    }
    const match = await user.comparePassword(password);
    if (!match) {
      req.flash('error', 'Invalid email or password.');
      return res.redirect('/login');
    }
    req.session.user = { _id: user._id, name: user.name, role: user.role, businessName: user.businessName };
    res.redirect(dashboardFor(user.role));
  } catch (err) {
    req.flash('error', 'Something went wrong. Try again.');
    res.redirect('/login');
  }
};

exports.logout = (req, res) => {
  req.session.destroy(() => res.redirect('/login'));
};

function dashboardFor(role) {
  if (role === 'owner') return '/admin/dashboard';
  if (role === 'staff') return '/staff/dashboard';
  return '/dealer/dashboard';
}

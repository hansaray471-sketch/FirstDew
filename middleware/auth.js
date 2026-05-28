exports.requireLogin = (req, res, next) => {
  if (!req.session.user) {
    req.flash('error', 'Please log in to continue.');
    return res.redirect('/login');
  }
  next();
};

exports.requireOwner = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'owner') {
    req.flash('error', 'Access denied.');
    return res.redirect('/login');
  }
  next();
};

exports.requireStaff = (req, res, next) => {
  const role = req.session.user?.role;
  if (!role || !['owner', 'staff'].includes(role)) {
    req.flash('error', 'Access denied.');
    return res.redirect('/login');
  }
  next();
};

exports.requireDealer = (req, res, next) => {
  if (!req.session.user || req.session.user.role !== 'dealer') {
    req.flash('error', 'Access denied.');
    return res.redirect('/login');
  }
  next();
};

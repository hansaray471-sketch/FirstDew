const express = require('express');
const router = express.Router();
const { getLogin, postLogin, logout } = require('../controllers/authController');

router.get('/', (req, res) => res.redirect('/login'));
router.get('/login', getLogin);
router.post('/login', postLogin);
router.get('/logout', logout);

module.exports = router;

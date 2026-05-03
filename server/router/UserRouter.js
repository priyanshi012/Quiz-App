const express = require('express');
const { login, logout, changePassword } = require('../controller/AuthController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/login', login);
router.post('/logout', logout);
router.put('/change-password', protect, changePassword);

module.exports = router;

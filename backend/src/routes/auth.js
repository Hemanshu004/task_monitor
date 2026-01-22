const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// POST /api/auth/signup
router.post('/signup', authController.signup);

// POST /api/auth/login
router.post('/login', authController.login);

// GET /api/auth/me - Get current user (protected)
router.get('/me', require('../middleware/auth'), authController.me);

module.exports = router;

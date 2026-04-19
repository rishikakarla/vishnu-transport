const express = require('express');
const router = express.Router();
const { register, getMe, updateProfile } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

// Called by frontend after Firebase Auth creates the user
router.post('/register', register);

// Protected — requires valid Firebase ID token
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);

module.exports = router;

const express = require('express');
const AuthController = require('../controllers/AuthController');
const { validateRegister, validateLogin } = require('../middlewares/validation');
const { authenticateToken } = require('../middlewares/auth');
const { upload, handleUploadError } = require('../middlewares/upload');

const router = express.Router();

// Public routes
router.post('/register', validateRegister, AuthController.register);
router.post('/login', validateLogin, AuthController.login);

// Protected routes
router.get('/profile', authenticateToken, AuthController.getProfile);
router.put('/profile', 
  authenticateToken, 
  upload.single('profile_image'), 
  handleUploadError,
  AuthController.updateProfile
);
router.put('/password', authenticateToken, AuthController.updatePassword);

module.exports = router;
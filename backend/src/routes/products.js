const express = require('express');
const ProductController = require('../controllers/ProductController');
const { authenticateToken, requireAdmin } = require('../middlewares/auth');
const { validateProduct } = require('../middlewares/validation');
const { upload, handleUploadError } = require('../middlewares/upload');

const router = express.Router();

// Public routes
router.get('/', ProductController.getAllProducts);
router.get('/:id', ProductController.getProductById);
router.get('/:id/items', ProductController.getProductWithItems);

// Admin only routes
router.post('/', 
  authenticateToken, 
  requireAdmin, 
  upload.single('image'), 
  handleUploadError,
  validateProduct, 
  ProductController.createProduct
);

router.put('/:id', 
  authenticateToken, 
  requireAdmin, 
  upload.single('image'), 
  handleUploadError,
  validateProduct, 
  ProductController.updateProduct
);

router.delete('/:id', 
  authenticateToken, 
  requireAdmin, 
  ProductController.deleteProduct
);

module.exports = router;
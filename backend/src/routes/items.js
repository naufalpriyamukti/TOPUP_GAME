const express = require('express');
const ItemController = require('../controllers/ItemController');
const { authenticateToken, requireAdmin } = require('../middlewares/auth');
const { validateItem } = require('../middlewares/validation');
const { upload, handleUploadError } = require('../middlewares/upload');

const router = express.Router();

// Public routes
router.get('/', ItemController.getAllItems);
router.get('/product/:productId', ItemController.getItemsByProduct);
router.get('/:id', ItemController.getItemById);

// Admin only routes
router.post('/', 
  authenticateToken, 
  requireAdmin, 
  upload.single('image'), 
  handleUploadError,
  validateItem, 
  ItemController.createItem
);

router.put('/:id', 
  authenticateToken, 
  requireAdmin, 
  upload.single('image'), 
  handleUploadError,
  validateItem, 
  ItemController.updateItem
);

router.delete('/:id', 
  authenticateToken, 
  requireAdmin, 
  ItemController.deleteItem
);

module.exports = router;
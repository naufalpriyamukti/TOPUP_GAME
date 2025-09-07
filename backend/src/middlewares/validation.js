const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation errors',
      errors: errors.array()
    });
  }
  next();
};

const validateRegister = [
  body('username')
    .isLength({ min: 3, max: 50 })
    .withMessage('Username harus antara 3-50 karakter')
    .isAlphanumeric()
    .withMessage('Username hanya boleh mengandung huruf dan angka'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Format email tidak valid'),
  
  body('password')
    .isLength({ min: 6, max: 8 })
    .withMessage('Password harus antara 6-8 karakter'),
  
  body('role')
    .optional()
    .isIn(['admin', 'user'])
    .withMessage('Role harus admin atau user'),
  
  handleValidationErrors
];

const validateLogin = [
  body('login')
    .notEmpty()
    .withMessage('Username atau email wajib diisi'),
  
  body('password')
    .notEmpty()
    .withMessage('Password wajib diisi'),
  
  handleValidationErrors
];

const validateProduct = [
  body('name')
    .isLength({ min: 2, max: 100 })
    .withMessage('Nama produk harus antara 2-100 karakter'),
  
  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Deskripsi maksimal 500 karakter'),
  
  handleValidationErrors
];

const validateItem = [
  body('product_id')
    .isInt({ min: 1 })
    .withMessage('Product ID harus berupa angka positif'),
  
  body('name')
    .isLength({ min: 2, max: 100 })
    .withMessage('Nama item harus antara 2-100 karakter'),
  
  body('price')
    .isFloat({ min: 0 })
    .withMessage('Harga harus berupa angka positif'),
  
  handleValidationErrors
];

const validateOrder = [
  body('product_id')
    .isInt({ min: 1 })
    .withMessage('Product ID wajib diisi'),
  
  body('game_username')
    .isLength({ min: 3, max: 100 })
    .withMessage('Username game harus antara 3-100 karakter'),
  
  body('items')
    .isArray({ min: 1 })
    .withMessage('Minimal 1 item harus dipilih'),
  
  body('items.*.item_id')
    .isInt({ min: 1 })
    .withMessage('Item ID tidak valid'),
  
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity harus minimal 1'),
  
  handleValidationErrors
];

module.exports = {
  validateRegister,
  validateLogin,
  validateProduct,
  validateItem,
  validateOrder,
  handleValidationErrors
};
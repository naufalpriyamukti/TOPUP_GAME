const ProductService = require('../services/ProductService');
const { successResponse, errorResponse } = require('../utils/response');

class ProductController {
  static async getAllProducts(req, res) {
    try {
      const isActive = req.query.active !== 'false'; // Default to true
      const products = await ProductService.getAllProducts(isActive);
      successResponse(res, 'Data produk berhasil diambil', products);
    } catch (error) {
      errorResponse(res, error.message, 500);
    }
  }

  static async getProductById(req, res) {
    try {
      const { id } = req.params;
      const product = await ProductService.getProductById(id);
      successResponse(res, 'Data produk berhasil diambil', product);
    } catch (error) {
      errorResponse(res, error.message, 404);
    }
  }

  static async getProductWithItems(req, res) {
    try {
      const { id } = req.params;
      const product = await ProductService.getProductWithItems(id);
      successResponse(res, 'Data produk dengan items berhasil diambil', product);
    } catch (error) {
      errorResponse(res, error.message, 404);
    }
  }

  static async createProduct(req, res) {
    try {
      const { name, description } = req.body;
      const image = req.file ? req.file.filename : null;
      
      const product = await ProductService.createProduct({
        name,
        description,
        image
      });
      
      successResponse(res, 'Produk berhasil dibuat', product, 201);
    } catch (error) {
      errorResponse(res, error.message, 400);
    }
  }

  static async updateProduct(req, res) {
    try {
      const { id } = req.params;
      const { name, description, is_active } = req.body;
      const image = req.file ? req.file.filename : undefined;
      
      const product = await ProductService.updateProduct(id, {
        name,
        description,
        image,
        is_active: is_active !== undefined ? is_active === 'true' : undefined
      });
      
      successResponse(res, 'Produk berhasil diperbarui', product);
    } catch (error) {
      errorResponse(res, error.message, 400);
    }
  }

  static async deleteProduct(req, res) {
    try {
      const { id } = req.params;
      await ProductService.deleteProduct(id);
      successResponse(res, 'Produk berhasil dihapus');
    } catch (error) {
      errorResponse(res, error.message, 400);
    }
  }
}

module.exports = ProductController;
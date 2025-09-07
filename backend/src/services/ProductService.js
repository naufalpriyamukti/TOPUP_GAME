const Product = require('../models/Product');

class ProductService {
  static async getAllProducts(isActive = true) {
    return await Product.findAll(isActive);
  }

  static async getProductById(id) {
    const product = await Product.findById(id);
    if (!product) {
      throw new Error('Produk tidak ditemukan');
    }
    return product;
  }

  static async getProductWithItems(id) {
    const product = await Product.getWithItems(id);
    if (!product) {
      throw new Error('Produk tidak ditemukan');
    }
    return product;
  }

  static async createProduct({ name, description, image }) {
    return await Product.create({ name, description, image });
  }

  static async updateProduct(id, { name, description, image, is_active }) {
    const product = await Product.findById(id);
    if (!product) {
      throw new Error('Produk tidak ditemukan');
    }

    return await Product.update(id, { name, description, image, is_active });
  }

  static async deleteProduct(id) {
    const product = await Product.findById(id);
    if (!product) {
      throw new Error('Produk tidak ditemukan');
    }

    return await Product.delete(id);
  }

  static async getProductCount() {
    return await Product.count();
  }
}

module.exports = ProductService;
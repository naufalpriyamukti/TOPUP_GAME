const Item = require('../models/Item');
const Product = require('../models/Product');

class ItemService {
  static async getAllItems(isActive = true) {
    return await Item.findAll(isActive);
  }

  static async getItemsByProduct(productId, isActive = true) {
    return await Item.findByProductId(productId, isActive);
  }

  static async getItemById(id) {
    const item = await Item.findById(id);
    if (!item) {
      throw new Error('Item tidak ditemukan');
    }
    return item;
  }

  static async createItem({ product_id, name, description, price, image }) {
    // Verify product exists
    const product = await Product.findById(product_id);
    if (!product) {
      throw new Error('Produk tidak ditemukan');
    }

    return await Item.create({ product_id, name, description, price, image });
  }

  static async updateItem(id, { product_id, name, description, price, image, is_active }) {
    const item = await Item.findById(id);
    if (!item) {
      throw new Error('Item tidak ditemukan');
    }

    // Verify product exists if product_id is provided
    if (product_id) {
      const product = await Product.findById(product_id);
      if (!product) {
        throw new Error('Produk tidak ditemukan');
      }
    }

    return await Item.update(id, { product_id, name, description, price, image, is_active });
  }

  static async deleteItem(id) {
    const item = await Item.findById(id);
    if (!item) {
      throw new Error('Item tidak ditemukan');
    }

    return await Item.delete(id);
  }

  static async getItemCount() {
    return await Item.count();
  }
}

module.exports = ItemService;
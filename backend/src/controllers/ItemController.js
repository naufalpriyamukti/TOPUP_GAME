const ItemService = require('../services/ItemService');
const { successResponse, errorResponse } = require('../utils/response');

class ItemController {
  static async getAllItems(req, res) {
    try {
      const isActive = req.query.active !== 'false';
      const items = await ItemService.getAllItems(isActive);
      successResponse(res, 'Data item berhasil diambil', items);
    } catch (error) {
      errorResponse(res, error.message, 500);
    }
  }

  static async getItemsByProduct(req, res) {
    try {
      const { productId } = req.params;
      const isActive = req.query.active !== 'false';
      const items = await ItemService.getItemsByProduct(productId, isActive);
      successResponse(res, 'Data item berhasil diambil', items);
    } catch (error) {
      errorResponse(res, error.message, 500);
    }
  }

  static async getItemById(req, res) {
    try {
      const { id } = req.params;
      const item = await ItemService.getItemById(id);
      successResponse(res, 'Data item berhasil diambil', item);
    } catch (error) {
      errorResponse(res, error.message, 404);
    }
  }

  static async createItem(req, res) {
    try {
      const { product_id, name, description, price } = req.body;
      const image = req.file ? req.file.filename : null;
      
      const item = await ItemService.createItem({
        product_id: parseInt(product_id),
        name,
        description,
        price: parseFloat(price),
        image
      });
      
      successResponse(res, 'Item berhasil dibuat', item, 201);
    } catch (error) {
      errorResponse(res, error.message, 400);
    }
  }

  static async updateItem(req, res) {
    try {
      const { id } = req.params;
      const { product_id, name, description, price, is_active } = req.body;
      const image = req.file ? req.file.filename : undefined;
      
      const item = await ItemService.updateItem(id, {
        product_id: product_id ? parseInt(product_id) : undefined,
        name,
        description,
        price: price ? parseFloat(price) : undefined,
        image,
        is_active: is_active !== undefined ? is_active === 'true' : undefined
      });
      
      successResponse(res, 'Item berhasil diperbarui', item);
    } catch (error) {
      errorResponse(res, error.message, 400);
    }
  }

  static async deleteItem(req, res) {
    try {
      const { id } = req.params;
      await ItemService.deleteItem(id);
      successResponse(res, 'Item berhasil dihapus');
    } catch (error) {
      errorResponse(res, error.message, 400);
    }
  }
}

module.exports = ItemController;
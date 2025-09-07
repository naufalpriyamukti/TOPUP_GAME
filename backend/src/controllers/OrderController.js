const OrderService = require('../services/OrderService');
const UserService = require('../services/AuthService');
const { successResponse, errorResponse } = require('../utils/response');

class OrderController {
  static async createOrder(req, res) {
    try {
      const order = await OrderService.createOrder(req.user.id, req.body);
      successResponse(res, 'Pesanan berhasil dibuat', order, 201);
    } catch (error) {
      errorResponse(res, error.message, 400);
    }
  }

  static async getOrderById(req, res) {
    try {
      const { id } = req.params;
      const order = await OrderService.getOrderById(id);
      
      // Check if user has access to this order (own order or admin)
      if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
        return errorResponse(res, 'Tidak memiliki akses ke pesanan ini', 403);
      }
      
      successResponse(res, 'Data pesanan berhasil diambil', order);
    } catch (error) {
      errorResponse(res, error.message, 404);
    }
  }

  static async getUserOrders(req, res) {
    try {
      const orders = await OrderService.getUserOrders(req.user.id);
      successResponse(res, 'Data pesanan berhasil diambil', orders);
    } catch (error) {
      errorResponse(res, error.message, 500);
    }
  }

  static async getAllOrders(req, res) {
    try {
      const orders = await OrderService.getAllOrders();
      successResponse(res, 'Data semua pesanan berhasil diambil', orders);
    } catch (error) {
      errorResponse(res, error.message, 500);
    }
  }

  static async updateOrderStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;
      
      const order = await OrderService.updateOrderStatus(id, status);
      successResponse(res, 'Status pesanan berhasil diperbarui', order);
    } catch (error) {
      errorResponse(res, error.message, 400);
    }
  }

  static async createPayment(req, res) {
    try {
      const { id } = req.params;
      const result = await OrderService.createPayment(id, req.user.id);
      successResponse(res, 'Token pembayaran berhasil dibuat', result);
    } catch (error) {
      errorResponse(res, error.message, 400);
    }
  }

  static async handleMidtransNotification(req, res) {
    try {
      const result = await OrderService.handleMidtransNotification(req.body);
      successResponse(res, 'Notifikasi berhasil diproses', result);
    } catch (error) {
      console.error('Midtrans notification error:', error);
      errorResponse(res, error.message, 400);
    }
  }

  static async getDashboardStats(req, res) {
    try {
      const stats = await OrderService.getDashboardStats();
      successResponse(res, 'Data statistik berhasil diambil', stats);
    } catch (error) {
      errorResponse(res, error.message, 500);
    }
  }
}

module.exports = OrderController;
const Order = require('../models/Order');
const Item = require('../models/Item');
const Product = require('../models/Product');
const User = require('../models/User');
const { createTransaction } = require('../utils/midtrans');

class OrderService {
  static async createOrder(userId, { product_id, game_username, items }) {
    // Verify product exists
    const product = await Product.findById(product_id);
    if (!product) {
      throw new Error('Produk tidak ditemukan');
    }

    // Verify all items exist and calculate total
    let total_amount = 0;
    const validatedItems = [];

    for (const orderItem of items) {
      const item = await Item.findById(orderItem.item_id);
      if (!item) {
        throw new Error(`Item dengan ID ${orderItem.item_id} tidak ditemukan`);
      }

      if (item.product_id !== product_id) {
        throw new Error(`Item ${item.name} tidak termasuk dalam produk yang dipilih`);
      }

      const itemTotal = item.price * orderItem.quantity;
      total_amount += itemTotal;

      validatedItems.push({
        item_id: item.id,
        quantity: orderItem.quantity,
        price: item.price,
        name: item.name
      });
    }

    // Create order
    const order = await Order.create({
      user_id: userId,
      product_id,
      game_username,
      total_amount,
      items: validatedItems
    });

    return order;
  }

  static async getOrderById(id) {
    const order = await Order.findById(id);
    if (!order) {
      throw new Error('Pesanan tidak ditemukan');
    }
    return order;
  }

  static async getUserOrders(userId) {
    return await Order.findByUserId(userId);
  }

  static async getAllOrders() {
    return await Order.findAll();
  }

  static async updateOrderStatus(id, status) {
    const order = await Order.findById(id);
    if (!order) {
      throw new Error('Pesanan tidak ditemukan');
    }

    return await Order.updateStatus(id, status);
  }

  static async createPayment(orderId, userId) {
    const order = await Order.findById(orderId);
    if (!order) {
      throw new Error('Pesanan tidak ditemukan');
    }

    if (order.user_id !== userId) {
      throw new Error('Tidak memiliki akses ke pesanan ini');
    }

    if (order.status !== 'pending') {
      throw new Error('Pesanan tidak dapat dibayar');
    }

    // Get user details
    const user = await User.findById(userId);
    
    // Prepare item details for Midtrans
    const itemDetails = order.items.map(item => ({
      id: item.item_id.toString(),
      name: item.item_name,
      price: parseFloat(item.price),
      quantity: item.quantity
    }));

    const transactionData = {
      order_id: order.midtrans_order_id,
      gross_amount: parseFloat(order.total_amount),
      customer_name: user.username,
      customer_email: user.email,
      item_details: itemDetails
    };

    // Create Midtrans transaction
    const midtransResponse = await createTransaction(transactionData);
    
    return {
      order,
      payment_token: midtransResponse.token,
      payment_url: midtransResponse.redirect_url
    };
  }

  static async handleMidtransNotification(notification) {
    const orderId = notification.order_id;
    const transactionStatus = notification.transaction_status;
    const fraudStatus = notification.fraud_status;

    const order = await Order.findByMidtransOrderId(orderId);
    if (!order) {
      throw new Error('Pesanan tidak ditemukan');
    }

    let orderStatus = 'pending';
    
    if (transactionStatus === 'capture') {
      if (fraudStatus === 'challenge') {
        orderStatus = 'pending';
      } else if (fraudStatus === 'accept') {
        orderStatus = 'success';
      }
    } else if (transactionStatus === 'settlement') {
      orderStatus = 'success';
    } else if (transactionStatus === 'cancel' || 
               transactionStatus === 'deny' || 
               transactionStatus === 'expire') {
      orderStatus = 'failed';
    } else if (transactionStatus === 'pending') {
      orderStatus = 'pending';
    }

    // Update order status
    await Order.updateStatus(
      order.id, 
      orderStatus, 
      notification.transaction_id, 
      notification.payment_type
    );

    return { order_id: orderId, status: orderStatus };
  }

  static async getDashboardStats() {
    const totalRevenue = await Order.getTotalRevenue();
    const totalOrders = await Order.count();
    const revenueByMonth = await Order.getRevenueByMonth();

    return {
      totalRevenue,
      totalOrders,
      revenueByMonth
    };
  }
}

module.exports = OrderService;
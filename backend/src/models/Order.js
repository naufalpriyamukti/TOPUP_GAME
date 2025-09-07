const { pool } = require('../config/database');

class Order {
  static async create({ user_id, product_id, game_username, total_amount, items }) {
    const client = await pool.connect();
    
    try {
      await client.query('BEGIN');
      
      // Create order
      const orderQuery = `
        INSERT INTO orders (user_id, product_id, game_username, total_amount, midtrans_order_id)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `;
      
      const orderId = `DFN-${Date.now()}-${user_id}`;
      const orderResult = await client.query(orderQuery, [
        user_id, product_id, game_username, total_amount, orderId
      ]);
      
      const order = orderResult.rows[0];
      
      // Create order items
      for (const item of items) {
        const orderItemQuery = `
          INSERT INTO order_items (order_id, item_id, quantity, price)
          VALUES ($1, $2, $3, $4)
        `;
        
        await client.query(orderItemQuery, [
          order.id, item.item_id, item.quantity, item.price
        ]);
      }
      
      await client.query('COMMIT');
      return order;
      
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  static async findById(id) {
    const query = `
      SELECT o.*, p.name as product_name, u.username,
        COALESCE(
          json_agg(
            json_build_object(
              'id', oi.id,
              'item_id', oi.item_id,
              'quantity', oi.quantity,
              'price', oi.price,
              'item_name', i.name
            )
          ) FILTER (WHERE oi.id IS NOT NULL), 
          '[]'
        ) as items
      FROM orders o
      LEFT JOIN products p ON o.product_id = p.id
      LEFT JOIN users u ON o.user_id = u.id
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN items i ON oi.item_id = i.id
      WHERE o.id = $1
      GROUP BY o.id, p.name, u.username
    `;
    
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async findByUserId(userId) {
    const query = `
      SELECT o.*, p.name as product_name
      FROM orders o
      LEFT JOIN products p ON o.product_id = p.id
      WHERE o.user_id = $1
      ORDER BY o.created_at DESC
    `;
    
    const result = await pool.query(query, [userId]);
    return result.rows;
  }

  static async findAll() {
    const query = `
      SELECT o.*, p.name as product_name, u.username
      FROM orders o
      LEFT JOIN products p ON o.product_id = p.id
      LEFT JOIN users u ON o.user_id = u.id
      ORDER BY o.created_at DESC
    `;
    
    const result = await pool.query(query);
    return result.rows;
  }

  static async updateStatus(id, status, midtrans_transaction_id = null, payment_method = null) {
    const query = `
      UPDATE orders 
      SET status = $2, midtrans_transaction_id = $3, payment_method = $4, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;
    
    const result = await pool.query(query, [id, status, midtrans_transaction_id, payment_method]);
    return result.rows[0];
  }

  static async findByMidtransOrderId(midtrans_order_id) {
    const query = 'SELECT * FROM orders WHERE midtrans_order_id = $1';
    const result = await pool.query(query, [midtrans_order_id]);
    return result.rows[0];
  }

  static async getTotalRevenue() {
    const query = `
      SELECT COALESCE(SUM(total_amount), 0) as total_revenue 
      FROM orders 
      WHERE status = 'success'
    `;
    const result = await pool.query(query);
    return parseFloat(result.rows[0].total_revenue);
  }

  static async count() {
    const query = 'SELECT COUNT(*) as total FROM orders';
    const result = await pool.query(query);
    return parseInt(result.rows[0].total);
  }

  static async getRevenueByMonth() {
    const query = `
      SELECT 
        DATE_TRUNC('month', created_at) as month,
        SUM(total_amount) as revenue
      FROM orders 
      WHERE status = 'success' AND created_at >= NOW() - INTERVAL '6 months'
      GROUP BY month
      ORDER BY month
    `;
    const result = await pool.query(query);
    return result.rows;
  }
}

module.exports = Order;
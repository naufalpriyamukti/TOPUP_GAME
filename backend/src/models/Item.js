const { pool } = require('../config/database');

class Item {
  static async create({ product_id, name, description, price, image }) {
    const query = `
      INSERT INTO items (product_id, name, description, price, image)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    
    const result = await pool.query(query, [product_id, name, description, price, image]);
    return result.rows[0];
  }

  static async findAll(isActive = true) {
    const query = isActive 
      ? `SELECT i.*, p.name as product_name 
         FROM items i 
         JOIN products p ON i.product_id = p.id 
         WHERE i.is_active = true 
         ORDER BY i.created_at DESC`
      : `SELECT i.*, p.name as product_name 
         FROM items i 
         JOIN products p ON i.product_id = p.id 
         ORDER BY i.created_at DESC`;
    
    const result = await pool.query(query);
    return result.rows;
  }

  static async findByProductId(productId, isActive = true) {
    const query = isActive
      ? 'SELECT * FROM items WHERE product_id = $1 AND is_active = true ORDER BY price ASC'
      : 'SELECT * FROM items WHERE product_id = $1 ORDER BY price ASC';
    
    const result = await pool.query(query, [productId]);
    return result.rows;
  }

  static async findById(id) {
    const query = `
      SELECT i.*, p.name as product_name 
      FROM items i 
      JOIN products p ON i.product_id = p.id 
      WHERE i.id = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async update(id, { product_id, name, description, price, image, is_active }) {
    const query = `
      UPDATE items 
      SET product_id = $2, name = $3, description = $4, price = $5, image = $6, is_active = $7, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;
    
    const result = await pool.query(query, [id, product_id, name, description, price, image, is_active]);
    return result.rows[0];
  }

  static async delete(id) {
    const query = 'DELETE FROM items WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async count() {
    const query = 'SELECT COUNT(*) as total FROM items WHERE is_active = true';
    const result = await pool.query(query);
    return parseInt(result.rows[0].total);
  }
}

module.exports = Item;
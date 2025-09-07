const { pool } = require('../config/database');

class Product {
  static async create({ name, description, image }) {
    const query = `
      INSERT INTO products (name, description, image)
      VALUES ($1, $2, $3)
      RETURNING *
    `;
    
    const result = await pool.query(query, [name, description, image]);
    return result.rows[0];
  }

  static async findAll(isActive = true) {
    const query = isActive 
      ? 'SELECT * FROM products WHERE is_active = true ORDER BY created_at DESC'
      : 'SELECT * FROM products ORDER BY created_at DESC';
    
    const result = await pool.query(query);
    return result.rows;
  }

  static async findById(id) {
    const query = 'SELECT * FROM products WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async update(id, { name, description, image, is_active }) {
    const query = `
      UPDATE products 
      SET name = $2, description = $3, image = $4, is_active = $5, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;
    
    const result = await pool.query(query, [id, name, description, image, is_active]);
    return result.rows[0];
  }

  static async delete(id) {
    const query = 'DELETE FROM products WHERE id = $1 RETURNING *';
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }

  static async count() {
    const query = 'SELECT COUNT(*) as total FROM products WHERE is_active = true';
    const result = await pool.query(query);
    return parseInt(result.rows[0].total);
  }

  static async getWithItems(id) {
    const query = `
      SELECT p.*, 
        COALESCE(
          json_agg(
            json_build_object(
              'id', i.id,
              'name', i.name,
              'description', i.description,
              'price', i.price,
              'image', i.image
            )
          ) FILTER (WHERE i.id IS NOT NULL), 
          '[]'
        ) as items
      FROM products p
      LEFT JOIN items i ON p.id = i.product_id AND i.is_active = true
      WHERE p.id = $1 AND p.is_active = true
      GROUP BY p.id
    `;
    
    const result = await pool.query(query, [id]);
    return result.rows[0];
  }
}

module.exports = Product;
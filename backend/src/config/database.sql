-- DFN Store Database Schema for PostgreSQL

-- Drop tables if they exist (for development reset)
DROP TABLE IF EXISTS order_items CASCADE;
DROP TABLE IF EXISTS orders CASCADE;
DROP TABLE IF EXISTS items CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS users CASCADE;

-- Users table
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('admin', 'user')),
    profile_image VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Products table (Games)
CREATE TABLE products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    image VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Items table (Game items/packages)
CREATE TABLE items (
    id SERIAL PRIMARY KEY,
    product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) NOT NULL,
    image VARCHAR(255),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Orders table
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    product_id INTEGER REFERENCES products(id),
    game_username VARCHAR(100) NOT NULL,
    total_amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'success', 'failed', 'cancelled')),
    payment_method VARCHAR(50),
    midtrans_order_id VARCHAR(100),
    midtrans_transaction_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Order items table (items in each order)
CREATE TABLE order_items (
    id SERIAL PRIMARY KEY,
    order_id INTEGER REFERENCES orders(id) ON DELETE CASCADE,
    item_id INTEGER REFERENCES items(id),
    quantity INTEGER DEFAULT 1,
    price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_items_product_id ON items(product_id);

-- Insert sample data for development
INSERT INTO users (username, email, password, role) VALUES 
('admin', 'admin@dfnstore.com', '$2a$10$8OGP8qN0r6j2jZ5hL1xW1O7E8r9jZ6wL1xO7E8r9jZ6wL1xO7E8r9j', 'admin'),
('user1', 'user1@example.com', '$2a$10$8OGP8qN0r6j2jZ5hL1xW1O7E8r9jZ6wL1xO7E8r9jZ6wL1xO7E8r9j', 'user');

INSERT INTO products (name, description, image) VALUES 
('Mobile Legends', 'Top up diamonds untuk Mobile Legends Bang Bang', 'mobile-legends.jpg'),
('Free Fire', 'Top up diamonds untuk Free Fire Battlegrounds', 'free-fire.jpg'),
('PUBG Mobile', 'Top up UC untuk PUBG Mobile', 'pubg-mobile.jpg');

INSERT INTO items (product_id, name, description, price) VALUES 
(1, '86 Diamonds', 'Mobile Legends 86 Diamonds', 20000),
(1, '172 Diamonds', 'Mobile Legends 172 Diamonds', 40000),
(1, '257 Diamonds', 'Mobile Legends 257 Diamonds', 60000),
(2, '70 Diamonds', 'Free Fire 70 Diamonds', 15000),
(2, '140 Diamonds', 'Free Fire 140 Diamonds', 30000),
(3, '60 UC', 'PUBG Mobile 60 UC', 18000),
(3, '120 UC', 'PUBG Mobile 120 UC', 36000);
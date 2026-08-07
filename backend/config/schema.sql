-- =============================================
-- SAIRAJ ENTERPRISES - MySQL Database Schema
-- =============================================

CREATE DATABASE IF NOT EXISTS sairaj_db;
USE sairaj_db;

-- =============================================
-- ADMIN TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS Admin (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  email VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_username (username)
);

-- =============================================
-- SHOP OWNERS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS ShopOwners (
  id INT AUTO_INCREMENT PRIMARY KEY,
  shop_name VARCHAR(200) NOT NULL,
  owner_name VARCHAR(150) UNIQUE,
  shop_location VARCHAR(300) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(100),
  password VARCHAR(255),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_shop_name (shop_name),
  INDEX idx_owner_name (owner_name),
  INDEX idx_location (shop_location)
);

-- =============================================
-- BRANDS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS Brands (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  image_url VARCHAR(500),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_brand_name (name)
);

-- =============================================
-- STOCK TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS Stock (
  id INT AUTO_INCREMENT PRIMARY KEY,
  brand_id INT NOT NULL,
  model_name VARCHAR(200) NOT NULL,
  mrp DECIMAL(10,2) NOT NULL,
  distributor_price DECIMAL(10,2),
  quantity INT DEFAULT 0,
  low_stock_threshold INT DEFAULT 10,
  image_url VARCHAR(500),
  description TEXT,
  colours TEXT,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (brand_id) REFERENCES Brands(id) ON DELETE CASCADE,
  INDEX idx_brand (brand_id),
  INDEX idx_quantity (quantity)
);

-- =============================================
-- ORDERS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS Orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  shop_owner_id INT NOT NULL,
  total_amount DECIMAL(10,2) DEFAULT 0,
  status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (shop_owner_id) REFERENCES ShopOwners(id) ON DELETE CASCADE,
  INDEX idx_shop_owner (shop_owner_id),
  INDEX idx_status (status),
  INDEX idx_created (created_at)
);

-- =============================================
-- ORDER ITEMS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS OrderItems (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  stock_id INT NOT NULL,
  quantity INT NOT NULL,
  price_per_unit DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES Orders(id) ON DELETE CASCADE,
  FOREIGN KEY (stock_id) REFERENCES Stock(id) ON DELETE CASCADE,
  INDEX idx_order (order_id)
);

-- =============================================
-- NOTIFICATIONS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS Notifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  shop_owner_id INT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (shop_owner_id) REFERENCES ShopOwners(id) ON DELETE CASCADE,
  INDEX idx_shop_owner_notif (shop_owner_id)
);

-- =============================================
-- SAMPLE DATA
-- =============================================

-- Admin user (password: admin123)
INSERT IGNORE INTO Admin (username, password, email) VALUES
('admin', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhem', 'admin@sairajenterprises.com');

-- Brands
INSERT IGNORE INTO Brands (name, description, image_url) VALUES
('Solar', 'Premium Solar Wall Clocks - Energy efficient & stylish', 'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=400&q=80'),
('Solace', 'Solace Series - Elegant & Minimalist Designs', 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=400&q=80'),
('Sage', 'Sage Classic Collection - Timeless Wall Clocks', 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&q=80'),
('Sage Plastic', 'Sage Plastic Series - Affordable & Durable', 'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?w=400&q=80'),
('Jupiter', 'Jupiter Premium - Bold & Modern Statement Clocks', 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=400&q=80'),
('Wellgain', 'Wellgain Series - Value for Money Clocks', 'https://images.unsplash.com/photo-1524678516056-4a21bbed8f6f?w=400&q=80');

-- Stock items
INSERT IGNORE INTO Stock (brand_id, model_name, mrp, distributor_price, quantity, low_stock_threshold, image_url) VALUES
(1, 'Solar SR-101', 1200.00, 900.00, 50, 10, 'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=400&q=80'),
(1, 'Solar SR-202', 1500.00, 1100.00, 30, 10, 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=400&q=80'),
(1, 'Solar Premium 300', 2200.00, 1700.00, 20, 5, 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&q=80'),
(2, 'Solace Classic', 945.00, 720.00, 60, 10, 'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?w=400&q=80'),
(2, 'Solace Modern', 1100.00, 850.00, 45, 10, 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=400&q=80'),
(3, 'Sage 1005', 2200.00, 1700.00, 25, 5, 'https://images.unsplash.com/photo-1524678516056-4a21bbed8f6f?w=400&q=80'),
(3, 'Sage 101 SR', 945.00, 720.00, 40, 10, 'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=400&q=80'),
(3, 'Sage 102 SR', 945.00, 720.00, 35, 10, 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=400&q=80'),
(4, 'Sage Plastic 200', 470.00, 360.00, 80, 15, 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&q=80'),
(4, 'Sage Plastic 201', 550.00, 420.00, 70, 15, 'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?w=400&q=80'),
(5, 'Jupiter Bold 500', 1800.00, 1400.00, 30, 10, 'https://images.unsplash.com/photo-1582139329536-e7284fece509?w=400&q=80'),
(5, 'Jupiter XL Pro', 2500.00, 1900.00, 15, 5, 'https://images.unsplash.com/photo-1524678516056-4a21bbed8f6f?w=400&q=80'),
(6, 'Wellgain WG-101', 695.00, 520.00, 55, 10, 'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=400&q=80'),
(6, 'Wellgain WG-202', 845.00, 640.00, 40, 10, 'https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=400&q=80');

-- Sample Shop Owners
INSERT IGNORE INTO ShopOwners (shop_name, owner_name, shop_location, phone) VALUES
('Sharma Clock Store', 'Ramesh Sharma', 'Pune, Maharashtra', '9876543210'),
('Raj Traders', 'Rajesh Kumar', 'Mumbai, Maharashtra', '9765432109'),
('City Clock House', 'Suresh Patel', 'Nashik, Maharashtra', '9654321098');

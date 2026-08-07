const { pool } = require('../config/db');

// Place an order (Shop Owner)
const placeOrder = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { items, notes } = req.body; // items: [{stock_id, quantity}]
    const shop_owner_id = req.user.id;

    if (!items || items.length === 0) {
      await conn.rollback();
      return res.status(400).json({ success: false, message: 'Order items are required' });
    }

    let totalAmount = 0;
    const itemDetails = [];

    for (const item of items) {
      const [stockRows] = await conn.execute('SELECT * FROM Stock WHERE id = ? AND is_active = TRUE', [item.stock_id]);
      if (stockRows.length === 0) {
        await conn.rollback();
        return res.status(400).json({ success: false, message: `Stock item ${item.stock_id} not found` });
      }
      const stock = stockRows[0];
      const pricePerUnit = parseFloat(item.price_per_unit) || stock.distributor_price || 0;
      const total = pricePerUnit * item.quantity;
      totalAmount += total;
      itemDetails.push({ stock_id: item.stock_id, quantity: item.quantity, price_per_unit: pricePerUnit, total_price: total });
    }

    const [orderResult] = await conn.execute(
      'INSERT INTO Orders (shop_owner_id, total_amount, notes) VALUES (?, ?, ?)',
      [shop_owner_id, totalAmount, notes || '']
    );
    const orderId = orderResult.insertId;

    for (const item of itemDetails) {
      await conn.execute(
        'INSERT INTO OrderItems (order_id, stock_id, quantity, price_per_unit, total_price) VALUES (?, ?, ?, ?, ?)',
        [orderId, item.stock_id, item.quantity, item.price_per_unit, item.total_price]
      );
    }

    // Insert notification for Admin
    const [shopRows] = await conn.execute('SELECT shop_name FROM ShopOwners WHERE id = ?', [shop_owner_id]);
    const shopName = shopRows[0]?.shop_name || 'Shop Owner';
    const adminMsg = `🛒 New Order #${orderId} placed by ${shopName} for ₹${parseFloat(totalAmount).toLocaleString()}`;
    await conn.execute(
      'INSERT INTO Notifications (shop_owner_id, message, type, is_read) VALUES (NULL, ?, ?, 0)',
      [adminMsg, 'admin']
    );

    await conn.commit();
    res.status(201).json({ success: true, message: 'Order placed successfully', order_id: orderId });
  } catch (err) {
    console.error('placeOrder error:', err);
    await conn.rollback();
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  } finally {
    conn.release();
  }
};

// Get orders for shop owner
const getMyOrders = async (req, res) => {
  try {
    const shop_owner_id = req.user.id;
    const [orders] = await pool.execute(
      'SELECT o.*, s.shop_name FROM Orders o JOIN ShopOwners s ON o.shop_owner_id = s.id WHERE o.shop_owner_id = ? ORDER BY o.created_at DESC',
      [shop_owner_id]
    );
    for (const order of orders) {
      const [items] = await pool.execute(
        'SELECT oi.*, st.model_name, st.image_url, b.name as brand_name FROM OrderItems oi JOIN Stock st ON oi.stock_id = st.id JOIN Brands b ON st.brand_id = b.id WHERE oi.order_id = ?',
        [order.id]
      );
      order.items = items;
    }
    res.json({ success: true, data: orders });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Get all orders (Admin)
const getAllOrders = async (req, res) => {
  try {
    const { status, search, date_from, date_to } = req.query;
    let query = 'SELECT o.*, s.shop_name, s.shop_location FROM Orders o JOIN ShopOwners s ON o.shop_owner_id = s.id WHERE 1=1';
    const params = [];
    if (status) { query += ' AND o.status = ?'; params.push(status); }
    if (search) { query += ' AND (s.shop_name LIKE ? OR s.shop_location LIKE ?)'; params.push(`%${search}%`, `%${search}%`); }
    if (date_from) { query += ' AND DATE(o.created_at) >= ?'; params.push(date_from); }
    if (date_to) { query += ' AND DATE(o.created_at) <= ?'; params.push(date_to); }
    query += ' ORDER BY o.created_at DESC';
    const [orders] = await pool.execute(query, params);
    for (const order of orders) {
      const [items] = await pool.execute(
        'SELECT oi.*, st.model_name, st.image_url, b.name as brand_name FROM OrderItems oi JOIN Stock st ON oi.stock_id = st.id JOIN Brands b ON st.brand_id = b.id WHERE oi.order_id = ?',
        [order.id]
      );
      order.items = items;
    }
    res.json({ success: true, data: orders });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Update order status (Admin)
const updateOrderStatus = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { id } = req.params;
    const { status, items: updatedItems } = req.body;
    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const [orderRows] = await conn.execute('SELECT * FROM Orders WHERE id = ?', [id]);
    if (orderRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    const order = orderRows[0];
    
    if (status === 'approved' && order.status !== 'approved') {
      const [items] = await conn.execute('SELECT * FROM OrderItems WHERE order_id = ?', [id]);
      let newTotalAmount = 0;
      for (const item of items) {
        let finalQuantity = item.quantity;
        if (updatedItems) {
          const ui = updatedItems.find(u => u.id === item.id);
          if (ui && ui.quantity !== undefined) {
            finalQuantity = parseInt(ui.quantity);
          }
        }
        
        const newTotalPrice = item.price_per_unit * finalQuantity;
        newTotalAmount += newTotalPrice;

        if (finalQuantity !== item.quantity) {
          await conn.execute('UPDATE OrderItems SET quantity = ?, total_price = ? WHERE id = ?', [finalQuantity, newTotalPrice, item.id]);
        }

        if (finalQuantity > 0) {
          await conn.execute('UPDATE Stock SET quantity = quantity - ? WHERE id = ?', [finalQuantity, item.stock_id]);
        }
      }
      
      await conn.execute('UPDATE Orders SET status = ?, total_amount = ? WHERE id = ?', [status, newTotalAmount, id]);
    } else {
      await conn.execute('UPDATE Orders SET status = ? WHERE id = ?', [status, id]);
    }

    const msg = `Your order #${id} has been ${status}.`;
    await conn.execute('INSERT INTO Notifications (shop_owner_id, message) VALUES (?, ?)', [order.shop_owner_id, msg]);

    await conn.commit();
    res.json({ success: true, message: `Order ${status} successfully` });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  } finally {
    conn.release();
  }
};

// Cancel order (Shop Owner - only pending)
const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const shop_owner_id = req.user.id;
    const [rows] = await pool.execute('SELECT * FROM Orders WHERE id = ? AND shop_owner_id = ?', [id, shop_owner_id]);
    if (rows.length === 0) return res.status(404).json({ success: false, message: 'Order not found' });
    if (rows[0].status !== 'pending') return res.status(400).json({ success: false, message: 'Only pending orders can be cancelled' });
    await pool.execute('UPDATE Orders SET status = ? WHERE id = ?', ['rejected', id]);
    res.json({ success: true, message: 'Order cancelled successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Update order items (Admin)
const updateOrderItems = async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const { id } = req.params;
    const { items } = req.body; // Array of { id?, stock_id, quantity, price_per_unit }

    if (!Array.isArray(items)) {
      await conn.rollback();
      return res.status(400).json({ success: false, message: 'Invalid items array' });
    }

    const [orderRows] = await conn.execute('SELECT * FROM Orders WHERE id = ?', [id]);
    if (orderRows.length === 0) {
      await conn.rollback();
      return res.status(404).json({ success: false, message: 'Order not found' });
    }
    const order = orderRows[0];

    const [existingItems] = await conn.execute('SELECT * FROM OrderItems WHERE order_id = ?', [id]);
    const existingItemsMap = new Map();
    existingItems.forEach(item => existingItemsMap.set(item.id, item));

    const updatedItemIds = new Set();
    let newTotalAmount = 0;

    for (const item of items) {
      const stockId = parseInt(item.stock_id);
      const qty = parseInt(item.quantity) || 0;
      const price = parseFloat(item.price_per_unit) || 0;
      const totalPrice = price * qty;

      if (qty <= 0) continue; // Skip items with 0 quantity (deleted)

      if (item.id && existingItemsMap.has(parseInt(item.id))) {
        const itemId = parseInt(item.id);
        updatedItemIds.add(itemId);
        const oldItem = existingItemsMap.get(itemId);

        // Differential stock update if already approved
        if (order.status === 'approved') {
          const qtyDiff = qty - oldItem.quantity;
          if (qtyDiff > 0) {
            await conn.execute('UPDATE Stock SET quantity = quantity - ? WHERE id = ?', [qtyDiff, stockId]);
          } else if (qtyDiff < 0) {
            await conn.execute('UPDATE Stock SET quantity = quantity + ? WHERE id = ?', [Math.abs(qtyDiff), stockId]);
          }
        }

        await conn.execute(
          'UPDATE OrderItems SET quantity = ?, price_per_unit = ?, total_price = ? WHERE id = ?',
          [qty, price, totalPrice, itemId]
        );
      } else {
        // New item added to existing order
        if (order.status === 'approved') {
          await conn.execute('UPDATE Stock SET quantity = quantity - ? WHERE id = ?', [qty, stockId]);
        }

        const [insertRes] = await conn.execute(
          'INSERT INTO OrderItems (order_id, stock_id, quantity, price_per_unit, total_price) VALUES (?, ?, ?, ?, ?)',
          [id, stockId, qty, price, totalPrice]
        );
        if (insertRes && insertRes[0]?.insertId) {
          updatedItemIds.add(insertRes[0].insertId);
        }
      }

      newTotalAmount += totalPrice;
    }

    // Delete items removed by admin
    for (const [existingId, oldItem] of existingItemsMap.entries()) {
      if (!updatedItemIds.has(existingId)) {
        if (order.status === 'approved') {
          await conn.execute('UPDATE Stock SET quantity = quantity + ? WHERE id = ?', [oldItem.quantity, oldItem.stock_id]);
        }
        await conn.execute('DELETE FROM OrderItems WHERE id = ?', [existingId]);
      }
    }

    await conn.execute('UPDATE Orders SET total_amount = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', [newTotalAmount, id]);

    await conn.commit();
    res.json({ success: true, message: 'Order items updated successfully', total_amount: newTotalAmount });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  } finally {
    conn.release();
  }
};

// Dashboard stats (Admin)
const getDashboardStats = async (req, res) => {
  try {
    const [[totalOrders]] = await pool.execute('SELECT COUNT(*) as count FROM Orders');
    const [[pendingOrders]] = await pool.execute("SELECT COUNT(*) as count FROM Orders WHERE status = 'pending'");
    const [[approvedOrders]] = await pool.execute("SELECT COUNT(*) as count FROM Orders WHERE status = 'approved'");
    const [[totalShops]] = await pool.execute('SELECT COUNT(*) as count FROM ShopOwners WHERE is_active = TRUE');
    const [[lowStock]] = await pool.execute('SELECT COUNT(*) as count FROM Stock WHERE quantity <= low_stock_threshold AND is_active = TRUE');
    const [brandStats] = await pool.execute(`
      SELECT b.name, SUM(s.quantity) as total_stock, COUNT(s.id) as products
      FROM Brands b LEFT JOIN Stock s ON b.id = s.brand_id AND s.is_active = TRUE
      WHERE b.is_active = TRUE GROUP BY b.id, b.name ORDER BY b.name
    `);
    const [recentOrders] = await pool.execute(
      'SELECT o.*, sh.shop_name FROM Orders o JOIN ShopOwners sh ON o.shop_owner_id = sh.id ORDER BY o.created_at DESC LIMIT 5'
    );
    const [shops] = await pool.execute(
      'SELECT id, shop_name, owner_name, phone, shop_location FROM ShopOwners WHERE is_active = TRUE ORDER BY created_at DESC'
    );
    
    res.json({
      success: true,
      data: {
        totalOrders: totalOrders.count,
        pendingOrders: pendingOrders.count,
        approvedOrders: approvedOrders.count,
        totalShops: totalShops.count,
        lowStockItems: lowStock.count,
        brandStats,
        recentOrders,
        shops
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

module.exports = { placeOrder, getMyOrders, getAllOrders, updateOrderStatus, updateOrderItems, cancelOrder, getDashboardStats };

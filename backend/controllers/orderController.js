const Order = require('../models/Order');
const Stock = require('../models/Stock');
const ShopOwner = require('../models/ShopOwner');
const Notification = require('../models/Notification');

// Place Order (Shop Owner)
const placeOrder = async (req, res) => {
  try {
    const shop_owner_id = req.user.id;
    const { items, notes } = req.body;

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ success: false, message: 'Order must contain at least one item' });
    }

    const shop = await ShopOwner.findById(shop_owner_id);
    if (!shop) {
      return res.status(404).json({ success: false, message: 'Shop owner not found' });
    }

    let totalAmount = 0;
    const orderItems = [];

    for (const item of items) {
      const stockItem = await Stock.findOne({ _id: item.stock_id, is_active: true });
      if (!stockItem) {
        return res.status(400).json({ success: false, message: `Stock item not found` });
      }
      const pricePerUnit = parseFloat(item.price_per_unit) || stockItem.distributor_price || stockItem.mrp || 0;
      const total = pricePerUnit * item.quantity;
      totalAmount += total;
      orderItems.push({
        stock_id: stockItem._id,
        model_name: stockItem.model_name,
        brand_name: stockItem.brand_name || '',
        image_url: stockItem.image_url || '',
        quantity: item.quantity,
        price_per_unit: pricePerUnit,
        total_price: total
      });
    }

    // Auto-increment sequential order_number starting from 1
    const lastOrder = await Order.findOne().sort({ order_number: -1 });
    const nextOrderNum = (lastOrder && lastOrder.order_number) ? lastOrder.order_number + 1 : 1;

    const order = await Order.create({
      order_number: nextOrderNum,
      shop_owner_id: shop._id,
      shop_name: shop.shop_name,
      shop_location: shop.shop_location,
      total_amount: totalAmount,
      notes: notes || '',
      items: orderItems
    });

    // Notify Admin of new order
    await Notification.create({
      type: 'admin',
      message: `New Order #${nextOrderNum} received from ${shop.shop_name} (₹${totalAmount.toLocaleString()})`
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      order_id: order._id.toString(),
      order_number: nextOrderNum
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Get My Orders (Shop Owner)
const getMyOrders = async (req, res) => {
  try {
    const shop_owner_id = req.user.id;
    const orders = await Order.find({ shop_owner_id }).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: orders.map(o => ({
        id: o._id.toString(),
        order_number: o.order_number,
        display_id: o.order_number ? `${o.order_number}` : o._id.toString().slice(-4).toUpperCase(),
        shop_owner_id: o.shop_owner_id,
        shop_name: o.shop_name,
        shop_location: o.shop_location,
        total_amount: o.total_amount,
        status: o.status,
        notes: o.notes,
        created_at: o.createdAt,
        items: o.items.map(i => ({
          id: i._id.toString(),
          stock_id: i.stock_id,
          model_name: i.model_name,
          brand_name: i.brand_name,
          image_url: i.image_url,
          quantity: i.quantity,
          price_per_unit: i.price_per_unit,
          total_price: i.total_price
        }))
      }))
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Get All Orders (Admin)
const getAllOrders = async (req, res) => {
  try {
    const { status, search, date_from, date_to } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (search) {
      filter.$or = [
        { shop_name: new RegExp(search, 'i') },
        { shop_location: new RegExp(search, 'i') }
      ];
    }
    if (date_from || date_to) {
      filter.createdAt = {};
      if (date_from) filter.createdAt.$gte = new Date(date_from);
      if (date_to) filter.createdAt.$lte = new Date(date_to);
    }

    const orders = await Order.find(filter).sort({ createdAt: -1 });

    res.json({
      success: true,
      data: orders.map(o => ({
        id: o._id.toString(),
        order_number: o.order_number,
        display_id: o.order_number ? `${o.order_number}` : o._id.toString().slice(-4).toUpperCase(),
        shop_owner_id: o.shop_owner_id,
        shop_name: o.shop_name,
        shop_location: o.shop_location,
        total_amount: o.total_amount,
        status: o.status,
        notes: o.notes,
        created_at: o.createdAt,
        items: o.items.map(i => ({
          id: i._id.toString(),
          stock_id: i.stock_id,
          model_name: i.model_name,
          brand_name: i.brand_name,
          image_url: i.image_url,
          quantity: i.quantity,
          price_per_unit: i.price_per_unit,
          total_price: i.total_price
        }))
      }))
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Update Order Status (Admin)
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    if (status === 'approved' && order.status !== 'approved') {
      for (const item of order.items) {
        await Stock.findByIdAndUpdate(item.stock_id, { $inc: { quantity: -item.quantity } });
      }
    }

    order.status = status;
    await order.save();

    // Notify Shop Owner with sequential order_number
    await Notification.create({
      shop_owner_id: order.shop_owner_id,
      type: 'shop',
      message: `Your order #${order.order_number || order._id.toString().slice(-4).toUpperCase()} has been ${status}.`
    });

    res.json({ success: true, message: `Order ${status} successfully` });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Cancel Order (Shop Owner)
const cancelOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const shop_owner_id = req.user.id;
    const order = await Order.findOne({ _id: id, shop_owner_id });
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.status !== 'pending') return res.status(400).json({ success: false, message: 'Only pending orders can be cancelled' });

    order.status = 'rejected';
    await order.save();

    res.json({ success: true, message: 'Order cancelled successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Update Order Items (Admin)
const updateOrderItems = async (req, res) => {
  try {
    const { id } = req.params;
    const { items } = req.body;

    if (!Array.isArray(items)) {
      return res.status(400).json({ success: false, message: 'Invalid items array' });
    }

    const order = await Order.findById(id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });

    let newTotalAmount = 0;
    const newItems = [];

    for (const item of items) {
      const qty = parseInt(item.quantity) || 0;
      if (qty <= 0) continue;

      const stockItem = await Stock.findById(item.stock_id);
      const price = parseFloat(item.price_per_unit) || stockItem?.distributor_price || stockItem?.mrp || 0;
      const totalPrice = price * qty;
      newTotalAmount += totalPrice;

      newItems.push({
        stock_id: item.stock_id,
        model_name: stockItem?.model_name || item.model_name || 'Stock Item',
        brand_name: stockItem?.brand_name || item.brand_name || '',
        image_url: stockItem?.image_url || item.image_url || '',
        quantity: qty,
        price_per_unit: price,
        total_price: totalPrice
      });
    }

    order.items = newItems;
    order.total_amount = newTotalAmount;
    await order.save();

    res.json({ success: true, message: 'Order items updated successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

// Get Dashboard Analytics (Admin)
const getDashboard = async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const pendingOrders = await Order.countDocuments({ status: 'pending' });
    const approvedOrders = await Order.countDocuments({ status: 'approved' });
    const totalShops = await ShopOwner.countDocuments({ is_active: true });

    const lowStockItems = await Stock.countDocuments({
      is_active: true,
      $expr: { $lte: ['$quantity', '$low_stock_threshold'] }
    });

    const revenueResult = await Order.aggregate([
      { $match: { status: 'approved' } },
      { $group: { _id: null, total: { $sum: '$total_amount' } } }
    ]);
    const totalRevenue = revenueResult[0]?.total || 0;

    const recentOrders = await Order.find().sort({ createdAt: -1 }).limit(5);
    const shops = await ShopOwner.find({ is_active: true }).sort({ createdAt: -1 });

    const brandStatsRaw = await Stock.aggregate([
      { $match: { is_active: true } },
      {
        $group: {
          _id: '$brand_name',
          total_stock: { $sum: '$quantity' },
          products: { $sum: 1 }
        }
      }
    ]);

    const brandStats = brandStatsRaw.map(b => ({
      name: b._id || 'General',
      total_stock: b.total_stock,
      products: b.products
    }));

    res.json({
      success: true,
      data: {
        totalOrders,
        pendingOrders,
        approvedOrders,
        totalShops,
        lowStockItems,
        totalRevenue,
        recentOrders: recentOrders.map(o => ({
          id: o._id.toString(),
          order_number: o.order_number,
          display_id: o.order_number ? `${o.order_number}` : o._id.toString().slice(-4).toUpperCase(),
          shop_name: o.shop_name,
          total_amount: o.total_amount,
          status: o.status,
          created_at: o.createdAt
        })),
        shops: shops.map(s => ({
          id: s._id.toString(),
          shop_name: s.shop_name,
          owner_name: s.owner_name,
          shop_location: s.shop_location,
          phone: s.phone,
          email: s.email,
          created_at: s.createdAt
        })),
        brandStats
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error', error: err.message });
  }
};

module.exports = { placeOrder, getMyOrders, getAllOrders, updateOrderStatus, cancelOrder, updateOrderItems, getDashboard };

const Product = require('../models/Product');
const User = require('../models/User');
const Order = require('../models/Order');

// @desc    Get admin dashboard summary metrics
// @route   GET /api/admin/dashboard
// @access  Private/Admin
const getDashboardStats = async (_req, res, next) => {
  try {
    const [
      totalProducts,
      totalCustomers,
      totalOrders,
      salesAgg,
      recentOrders,
      lowStockProducts,
      statusCountsAgg,
    ] = await Promise.all([
      Product.countDocuments(),
      User.countDocuments({ role: 'customer' }),
      Order.countDocuments(),
      Order.aggregate([
        { $match: { status: { $ne: 'Cancelled' } } },
        { $group: { _id: null, totalSales: { $sum: '$totalAmount' } } },
      ]),
      Order.find()
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .limit(6),
      Product.find({ stock: { $lte: 5 } })
        .sort({ stock: 1, name: 1 })
        .limit(10),
      Order.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
    ]);

    const totalSales = salesAgg.length > 0 ? Number(salesAgg[0].totalSales.toFixed(2)) : 0;
    const statusBreakdown = {};
    Order.ORDER_STATUSES.forEach((s) => {
      statusBreakdown[s] = 0;
    });
    statusCountsAgg.forEach((entry) => {
      statusBreakdown[entry._id] = entry.count;
    });

    res.json({
      stats: {
        totalProducts,
        totalCustomers,
        totalOrders,
        totalSales,
      },
      statusBreakdown,
      recentOrders,
      lowStockProducts,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders for admin management
// @route   GET /api/admin/orders
// @access  Private/Admin
const getAllOrders = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const query = {};

    if (status && status !== 'All') {
      query.status = status;
    }

    if (search && String(search).trim()) {
      const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      query.$or = [
        { orderId: regex },
        { 'shippingAddress.fullName': regex },
        { 'shippingAddress.phone': regex },
        { 'shippingAddress.city': regex },
      ];
    }

    const orders = await Order.find(query)
      .populate('user', 'name email')
      .sort({ createdAt: -1 });

    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (Admin)
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res, next) => {
  try {
    const { status, note } = req.body;

    if (!Order.ORDER_STATUSES.includes(status)) {
      return res.status(400).json({
        message: 'Invalid order status. Allowed: ' + Order.ORDER_STATUSES.join(', '),
      });
    }

    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    const previousStatus = order.status;
    if (previousStatus === status) {
      return res.json({ message: `Order is already marked as ${status}`, order });
    }

    // Restore stock when moving from active status -> Cancelled
    if (previousStatus !== 'Cancelled' && status === 'Cancelled') {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, { $inc: { stock: item.quantity } });
      }
    }

    // Re-deduct stock if moving out of Cancelled -> active status
    if (previousStatus === 'Cancelled' && status !== 'Cancelled') {
      for (const item of order.items) {
        const product = await Product.findById(item.product);
        if (!product || product.stock < item.quantity) {
          return res.status(400).json({
            message: `Cannot reactivate order: insufficient stock for ${item.name}`,
          });
        }
      }
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
      }
    }

    order.status = status;
    order.statusHistory.push({
      status,
      updatedAt: new Date(),
      note: note ? String(note).trim() : `Status updated to ${status} by admin`,
    });

    await order.save();

    res.json({
      message: `Order ${order.orderId} updated to ${status}`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getAllOrders,
  updateOrderStatus,
};

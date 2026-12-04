const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const generateOrderNumber = require('../utils/generateOrderNumber');

// @desc    Place a new order (Cash on Delivery)
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res, next) => {
  const decrementedItems = [];

  try {
    const { shippingAddress, paymentMethod = 'Cash on Delivery', items: requestedItems } = req.body;

    if (
      !shippingAddress ||
      !shippingAddress.fullName ||
      !shippingAddress.phone ||
      !shippingAddress.address ||
      !shippingAddress.city
    ) {
      return res.status(400).json({
        message: 'Full name, phone number, delivery address, and city are required',
      });
    }

    if (paymentMethod !== 'Cash on Delivery') {
      return res.status(400).json({
        message: 'Only Cash on Delivery is currently supported',
      });
    }

    const user = await User.findById(req.user._id);
    const sourceItems =
      Array.isArray(requestedItems) && requestedItems.length > 0
        ? requestedItems.map((i) => ({ product: i.productId || i.product, quantity: parseInt(i.quantity, 10) }))
        : user.cart.map((i) => ({ product: i.product, quantity: i.quantity }));

    if (!sourceItems || sourceItems.length === 0) {
      return res.status(400).json({ message: 'Your shopping cart is empty' });
    }

    // Aggregate quantities by product ID in case duplicate rows were passed
    const qtyByProduct = new Map();
    for (const item of sourceItems) {
      if (!item.product || Number.isNaN(item.quantity) || item.quantity < 1) {
        return res.status(400).json({ message: 'Invalid order item quantity' });
      }
      const key = item.product.toString();
      qtyByProduct.set(key, (qtyByProduct.get(key) || 0) + item.quantity);
    }

    // Pre-validate products & stock
    const verifiedProducts = [];
    for (const [productId, quantity] of qtyByProduct.entries()) {
      const product = await Product.findById(productId);
      if (!product) {
        return res.status(404).json({ message: 'One of the selected products no longer exists' });
      }
      if (product.stock < quantity) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}. Available: ${product.stock}, requested: ${quantity}`,
        });
      }
      verifiedProducts.push({ product, quantity });
    }

    // Atomically decrement stock with rollback protection if concurrent request conflicts
    const orderItems = [];
    for (const { product, quantity } of verifiedProducts) {
      const updated = await Product.findOneAndUpdate(
        { _id: product._id, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { new: true }
      );

      if (!updated) {
        // Rollback already decremented items
        for (const prev of decrementedItems) {
          await Product.findByIdAndUpdate(prev.productId, { $inc: { stock: prev.quantity } });
        }
        return res.status(400).json({
          message: `Insufficient stock for ${product.name}. Please review your cart and try again`,
        });
      }

      decrementedItems.push({ productId: product._id, quantity });
      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity,
      });
    }

    const subtotal = Number(
      orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
    );
    const shippingFee = subtotal >= 999 ? 0 : 99;
    const tax = 0;
    const totalAmount = Number((subtotal + shippingFee + tax).toFixed(2));

    let orderId = generateOrderNumber();
    while (await Order.exists({ orderId })) {
      orderId = generateOrderNumber();
    }

    const order = await Order.create({
      orderId,
      user: req.user._id,
      items: orderItems,
      shippingAddress: {
        fullName: String(shippingAddress.fullName).trim(),
        phone: String(shippingAddress.phone).trim(),
        address: String(shippingAddress.address).trim(),
        city: String(shippingAddress.city).trim(),
        postalCode: shippingAddress.postalCode ? String(shippingAddress.postalCode).trim() : '',
        notes: shippingAddress.notes ? String(shippingAddress.notes).trim() : '',
      },
      paymentMethod: 'Cash on Delivery',
      subtotal,
      shippingFee,
      tax,
      totalAmount,
      status: 'Pending',
      statusHistory: [
        {
          status: 'Pending',
          updatedAt: new Date(),
          note: 'Order placed with Cash on Delivery',
        },
      ],
    });

    // Clear user's cart after successful order
    user.cart = [];
    await user.save();

    res.status(201).json({
      message: 'Order placed successfully',
      order,
    });
  } catch (error) {
    // Rollback stock if order save failed after decrementing
    for (const prev of decrementedItems) {
      await Product.findByIdAndUpdate(prev.productId, { $inc: { stock: prev.quantity } }).catch(() => {});
    }
    next(error);
  }
};

// @desc    Get logged-in customer's orders
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by Mongo _id or orderId string
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const query = id.startsWith('TW-') ? { orderId: id } : { _id: id };

    const order = await Order.findOne(query).populate('user', 'name email phone');
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }

    if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this order' });
    }

    res.json({ order });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
};

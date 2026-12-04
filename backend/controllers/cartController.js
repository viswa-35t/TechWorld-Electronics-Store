const User = require('../models/User');
const Product = require('../models/Product');

const buildCartResponse = async (userId) => {
  const user = await User.findById(userId).populate(
    'cart.product',
    'name brand category image price originalPrice stock'
  );

  if (!user) {
    return { items: [], subtotal: 0, itemCount: 0 };
  }

  // Remove stale cart entries where product no longer exists
  const validItems = user.cart.filter((entry) => entry.product !== null);
  if (validItems.length !== user.cart.length) {
    user.cart = validItems.map((entry) => ({
      product: entry.product._id,
      quantity: entry.quantity,
    }));
    await user.save();
  }

  const items = validItems.map((entry) => {
    const product = entry.product;
    const clampedQty = Math.min(entry.quantity, Math.max(0, product.stock));
    return {
      product: {
        _id: product._id,
        name: product.name,
        brand: product.brand,
        category: product.category,
        image: product.image,
        price: product.price,
        originalPrice: product.originalPrice,
        stock: product.stock,
      },
      quantity: entry.quantity,
      lineTotal: Number((product.price * entry.quantity).toFixed(2)),
      exceedsStock: entry.quantity > product.stock,
      availableStock: product.stock,
      clampedQuantity: clampedQty,
    };
  });

  const subtotal = Number(items.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2));
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return { items, subtotal, itemCount };
};

// @desc    Get logged-in user's cart
// @route   GET /api/cart
// @access  Private
const getCart = async (req, res, next) => {
  try {
    const cart = await buildCartResponse(req.user._id);
    res.json(cart);
  } catch (error) {
    next(error);
  }
};

// @desc    Add product to cart
// @route   POST /api/cart
// @access  Private
const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const qty = parseInt(quantity, 10);

    if (!productId || Number.isNaN(qty) || qty < 1) {
      return res.status(400).json({ message: 'Valid productId and quantity (>= 1) are required' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    if (product.stock < 1) {
      return res.status(400).json({ message: `${product.name} is currently out of stock` });
    }

    const user = await User.findById(req.user._id);
    const existingItem = user.cart.find((item) => item.product.toString() === productId);
    const newQuantity = existingItem ? existingItem.quantity + qty : qty;

    if (newQuantity > product.stock) {
      return res.status(400).json({
        message: `Only ${product.stock} unit(s) of ${product.name} available in stock`,
      });
    }

    if (existingItem) {
      existingItem.quantity = newQuantity;
    } else {
      user.cart.push({ product: productId, quantity: qty });
    }

    await user.save();
    const cart = await buildCartResponse(req.user._id);

    res.json({
      message: `${product.name} added to cart`,
      ...cart,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update cart item quantity
// @route   PUT /api/cart/:productId
// @access  Private
const updateCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const qty = parseInt(req.body.quantity, 10);

    if (Number.isNaN(qty)) {
      return res.status(400).json({ message: 'Quantity must be a valid number' });
    }

    const user = await User.findById(req.user._id);
    const itemIndex = user.cart.findIndex((item) => item.product.toString() === productId);

    if (itemIndex === -1) {
      return res.status(404).json({ message: 'Item not found in cart' });
    }

    if (qty <= 0) {
      user.cart.splice(itemIndex, 1);
      await user.save();
      const cart = await buildCartResponse(req.user._id);
      return res.json({ message: 'Item removed from cart', ...cart });
    }

    const product = await Product.findById(productId);
    if (!product) {
      user.cart.splice(itemIndex, 1);
      await user.save();
      return res.status(404).json({ message: 'Product no longer exists' });
    }

    if (qty > product.stock) {
      return res.status(400).json({
        message: `Cannot set quantity to ${qty}. Only ${product.stock} unit(s) available`,
      });
    }

    user.cart[itemIndex].quantity = qty;
    await user.save();

    const cart = await buildCartResponse(req.user._id);
    res.json({ message: 'Cart updated', ...cart });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove product from cart
// @route   DELETE /api/cart/:productId
// @access  Private
const removeCartItem = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user._id);

    user.cart = user.cart.filter((item) => item.product.toString() !== productId);
    await user.save();

    const cart = await buildCartResponse(req.user._id);
    res.json({ message: 'Item removed from cart', ...cart });
  } catch (error) {
    next(error);
  }
};

// @desc    Merge guest cart items into logged-in user's cart
// @route   POST /api/cart/sync
// @access  Private
const syncCart = async (req, res, next) => {
  try {
    const { items = [] } = req.body;
    const user = await User.findById(req.user._id);

    if (Array.isArray(items) && items.length > 0) {
      for (const incoming of items) {
        if (!incoming.productId || !incoming.quantity || incoming.quantity < 1) continue;
        const product = await Product.findById(incoming.productId);
        if (!product || product.stock < 1) continue;

        const existing = user.cart.find((c) => c.product.toString() === incoming.productId);
        const combinedQty = (existing ? existing.quantity : 0) + parseInt(incoming.quantity, 10);
        const cappedQty = Math.min(combinedQty, product.stock);

        if (existing) {
          existing.quantity = cappedQty;
        } else {
          user.cart.push({ product: product._id, quantity: cappedQty });
        }
      }
      await user.save();
    }

    const cart = await buildCartResponse(req.user._id);
    res.json(cart);
  } catch (error) {
    next(error);
  }
};

// @desc    Clear cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = async (req, res, next) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { $set: { cart: [] } });
    res.json({ message: 'Cart cleared', items: [], subtotal: 0, itemCount: 0 });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  syncCart,
  clearCart,
};

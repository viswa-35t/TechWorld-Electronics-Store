const Review = require('../models/Review');
const Product = require('../models/Product');

// @desc    Get all customer reviews across products (supports filtering)
// @route   GET /api/reviews
// @access  Public
const getAllReviews = async (req, res, next) => {
  try {
    const { rating, productId, category, limit = 50 } = req.query;
    const query = {};

    if (rating) {
      query.rating = Number(rating);
    }
    if (productId) {
      query.product = productId;
    }

    let reviews = await Review.find(query)
      .populate('product', 'name brand category image price averageRating reviewCount')
      .sort({ createdAt: -1 })
      .limit(Math.min(100, parseInt(limit, 10) || 50));

    // Filter out reviews whose product was removed or doesn't match category filter
    reviews = reviews.filter((r) => {
      if (!r.product) return false;
      if (category && category !== 'All' && r.product.category !== category) return false;
      return true;
    });

    const totalReviews = reviews.length;
    const avgStoreRating =
      totalReviews > 0
        ? Math.round((reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews) * 10) / 10
        : 0;

    res.json({
      reviews,
      summary: {
        totalReviews,
        averageRating: avgStoreRating,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a single product
// @route   GET /api/reviews/product/:productId
// @access  Public
const getProductReviews = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const reviews = await Review.find({ product: productId }).sort({ createdAt: -1 });

    const breakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => {
      breakdown[r.rating] = (breakdown[r.rating] || 0) + 1;
    });

    res.json({
      reviews,
      averageRating: product.averageRating,
      reviewCount: product.reviewCount,
      breakdown,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a review for a product
// @route   POST /api/reviews
// @access  Private (authenticated users)
const createReview = async (req, res, next) => {
  try {
    const { productId, rating, title, comment } = req.body;

    if (!productId || !rating || !title || !comment) {
      return res.status(400).json({ message: 'Product, rating, title, and comment are required' });
    }

    const numericRating = Number(rating);
    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating must be a whole number between 1 and 5' });
    }

    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const existingReview = await Review.findOne({
      product: productId,
      user: req.user._id,
    });

    if (existingReview) {
      return res.status(409).json({
        message: 'You have already submitted a review for this product',
      });
    }

    const review = await Review.create({
      product: productId,
      user: req.user._id,
      userName: req.user.name,
      rating: numericRating,
      title: String(title).trim(),
      comment: String(comment).trim(),
    });

    await Review.calcAverageRatings(productId);
    const updatedProduct = await Product.findById(productId);

    res.status(201).json({
      message: 'Review submitted successfully',
      review,
      averageRating: updatedProduct.averageRating,
      reviewCount: updatedProduct.reviewCount,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'You have already submitted a review for this product',
      });
    }
    next(error);
  }
};

// @desc    Delete a review (owner or admin)
// @route   DELETE /api/reviews/:id
// @access  Private
const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    if (review.user.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'You are not authorized to delete this review' });
    }

    const productId = review.product;
    await Review.deleteOne({ _id: review._id });
    await Review.calcAverageRatings(productId);

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAllReviews,
  getProductReviews,
  createReview,
  deleteReview,
};

const mongoose = require('mongoose');
const Product = require('../models/Product');
const Review = require('../models/Review');
const User = require('../models/User');
const { searchAndRankProducts } = require('../utils/searchProducts');

// @desc    Get all products with universal search, filtering, sorting, and pagination
// @route   GET /api/products
// @access  Public
const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      brand,
      minPrice,
      maxPrice,
      inStock,
      featured,
      sort,
      page = 1,
      limit = 12,
    } = req.query;

    const query = {};

    if (category && category !== 'All') {
      query.category = category;
    }

    if (brand && brand !== 'All') {
      query.brand = new RegExp(`^${String(brand).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      query.price = {};
      if (minPrice !== undefined && minPrice !== '') {
        query.price.$gte = Number(minPrice);
      }
      if (maxPrice !== undefined && maxPrice !== '') {
        query.price.$lte = Number(maxPrice);
      }
    }

    if (inStock === 'true') {
      query.stock = { $gt: 0 };
    }

    if (featured === 'true') {
      query.featured = true;
    }

    const sortOptions = {
      newest: { createdAt: -1 },
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      rating: { averageRating: -1, reviewCount: -1 },
      name: { name: 1 },
    };

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(250, Math.max(1, parseInt(limit, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const hasSearch = Boolean(search && String(search).trim());
    const effectiveSort = sort || (hasSearch ? 'relevance' : 'newest');

    const brandsPromise = Product.distinct('brand');

    if (hasSearch) {
      // Load filtered candidates and apply multi-token + synonym + fuzzy universal search
      const candidates = await Product.find(query);
      const ranked = searchAndRankProducts(candidates, String(search).trim());

      let orderedProducts = ranked.map((entry) => entry.product);

      if (effectiveSort === 'price-asc') {
        orderedProducts = [...orderedProducts].sort((a, b) => a.price - b.price);
      } else if (effectiveSort === 'price-desc') {
        orderedProducts = [...orderedProducts].sort((a, b) => b.price - a.price);
      } else if (effectiveSort === 'rating') {
        orderedProducts = [...orderedProducts].sort(
          (a, b) => b.averageRating - a.averageRating || b.reviewCount - a.reviewCount
        );
      } else if (effectiveSort === 'name') {
        orderedProducts = [...orderedProducts].sort((a, b) => a.name.localeCompare(b.name));
      } else if (effectiveSort === 'newest') {
        orderedProducts = [...orderedProducts].sort((a, b) => b.createdAt - a.createdAt);
      }

      const total = orderedProducts.length;
      const products = orderedProducts.slice(skip, skip + limitNum);
      const brands = await brandsPromise;

      return res.json({
        products,
        brands: brands.sort((a, b) => a.localeCompare(b)),
        categories: Product.CATEGORIES,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          pages: Math.ceil(total / limitNum) || 1,
        },
      });
    }

    const [products, total, brands] = await Promise.all([
      Product.find(query)
        .sort(sortOptions[effectiveSort] || sortOptions.newest)
        .skip(skip)
        .limit(limitNum),
      Product.countDocuments(query),
      brandsPromise,
    ]);

    res.json({
      products,
      brands: brands.sort((a, b) => a.localeCompare(b)),
      categories: Product.CATEGORIES,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single product by ID
// @route   GET /api/products/:id
// @access  Public
const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }
    res.json({ product });
  } catch (error) {
    next(error);
  }
};

// @desc    Compare 2 to 4 products side by side
// @route   GET /api/products/compare?ids=id1,id2,...
// @access  Public
const compareProducts = async (req, res, next) => {
  try {
    const rawIds = req.query.ids
      ? String(req.query.ids)
          .split(',')
          .map((id) => id.trim())
          .filter(Boolean)
      : [];
    const uniqueIds = [...new Set(rawIds)];

    if (uniqueIds.length < 2) {
      return res.status(400).json({ message: 'Select at least 2 distinct products to compare' });
    }
    if (uniqueIds.length > 4) {
      return res.status(400).json({ message: 'You can compare up to 4 products at a time' });
    }

    const invalidId = uniqueIds.find((id) => !mongoose.Types.ObjectId.isValid(id));
    if (invalidId) {
      return res.status(400).json({ message: `Invalid product ID: ${invalidId}` });
    }

    const foundProducts = await Product.find({ _id: { $in: uniqueIds } });
    const productMap = new Map(foundProducts.map((p) => [p._id.toString(), p.toJSON()]));
    const products = uniqueIds.map((id) => productMap.get(id)).filter(Boolean);

    if (products.length < 2) {
      return res.status(404).json({ message: 'One or more selected products were not found' });
    }

    const specKeysSet = new Set();
    products.forEach((product) => {
      const specs = product.specifications || {};
      Object.keys(specs).forEach((key) => specKeysSet.add(key));
    });

    const specComparison = Array.from(specKeysSet).map((key) => {
      const values = products.map((p) =>
        p.specifications && p.specifications[key] ? String(p.specifications[key]) : '—'
      );
      const uniqueValues = new Set(values);
      return {
        key,
        values,
        hasDifference: uniqueValues.size > 1,
      };
    });

    res.json({
      products,
      specComparison,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new product
// @route   POST /api/products
// @access  Private/Admin
const createProduct = async (req, res, next) => {
  try {
    const {
      name,
      brand,
      category,
      image,
      price,
      originalPrice,
      description,
      stock,
      specifications,
      featured,
    } = req.body;

    if (!name || !brand || !category || !image || price === undefined || !description) {
      return res.status(400).json({
        message: 'Name, brand, category, image, price, and description are required',
      });
    }

    if (Number(price) < 0) {
      return res.status(400).json({ message: 'Price cannot be negative' });
    }

    if (
      originalPrice !== undefined &&
      originalPrice !== null &&
      originalPrice !== '' &&
      Number(originalPrice) < Number(price)
    ) {
      return res
        .status(400)
        .json({ message: 'Original price must be greater than or equal to current price' });
    }

    const product = await Product.create({
      name: String(name).trim(),
      brand: String(brand).trim(),
      category,
      image: String(image).trim(),
      price: Number(price),
      originalPrice:
        originalPrice !== undefined && originalPrice !== null && originalPrice !== ''
          ? Number(originalPrice)
          : null,
      description: String(description).trim(),
      stock: stock !== undefined ? Math.max(0, parseInt(stock, 10) || 0) : 0,
      specifications: specifications && typeof specifications === 'object' ? specifications : {},
      featured: Boolean(featured),
    });

    res.status(201).json({
      message: 'Product created successfully',
      product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update an existing product
// @route   PUT /api/products/:id
// @access  Private/Admin
const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const {
      name,
      brand,
      category,
      image,
      price,
      originalPrice,
      description,
      stock,
      specifications,
      featured,
    } = req.body;

    if (name !== undefined) product.name = String(name).trim();
    if (brand !== undefined) product.brand = String(brand).trim();
    if (category !== undefined) product.category = category;
    if (image !== undefined) product.image = String(image).trim();
    if (price !== undefined) {
      if (Number(price) < 0) {
        return res.status(400).json({ message: 'Price cannot be negative' });
      }
      product.price = Number(price);
    }
    if (originalPrice !== undefined) {
      if (originalPrice === null || originalPrice === '') {
        product.originalPrice = null;
      } else {
        if (Number(originalPrice) < product.price) {
          return res
            .status(400)
            .json({ message: 'Original price must be greater than or equal to current price' });
        }
        product.originalPrice = Number(originalPrice);
      }
    }
    if (description !== undefined) product.description = String(description).trim();
    if (stock !== undefined) {
      const parsedStock = parseInt(stock, 10);
      if (Number.isNaN(parsedStock) || parsedStock < 0) {
        return res.status(400).json({ message: 'Stock must be a non-negative integer' });
      }
      product.stock = parsedStock;
    }
    if (specifications !== undefined && typeof specifications === 'object') {
      product.specifications = specifications;
    }
    if (featured !== undefined) product.featured = Boolean(featured);

    await product.save();

    res.json({
      message: 'Product updated successfully',
      product,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    await Promise.all([
      Product.deleteOne({ _id: product._id }),
      Review.deleteMany({ product: product._id }),
      User.updateMany({}, { $pull: { cart: { product: product._id } } }),
    ]);

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProducts,
  getProductById,
  compareProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};

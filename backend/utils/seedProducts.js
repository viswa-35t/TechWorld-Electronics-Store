const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const Product = require('../models/Product');
const User = require('../models/User');
const Review = require('../models/Review');
const catalogProducts = require('../data/catalogProducts');

dotenv.config();

const seedProducts = async () => {
  try {
    await connectDB();

    // Non-destructively migrate any remaining legacy category names on existing products
    await Product.updateMany({ category: 'Headphones' }, { $set: { category: 'Headphones and Earbuds' } });
    await Product.updateMany(
      { category: 'Accessories', name: /ssd|hdd|drive|pendrive|storage/i },
      { $set: { category: 'Storage Devices' } }
    );
    await Product.updateMany(
      { category: 'Accessories' },
      { $set: { category: 'Power Banks and Chargers' } }
    );

    let insertedCount = 0;
    let updatedCount = 0;
    const productIdsByName = {};

    for (const item of catalogProducts) {
      const existing = await Product.findOne({ name: item.name });
      if (existing) {
        existing.brand = item.brand;
        existing.category = item.category;
        existing.image = item.image;
        existing.price = item.price;
        existing.originalPrice = item.originalPrice;
        existing.description = item.description;
        existing.featured = item.featured;
        existing.specifications = item.specifications;
        await existing.save();
        productIdsByName[item.name] = existing._id;
        updatedCount += 1;
      } else {
        const created = await Product.create(item);
        productIdsByName[item.name] = created._id;
        insertedCount += 1;
      }
    }

    const totalProductsInDb = await Product.countDocuments();
    console.log(
      `Catalog sync complete: ${catalogProducts.length} curated items (${insertedCount} newly added, ${updatedCount} updated). Total products in MongoDB: ${totalProductsInDb}`
    );

    // Non-destructive sample customer reviews (never touches existing users or orders)
    const sampleReviewers = [
      {
        name: 'Aarav Mehta',
        email: 'aarav.mehta@example.in',
        password: 'SampleCustomerPass123!',
        role: 'customer',
      },
      {
        name: 'Priya Sharma',
        email: 'priya.sharma@example.com',
        password: 'SampleCustomerPass123!',
        role: 'customer',
      },
    ];

    const reviewerDocs = [];
    for (const reviewer of sampleReviewers) {
      let user = await User.findOne({ email: reviewer.email });
      if (!user) {
        user = await User.create(reviewer);
      }
      reviewerDocs.push(user);
    }

    const findProductId = async (regex) => {
      const found = await Product.findOne({ name: regex }).select('_id');
      return found ? found._id : null;
    };

    const sampleReviews = [
      {
        pattern: /Apple iPhone 17 Pro/i,
        userIndex: 0,
        rating: 5,
        title: 'Stunning display and incredible camera quality',
        comment:
          'Upgraded after 3 years and the battery endurance plus telephoto shots are genuinely impressive. Cash on Delivery arrived on schedule.',
      },
      {
        pattern: /OnePlus 13 5G/i,
        userIndex: 1,
        rating: 5,
        title: 'Blazing charging and silky OxygenOS',
        comment:
          'Fast charging takes minutes and the Hasselblad portrait mode looks crisp even in indoor lighting.',
      },
      {
        pattern: /Apple.*MacBook Air 13/i,
        userIndex: 0,
        rating: 5,
        title: 'Silent daily workhorse for coding and travel',
        comment:
          'Runs VS Code, Docker, and browser tabs effortlessly with zero fan noise and easily clears a full workday away from the charger.',
      },
      {
        pattern: /Sony WH-1000XM5/i,
        userIndex: 1,
        rating: 5,
        title: 'Unmatched ANC for flights and busy offices',
        comment:
          'Multipoint connection between my MacBook and phone works seamlessly, and ear cushions stay comfortable for hours.',
      },
      {
        pattern: /JBL Tune 770NC/i,
        userIndex: 0,
        rating: 4,
        title: 'Great value ANC and marathon battery life',
        comment:
          '70-hour battery is no joke — charged it once two weeks ago and still going strong. Punchy JBL bass.',
      },
      {
        pattern: /Xiaomi Power Bank 20000/i,
        userIndex: 1,
        rating: 5,
        title: 'Essential travel companion',
        comment:
          'Fast charges my phone and tablet together cleanly without getting warm. Solid matte build.',
      },
    ];

    let reviewsAdded = 0;
    const touchedProducts = new Set();

    for (const rev of sampleReviews) {
      const productId = await findProductId(rev.pattern);
      const reviewer = reviewerDocs[rev.userIndex];
      if (!productId || !reviewer) continue;

      const exists = await Review.findOne({ product: productId, user: reviewer._id });
      if (!exists) {
        await Review.create({
          product: productId,
          user: reviewer._id,
          userName: reviewer.name,
          rating: rev.rating,
          title: rev.title,
          comment: rev.comment,
        });
        reviewsAdded += 1;
        touchedProducts.add(productId.toString());
      }
    }

    for (const productId of touchedProducts) {
      await Review.calcAverageRatings(productId);
    }

    console.log(`Sample reviews verified (${reviewsAdded} newly added).`);
  } catch (error) {
    console.error('Product seed failed:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
};

seedProducts();

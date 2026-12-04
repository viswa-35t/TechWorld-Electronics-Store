const dotenv = require('dotenv');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

dotenv.config();

const seedAdmin = async () => {
  const name = process.env.ADMIN_NAME || 'TechWorld Admin';
  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) {
    console.error('Error: ADMIN_EMAIL and ADMIN_PASSWORD must be set in backend/.env');
    process.exit(1);
  }

  if (password.length < 8) {
    console.error('Error: ADMIN_PASSWORD must be at least 8 characters long for security');
    process.exit(1);
  }

  try {
    await connectDB();

    const normalizedEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });

    if (existing) {
      console.log(`Admin account already exists for ${normalizedEmail} (role: ${existing.role}). No changes made.`);
    } else {
      await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password,
        role: 'admin',
      });
      console.log(`Admin account created successfully for ${normalizedEmail}`);
    }
  } catch (error) {
    console.error('Admin seed failed:', error.message);
    process.exit(1);
  } finally {
    await mongoose.connection.close();
  }
};

seedAdmin();

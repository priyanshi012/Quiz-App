const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./model/User');
require('dotenv').config();

const seedAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/authdb');
    console.log('Connected to MongoDB');

    const adminEmail = 'sid@quizapp.com';
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (existingAdmin) {
      console.log('Admin user already exists!');
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('admin123', salt);

    const adminUser = new User({
      name: 'System Admin',
      email: adminEmail,
      passwordHash: passwordHash,
      role: 'admin',
      isActive: true
    });

    await adminUser.save();
    console.log('Admin user seeded successfully!');
    console.log('Email: sid@quizapp.com');
    console.log('Password: admin123');
    
    process.exit(0);
  } catch (error) {
    console.error('Error seeding admin user:', error);
    process.exit(1);
  }
};

seedAdmin();

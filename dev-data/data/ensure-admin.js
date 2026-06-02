const mongoose = require('mongoose');
const dotenv = require('dotenv');
const User = require('../../models/userModel');

dotenv.config({ path: './config.env' });

const DB = 'mongodb://localhost:27017/tour-app';
// const DB = process.env.DATABASE.replace(
//   '<PASSWORD>',
//   process.env.DATABASE_PASSWORD
// );

const adminConfig = {
  username: process.env.ADMIN_USERNAME || 'TravelEaseAdmin',
  email: process.env.ADMIN_EMAIL || 'admin@travelease.local',
  password: process.env.ADMIN_PASSWORD || 'Admin@12345',
  photo: process.env.ADMIN_PHOTO || 'default.jpg',
};

const ensureAdmin = async () => {
  try {
    await mongoose.connect(DB);
    let adminUser = await User.findOne({ email: adminConfig.email }).select(
      '+password'
    );

    if (!adminUser) {
      adminUser = await User.create({
        username: adminConfig.username,
        email: adminConfig.email,
        password: adminConfig.password,
        passwordConfirm: adminConfig.password,
        role: 'admin',
        photo: adminConfig.photo,
      });

      console.log('Admin user created successfully.');
    } else {
      adminUser.username = adminConfig.username;
      adminUser.email = adminConfig.email;
      adminUser.role = 'admin';
      adminUser.photo = adminConfig.photo;
      adminUser.active = true;
      adminUser.password = adminConfig.password;
      adminUser.passwordConfirm = adminConfig.password;

      await adminUser.save();
      console.log('Admin user updated successfully.');
    }

    console.log(`Email: ${adminConfig.email}`);
    console.log(`Password: ${adminConfig.password}`);
  } catch (err) {
    console.error('Failed to ensure admin user:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

ensureAdmin();

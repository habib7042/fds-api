const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const AdminUser = require('../models/AdminUser');
const connectDB = require('../config/db');
const dotenv = require('dotenv');

dotenv.config({ path: './.env' });

connectDB();

const createAdmin = async (username, password, name) => {
  if (!username || !password || !name) {
    console.error('Please provide username, password, and name');
    process.exit(1);
  }

  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  try {
    const admin = await AdminUser.create({
      username,
      passwordHash,
      name,
    });
    console.log('Admin user created successfully:');
    console.log(admin);
  } catch (error) {
    console.error('Error creating admin user:', error.message);
  } finally {
    mongoose.connection.close();
  }
};

const [,, username, password, name] = process.argv;
createAdmin(username, password, name);

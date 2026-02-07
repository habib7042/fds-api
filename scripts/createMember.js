const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const MemberUser = require('../models/MemberUser');
const { normalizeBdPhone, validateBdPhone } = require('../utils/phoneUtils');
const connectDB = require('../config/db');
const dotenv = require('dotenv');

dotenv.config({ path: './.env' });

connectDB();

const createMember = async (name, phone, pin) => {
  if (!name || !phone || !pin) {
    console.error('Please provide name, phone, and PIN');
    process.exit(1);
  }

  const normalizedPhone = normalizeBdPhone(phone);
  if (!validateBdPhone(normalizedPhone)) {
    console.error('Invalid Bangladeshi phone number');
    process.exit(1);
  }

  if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
    console.error('PIN must be a 4-digit number');
    process.exit(1);
  }

  const salt = await bcrypt.genSalt(10);
  const pinHash = await bcrypt.hash(pin, salt);

  try {
    const member = await MemberUser.create({
      name,
      phone: normalizedPhone,
      pinHash,
    });
    console.log('Member user created successfully:');
    console.log(member);
  } catch (error) {
    if (error.code === 11000) { // Duplicate key error
        console.error('Error creating member user: Phone number already registered.');
    } else {
        console.error('Error creating member user:', error.message);
    }
  } finally {
    mongoose.connection.close();
  }
};

const [,, name, phone, pin] = process.argv;
createMember(name, phone, pin);

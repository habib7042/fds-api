const mongoose = require('mongoose');

const memberUserSchema = new mongoose.Schema({
  phone: {
    type: String,
    required: true,
    unique: true
  },
  pinHash: {
    type: String,
    required: true
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: false
  },
  dob: {
    type: Date,
    required: false
  },
  fatherName: {
    type: String,
    required: false
  },
  motherName: {
    type: String,
    required: false
  },
  status: {
    type: String,
    enum: ['active', 'blocked'],
    default: 'active'
  },
  failedAttempts: {
    type: Number,
    default: 0
  },
  lockUntil: {
    type: Date
  }
}, { timestamps: true });

module.exports = mongoose.model('MemberUser', memberUserSchema);

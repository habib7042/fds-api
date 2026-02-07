const mongoose = require('mongoose');

const depositSchema = new mongoose.Schema({
  memberId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'MemberUser',
    required: true,
  },
  month: {
    type: String, // YYYY-MM
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  createdByAdminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AdminUser',
    required: true,
  },
  note: {
    type: String,
    required: false,
  },
}, { timestamps: true });

depositSchema.index({ memberId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Deposit', depositSchema);

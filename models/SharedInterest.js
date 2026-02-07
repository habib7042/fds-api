const mongoose = require('mongoose');

const sharedInterestSchema = new mongoose.Schema({
  month: {
    type: String, // YYYY-MM
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  memberCount: {
    type: Number,
    required: true,
  },
  perMemberAmount: {
    type: Number,
    required: true,
  },
  eligibleMemberIds: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MemberUser',
    },
  ],
  createdByAdminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AdminUser',
    required: true,
  },
}, { timestamps: true });

sharedInterestSchema.index({ month: 1 }, { unique: true });

module.exports = mongoose.model('SharedInterest', sharedInterestSchema);

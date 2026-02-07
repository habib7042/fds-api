const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  shareToMembers: {
    type: Boolean,
    default: false,
  },
  memberCount: {
    type: Number,
    required: function() { return this.shareToMembers; }, // Required if shareToMembers is true
  },
  perMemberAmount: {
    type: Number,
    required: function() { return this.shareToMembers; }, // Required if shareToMembers is true
  },
  eligibleMemberIds: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MemberUser',
      required: function() { return this.shareToMembers; }, // Required if shareToMembers is true
    },
  ],
  createdByAdminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'AdminUser',
    required: true,
  },
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);

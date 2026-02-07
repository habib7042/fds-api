const Deposit = require('../models/Deposit');
const SharedInterest = require('../models/SharedInterest');
const Withdrawal = require('../models/Withdrawal');
const Expense = require('../models/Expense');
const MemberUser = require('../models/MemberUser');

// @desc    Add a deposit for a member
// @route   POST /api/fds/admin/members/:id/deposits
// @access  Private (Admin)
const addDeposit = async (req, res) => {
  const { month, amount, note } = req.body;
  const memberId = req.params.id;
  const createdByAdminId = req.user.id; // From protectAdmin middleware

  if (!month || !amount) {
    res.status(400).json({ message: 'Please include month and amount' });
    return;
  }

  // Validate month format YYYY-MM
  if (!/^\d{4}-\d{2}$/.test(month)) {
    res.status(400).json({ message: 'Month must be in YYYY-MM format' });
    return;
  }

  try {
    // Check if deposit already exists for the member for that month
    const existingDeposit = await Deposit.findOne({ memberId, month });
    if (existingDeposit) {
      res.status(400).json({ message: `Deposit for member ${memberId} for month ${month} already exists.` });
      return;
    }

    const deposit = await Deposit.create({
      memberId,
      month,
      amount,
      note,
      createdByAdminId,
    });

    res.status(201).json({
      ok: true,
      message: 'Deposit added successfully',
      deposit,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Record shared interest
// @route   POST /api/fds/admin/fund/shared-interest
// @access  Private (Admin)
const recordSharedInterest = async (req, res) => {
  const { month, amount } = req.body;
  const createdByAdminId = req.user.id; // From protectAdmin middleware

  if (!month || !amount) {
    res.status(400).json({ message: 'Please include month and amount' });
    return;
  }

  // Validate month format YYYY-MM
  if (!/^\d{4}-\d{2}$/.test(month)) {
    res.status(400).json({ message: 'Month must be in YYYY-MM format' });
    return;
  }

  try {
    // Check if shared interest already exists for the month
    const existingSharedInterest = await SharedInterest.findOne({ month });
    if (existingSharedInterest) {
      res.status(400).json({ message: `Shared Interest for month ${month} already exists.` });
      return;
    }

    // Find all active members
    const activeMembers = await MemberUser.find({ status: 'active' }).select('_id');
    const eligibleMemberIds = activeMembers.map(member => member._id);
    const memberCount = eligibleMemberIds.length;

    const perMemberAmount = memberCount > 0 ? amount / memberCount : 0;

    const sharedInterest = await SharedInterest.create({
      month,
      amount,
      memberCount,
      perMemberAmount,
      eligibleMemberIds,
      createdByAdminId,
    });

    res.status(201).json({
      ok: true,
      message: 'Shared Interest recorded successfully',
      sharedInterest,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a withdrawal for a member
// @route   POST /api/fds/admin/members/:id/withdrawals
// @access  Private (Admin)
const addWithdrawal = async (req, res) => {
  const { amount, date, note } = req.body;
  const memberId = req.params.id;
  const createdByAdminId = req.user.id;

  if (!amount || amount <= 0) {
    res.status(400).json({ message: 'Amount must be a positive number' });
    return;
  }

  try {
    const withdrawal = await Withdrawal.create({
      memberId,
      amount,
      date: date || new Date(),
      note,
      createdByAdminId,
    });

    res.status(201).json({
      ok: true,
      message: 'Withdrawal recorded successfully',
      withdrawal,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Record an expense
// @route   POST /api/fds/admin/fund/expenses
// @access  Private (Admin)
const recordExpense = async (req, res) => {
  const { title, amount, date, note, shareToMembers } = req.body;
  const createdByAdminId = req.user.id;

  if (!title || !amount || amount <= 0) {
    res.status(400).json({ message: 'Title and a positive amount are required' });
    return;
  }

  let memberCount = 0;
  let perMemberAmount = 0;
  let eligibleMemberIds = [];

  try {
    if (shareToMembers) {
      const activeMembers = await MemberUser.find({ status: 'active' }).select('_id');
      eligibleMemberIds = activeMembers.map(member => member._id);
      memberCount = eligibleMemberIds.length;
      perMemberAmount = memberCount > 0 ? amount / memberCount : 0;
    }

    const expense = await Expense.create({
      title,
      amount,
      date: date || new Date(),
      note,
      shareToMembers,
      memberCount: shareToMembers ? memberCount : undefined,
      perMemberAmount: shareToMembers ? perMemberAmount : undefined,
      eligibleMemberIds: shareToMembers ? eligibleMemberIds : undefined,
      createdByAdminId,
    });

    res.status(201).json({
      ok: true,
      message: 'Expense recorded successfully',
      expense,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get fund balance
// @route   GET /api/fds/admin/fund/balance
// @access  Private (Admin)
const getFundBalance = async (req, res) => {
  try {
    const depositsTotal = (await Deposit.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]))[0]?.total || 0;
    const sharedInterestTotal = (await SharedInterest.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]))[0]?.total || 0;
    const withdrawalsTotal = (await Withdrawal.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]))[0]?.total || 0;
    const expensesTotal = (await Expense.aggregate([{ $group: { _id: null, total: { $sum: '$amount' } } }]))[0]?.total || 0;

    const fundBalance = depositsTotal + sharedInterestTotal - withdrawalsTotal - expensesTotal;

    res.status(200).json({
      ok: true,
      totals: {
        depositsTotal,
        sharedInterestTotal,
        withdrawalsTotal,
        expensesTotal,
        fundBalance,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addDeposit,
  recordSharedInterest,
  addWithdrawal,
  recordExpense,
  getFundBalance,
};


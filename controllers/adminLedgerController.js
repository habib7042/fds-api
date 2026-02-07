const Deposit = require('../models/Deposit');
const SharedInterest = require('../models/SharedInterest');
const Withdrawal = require('../models/Withdrawal');
const Expense = require('../models/Expense');

const getLedgerAndSummary = async (memberId) => {
  const deposits = await Deposit.find({ memberId });
  const withdrawals = await Withdrawal.find({ memberId });
  const sharedInterests = await SharedInterest.find({ eligibleMemberIds: memberId });
  const sharedExpenses = await Expense.find({ eligibleMemberIds: memberId, shareToMembers: true });

  let ledger = [];

  deposits.forEach(d => {
    ledger.push({
      date: d.createdAt,
      type: 'deposit',
      label: `Deposit for ${d.month}`,
      credit: d.amount,
      debit: 0,
    });
  });

  withdrawals.forEach(w => {
    ledger.push({
      date: w.date,
      type: 'withdrawal',
      label: 'Withdrawal',
      credit: 0,
      debit: w.amount,
    });
  });

  sharedInterests.forEach(i => {
    ledger.push({
      date: i.createdAt,
      type: 'shared_interest',
      label: `Shared Interest for ${i.month}`,
      credit: i.perMemberAmount,
      debit: 0,
    });
  });

  sharedExpenses.forEach(e => {
    ledger.push({
      date: e.date,
      type: 'shared_expense',
      label: e.title,
      credit: 0,
      debit: e.perMemberAmount,
    });
  });
  
  // Sort ledger by date
  ledger.sort((a, b) => new Date(a.date) - new Date(b.date));

  // Calculate running balance
  let runningBalance = 0;
  ledger.forEach(entry => {
    runningBalance += entry.credit - entry.debit;
    entry.runningBalance = runningBalance;
  });
  
  const depositsTotal = deposits.reduce((sum, d) => sum + d.amount, 0);
  const sharedInterestTotal = sharedInterests.reduce((sum, i) => sum + i.perMemberAmount, 0);
  const withdrawalsTotal = withdrawals.reduce((sum, w) => sum + w.amount, 0);
  const sharedExpensesTotal = sharedExpenses.reduce((sum, e) => sum + e.perMemberAmount, 0);
  const memberBalance = depositsTotal + sharedInterestTotal - withdrawalsTotal - sharedExpensesTotal;

  const summary = {
    depositsTotal,
    sharedInterestTotal,
    withdrawalsTotal,
    sharedExpensesTotal,
    memberBalance,
  };

  return { summary, ledger };
};


// @desc    Get member summary
// @route   GET /api/fds/admin/members/:id/summary
// @access  Private (Admin)
const getMemberSummaryAdmin = async (req, res) => {
  try {
    const { summary } = await getLedgerAndSummary(req.params.id);
    res.status(200).json({ ok: true, summary });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get member ledger
// @route   GET /api/fds/admin/members/:id/ledger
// @access  Private (Admin)
const getMemberLedgerAdmin = async (req, res) => {
  try {
    const { ledger } = await getLedgerAndSummary(req.params.id);
    res.status(200).json({ ok: true, ledger });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMemberSummaryAdmin,
  getMemberLedgerAdmin,
  getLedgerAndSummary, // Export for use in memberLedgerController
};

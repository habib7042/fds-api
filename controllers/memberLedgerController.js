const { getLedgerAndSummary } = require('./adminLedgerController');

// @desc    Get my summary
// @route   GET /api/fds/member/me/summary
// @access  Private (Member)
const getMySummary = async (req, res) => {
  try {
    const { summary } = await getLedgerAndSummary(req.user.id);
    res.status(200).json({ ok: true, summary });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get my ledger
// @route   GET /api/fds/member/me/ledger
// @access  Private (Member)
const getMyLedger = async (req, res) => {
  try {
    const { ledger } = await getLedgerAndSummary(req.user.id);
    res.status(200).json({ ok: true, ledger });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMySummary,
  getMyLedger,
};

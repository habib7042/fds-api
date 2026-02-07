const express = require('express');
const router = express.Router();
const { protectAdmin } = require('../middlewares/adminAuth');
const { addDeposit, recordSharedInterest, addWithdrawal, recordExpense, getFundBalance } = require('../controllers/adminFinanceController');

// All routes in this router require admin auth
router.use(protectAdmin);

router.post('/members/:id/deposits', addDeposit);
router.post('/members/:id/withdrawals', addWithdrawal);
router.post('/fund/shared-interest', recordSharedInterest);
router.post('/fund/expenses', recordExpense);
router.get('/fund/balance', getFundBalance);

module.exports = router;

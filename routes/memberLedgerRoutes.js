const express = require('express');
const router = express.Router();
const { protectMember } = require('../middlewares/memberAuth');
const { getMySummary, getMyLedger } = require('../controllers/memberLedgerController');

router.use(protectMember);

router.get('/me/summary', getMySummary);
router.get('/me/ledger', getMyLedger);

module.exports = router;

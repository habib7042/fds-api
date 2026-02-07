const express = require('express');
const router = express.Router();
const { protectAdmin } = require('../middlewares/adminAuth');
const { getMemberSummaryAdmin, getMemberLedgerAdmin } = require('../controllers/adminLedgerController');

router.use(protectAdmin);

router.get('/members/:id/summary', getMemberSummaryAdmin);
router.get('/members/:id/ledger', getMemberLedgerAdmin);

module.exports = router;

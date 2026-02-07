const express = require('express');
const router = express.Router();
const { loginMember, getMeMember } = require('../controllers/memberAuthController');
const memberLoginLimiter = require('../middlewares/memberRateLimit');
const { protectMember } = require('../middlewares/memberAuth');

router.post('/login', memberLoginLimiter, loginMember);
router.get('/me', protectMember, getMeMember);

module.exports = router;

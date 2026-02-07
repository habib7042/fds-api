const express = require('express');
const router = express.Router();
const { protectAdmin } = require('../middlewares/adminAuth');
const { getMembers, getMemberById, updateMember } = require('../controllers/adminMemberController');

router.use(protectAdmin); // All routes in this router require admin auth

router.route('/')
  .get(getMembers);

router.route('/:id')
  .get(getMemberById)
  .patch(updateMember);

module.exports = router;

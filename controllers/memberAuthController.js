const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const MemberUser = require('../models/MemberUser');
const { normalizeBdPhone, validateBdPhone, validatePin } = require('../utils/phoneUtils');

const generateToken = (id, phone) => {
  return jwt.sign({ id, type: 'member', phone }, process.env.JWT_SECRET, {
    expiresIn: '1h',
  });
};

// @desc    Authenticate a member user
// @route   POST /api/fds/member/auth/login
// @access  Public
const loginMember = async (req, res) => {
  const { phone, pin } = req.body;

  // Validate input
  if (!phone || !pin) {
    res.status(400).json({ message: 'Please enter phone and PIN' });
    return;
  }
  
  if (!validatePin(pin)) {
    res.status(400).json({ message: 'PIN must be a 4-digit number' });
    return;
  }

  const normalizedPhone = normalizeBdPhone(phone);

  if (!validateBdPhone(normalizedPhone)) {
    res.status(400).json({ message: 'Invalid Bangladeshi phone number' });
    return;
  }

  // Check for member user
  const member = await MemberUser.findOne({ phone: normalizedPhone });

  if (!member) {
    res.status(400).json({ message: 'Invalid Credentials' });
    return;
  }

  // Check if account is locked
  if (member.lockUntil && member.lockUntil > new Date()) {
    const timeLeft = Math.ceil((member.lockUntil - new Date()) / (1000 * 60));
    res.status(401).json({ message: `Account locked. Try again in ${timeLeft} minutes.` });
    return;
  }

  // Compare PIN
  const isMatch = await bcrypt.compare(pin, member.pinHash);

  if (!isMatch) {
    // Increment failed attempts
    member.failedAttempts += 1;
    if (member.failedAttempts >= 5) { // Lock after 5 failed attempts
      member.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // Lock for 15 minutes
      member.status = 'blocked';
      res.status(401).json({ message: 'Too many failed attempts. Account locked for 15 minutes.' });
    } else {
      res.status(400).json({ message: 'Invalid Credentials' });
    }
    await member.save();
    return;
  }

  // Reset failed attempts and unlock account on successful login
  member.failedAttempts = 0;
  member.lockUntil = undefined;
  member.status = 'active';
  await member.save();

  if (member && isMatch) {
    res.status(200).json({
      ok: true,
      token: generateToken(member._id, member.phone),
      user: {
        id: member._id,
        name: member.name,
        phone: member.phone,
        email: member.email,
        dob: member.dob,
        fatherName: member.fatherName,
        motherName: member.motherName,
        status: member.status,
      },
    });
  } else {
    res.status(400).json({ message: 'Invalid Credentials' });
  }
};

// @desc    Get member user data
// @route   GET /api/fds/member/me
// @access  Private
const getMeMember = async (req, res) => {
  const { _id, name, phone, email, dob, fatherName, motherName, status } = await MemberUser.findById(req.user.id);

  res.status(200).json({
    ok: true,
    user: {
      id: _id,
      name,
      phone,
      email,
      dob,
      fatherName,
      motherName,
      status,
    },
  });
};

module.exports = {
  loginMember,
  getMeMember,
};

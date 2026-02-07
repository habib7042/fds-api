const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AdminUser = require('../models/AdminUser');

const generateToken = (id, username) => {
  return jwt.sign({ id, type: 'admin', username }, process.env.JWT_SECRET, {
    expiresIn: '8h',
  });
};

// @desc    Authenticate an admin user
// @route   POST /api/fds/admin/auth/login
// @access  Public
const loginAdmin = async (req, res) => {
  const { username, password } = req.body;

  // Validate input
  if (!username || !password) {
    res.status(400).json({ message: 'Please enter username and password' });
    return;
  }

  // Check for admin user
  const admin = await AdminUser.findOne({ username });

  if (!admin) {
    res.status(400).json({ message: 'Invalid Credentials' });
    return;
  }
  
  // Check if account is disabled
  if (admin.status === 'disabled') {
    res.status(401).json({ message: 'Account disabled' });
    return;
  }

  // Compare password
  const isMatch = await bcrypt.compare(password, admin.passwordHash);

  if (admin && isMatch) {
    res.status(200).json({
      ok: true,
      token: generateToken(admin._id, admin.username),
      admin: {
        id: admin._id,
        username: admin.username,
        name: admin.name,
        email: admin.email,
      },
    });
  } else {
    res.status(400).json({ message: 'Invalid Credentials' });
  }
};

module.exports = {
  loginAdmin,
};

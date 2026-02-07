const MemberUser = require('../models/MemberUser');

// @desc    Get all members
// @route   GET /api/fds/admin/members
// @access  Private (Admin)
const getMembers = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const search = req.query.search || '';

  const query = {};
  if (search) {
    query.$or = [
      { phone: { $regex: search, $options: 'i' } },
      { name: { $regex: search, $options: 'i' } },
    ];
  }

  try {
    const totalCount = await MemberUser.countDocuments(query);
    const members = await MemberUser.find(query)
      .limit(limit)
      .skip((page - 1) * limit)
      .select('-pinHash -failedAttempts -lockUntil')
      .sort({ createdAt: -1 });

    res.status(200).json({
      ok: true,
      members,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
      totalMembers: totalCount,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single member by ID
// @route   GET /api/fds/admin/members/:id
// @access  Private (Admin)
const getMemberById = async (req, res) => {
  try {
    const member = await MemberUser.findById(req.params.id).select('-pinHash -failedAttempts -lockUntil');

    if (!member) {
      res.status(404).json({ message: 'Member not found' });
      return;
    }

    res.status(200).json({
      ok: true,
      member,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update member details
// @route   PATCH /api/fds/admin/members/:id
// @access  Private (Admin)
const updateMember = async (req, res) => {
  const { name, email, dob, fatherName, motherName, status } = req.body;

  try {
    const member = await MemberUser.findById(req.params.id);

    if (!member) {
      res.status(404).json({ message: 'Member not found' });
      return;
    }

    member.name = name || member.name;
    member.email = email || member.email;
    member.dob = dob || member.dob;
    member.fatherName = fatherName || member.fatherName;
    member.motherName = motherName || member.motherName;
    member.status = status || member.status;

    const updatedMember = await member.save();

    res.status(200).json({
      ok: true,
      message: 'Member updated successfully',
      member: {
        id: updatedMember._id,
        phone: updatedMember.phone,
        name: updatedMember.name,
        email: updatedMember.email,
        dob: updatedMember.dob,
        fatherName: updatedMember.fatherName,
        motherName: updatedMember.motherName,
        status: updatedMember.status,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getMembers,
  getMemberById,
  updateMember,
};

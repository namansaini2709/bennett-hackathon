const express = require('express');
const User = require('../models/User');
const Report = require('../models/Report');
const { authenticate, authorize, requireAdmin, requireStaff } = require('../middleware/auth');
const { validateObjectId } = require('../middleware/validation');

const router = express.Router();

// @route   GET /api/users/profile
// @desc    Get current user's detailed profile
// @access  Private
router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user's report statistics
    const reportStats = await Report.aggregate([
      {
        $match: {
          reporterId: req.user._id,
          isActive: true,
          isDeleted: false
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]);

    const totalReports = await Report.countDocuments({
      reporterId: req.user._id,
      isActive: true,
      isDeleted: false
    });

    res.json({
      success: true,
      data: {
        user: user.toPublicJSON(),
        reportStats: {
          total: totalReports,
          byStatus: reportStats
        }
      }
    });

  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching profile'
    });
  }
});

// @route   GET /api/users
// @desc    Get all users (Admin only)
// @access  Private (Admin)
router.get('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      role,
      isActive,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build filter
    const filter = { isDeleted: false };
    
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    const [users, totalUsers] = await Promise.all([
      User.find(filter)
        .select('-password')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum),
      User.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(totalUsers / limitNum);

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalUsers,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1,
          limit: limitNum
        }
      }
    });

  } catch (error) {
    console.error('Users fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching users'
    });
  }
});

// @route   GET /api/users/staff
// @desc    Get all staff members (Admin/Supervisor)
// @access  Private (Admin/Supervisor)
router.get('/staff', authenticate, authorize('admin', 'supervisor'), async (req, res) => {
  try {
    const staff = await User.find({
      $or: [
        { isAdmin: true },
        { isStaff: true },
        { isSupervisor: true },
        { role: { $in: ['admin', 'staff', 'supervisor'] } }
      ],
      isActive: true,
      isDeleted: false
    })
    .select('-password')
    .sort({ role: 1, name: 1 });

    res.json({
      success: true,
      data: { staff }
    });

  } catch (error) {
    console.error('Staff fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching staff'
    });
  }
});

// @route   GET /api/users/:id
// @desc    Get user by ID (Admin/Staff)
// @access  Private (Admin/Staff)
router.get('/:id', authenticate, requireStaff, validateObjectId, async (req, res) => {
  try {
    const user = await User.findOne({
      _id: req.params.id,
      isDeleted: false
    }).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Get user's report statistics
    const [reportStats, recentReports] = await Promise.all([
      Report.aggregate([
        {
          $match: {
            reporterId: user._id,
            isActive: true,
            isDeleted: false
          }
        },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]),
      Report.find({
        reporterId: user._id,
        isActive: true,
        isDeleted: false
      })
      .select('title status priority createdAt')
      .sort({ createdAt: -1 })
      .limit(5)
    ]);

    const totalReports = await Report.countDocuments({
      reporterId: user._id,
      isActive: true,
      isDeleted: false
    });

    res.json({
      success: true,
      data: {
        user: user.toPublicJSON(),
        reportStats: {
          total: totalReports,
          byStatus: reportStats
        },
        recentReports
      }
    });

  } catch (error) {
    console.error('User fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user'
    });
  }
});

// @route   PUT /api/users/:id
// @desc    Update user (Admin only)
// @access  Private (Admin)
router.put('/:id', authenticate, requireAdmin, validateObjectId, async (req, res) => {
  try {
    const {
      name,
      email,
      role,
      isActive,
      isAdmin,
      isStaff,
      isSupervisor,
      language,
      address,
      city,
      pincode
    } = req.body;

    const updateFields = {};
    
    if (name) updateFields.name = name.trim();
    if (email) updateFields.email = email.toLowerCase().trim();
    if (role) updateFields.role = role;
    if (isActive !== undefined) updateFields.isActive = isActive;
    if (isAdmin !== undefined) updateFields.isAdmin = isAdmin;
    if (isStaff !== undefined) updateFields.isStaff = isStaff;
    if (isSupervisor !== undefined) updateFields.isSupervisor = isSupervisor;
    if (language) updateFields.language = language;
    if (address) updateFields.address = address.trim();
    if (city) updateFields.city = city.trim();
    if (pincode) updateFields.pincode = pincode;
    
    updateFields.updatedBy = req.user._id;

    const user = await User.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      updateFields,
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      data: { user: user.toPublicJSON() }
    });

  } catch (error) {
    console.error('User update error:', error);
    
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        success: false,
        message: `${field} already exists`
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error while updating user'
    });
  }
});

// @route   POST /api/users/staff
// @desc    Create staff user (Admin only)
// @access  Private (Admin)
router.post('/staff', authenticate, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      password,
      role,
      isAdmin = false,
      isStaff = false,
      isSupervisor = false,
      language = 'english',
      department
    } = req.body;

    // Validation
    if (!name || !phone || !password || !role) {
      return res.status(400).json({
        success: false,
        message: 'Name, phone, password, and role are required'
      });
    }

    if (!['admin', 'supervisor', 'staff'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be admin, supervisor, or staff'
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [
        { phone },
        ...(email ? [{ email }] : [])
      ]
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'User already exists with this phone number or email'
      });
    }

    // Create staff user
    const staffUser = new User({
      name: name.trim(),
      phone,
      email: email ? email.toLowerCase().trim() : undefined,
      password,
      role,
      isAdmin: role === 'admin' || isAdmin,
      isStaff: role === 'staff' || isStaff,
      isSupervisor: role === 'supervisor' || isSupervisor,
      language,
      department,
      createdBy: req.user._id
    });

    await staffUser.save();

    res.status(201).json({
      success: true,
      message: 'Staff user created successfully',
      data: { user: staffUser.toPublicJSON() }
    });

  } catch (error) {
    console.error('Staff creation error:', error);
    
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return res.status(400).json({
        success: false,
        message: `${field} already exists`
      });
    }
    
    res.status(500).json({
      success: false,
      message: 'Server error while creating staff user'
    });
  }
});

// @route   DELETE /api/users/:id
// @desc    Soft delete user (Admin only)
// @access  Private (Admin)
router.delete('/:id', authenticate, requireAdmin, validateObjectId, async (req, res) => {
  try {
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, isDeleted: false },
      { 
        isDeleted: true, 
        isActive: false,
        updatedBy: req.user._id 
      },
      { new: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });

  } catch (error) {
    console.error('User deletion error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting user'
    });
  }
});

// @route   GET /api/users/stats/dashboard
// @desc    Get user statistics for dashboard (Admin only)
// @access  Private (Admin)
router.get('/stats/dashboard', authenticate, requireAdmin, async (req, res) => {
  try {
    const [userStats, roleStats, recentUsers] = await Promise.all([
      User.aggregate([
        {
          $match: { isDeleted: false }
        },
        {
          $group: {
            _id: '$isActive',
            count: { $sum: 1 }
          }
        }
      ]),
      User.aggregate([
        {
          $match: { isDeleted: false, isActive: true }
        },
        {
          $group: {
            _id: '$role',
            count: { $sum: 1 }
          }
        }
      ]),
      User.find({ isDeleted: false })
        .select('-password')
        .sort({ createdAt: -1 })
        .limit(10)
    ]);

    const totalUsers = await User.countDocuments({ isDeleted: false });
    const activeUsers = await User.countDocuments({ isDeleted: false, isActive: true });

    res.json({
      success: true,
      data: {
        stats: {
          total: totalUsers,
          active: activeUsers,
          inactive: totalUsers - activeUsers,
          byRole: roleStats
        },
        recentUsers
      }
    });

  } catch (error) {
    console.error('User stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user statistics'
    });
  }
});

module.exports = router;
const express = require('express');
const Report = require('../models/Report');
const Media = require('../models/Media');
const User = require('../models/User');
const { authenticate, authorize, requireStaff } = require('../middleware/auth');
const { 
  validateReportCreation, 
  validateReportUpdate, 
  validateComment, 
  validateReportQuery,
  validateObjectId 
} = require('../middleware/validation');
const { upload, processMultipleFiles } = require('../utils/cloudinary');

const router = express.Router();

// @route   POST /api/reports
// @desc    Create a new report
// @access  Private
router.post('/', authenticate, upload.array('media', 10), validateReportCreation, async (req, res) => {
  try {
    
    const {
      title,
      description,
      category,
      latitude,
      longitude,
      priority = 'medium',
      tags
    } = req.body;

    // Handle location data - check if it's coming as nested FormData fields
    let location;
    if (req.body.location && typeof req.body.location === 'object') {
      // Location is already an object
      location = req.body.location;
    } else {
      // Location comes as separate FormData fields (location.address, location.city, etc.)
      location = {
        address: req.body['location.address'],
        city: req.body['location.city'],
        state: req.body['location.state'],
        pincode: req.body['location.pincode']
      };
    }
    
    // Create report
    const report = new Report({
      reporterId: req.user._id,
      title: title.trim(),
      description: description.trim(),
      category,
      location,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      priority,
      tags: tags ? tags.split(',').map(tag => tag.trim().toLowerCase()) : [],
      createdBy: req.user._id
    });

    // Auto-assign department based on category
    const departmentMapping = {
      road_maintenance: 'public_works',
      water_supply: 'water_supply',
      electricity: 'electricity_board',
      waste_management: 'waste_management',
      street_lighting: 'public_works',
      drainage: 'public_works',
      public_transport: 'municipal_corporation',
      parks_maintenance: 'parks_department',
      noise_pollution: 'pollution_control',
      air_pollution: 'pollution_control',
      illegal_construction: 'municipal_corporation',
      traffic_issues: 'traffic_police',
      other: 'municipal_corporation'
    };

    report.department = departmentMapping[category];

    // Set estimated resolution time based on category and priority
    const baseHours = {
      critical: 4,
      high: 24,
      medium: 72,
      low: 168 // 1 week
    };

    report.estimatedResolutionTime = baseHours[priority];

    await report.save();

    // Process media files if present
    let mediaResults = null;
    if (req.files && req.files.length > 0) {
      mediaResults = await processMultipleFiles(req.files, report._id);
      
      // Save successful media uploads
      for (const mediaUpload of mediaResults.successful) {
        const media = new Media({
          reportId: report._id,
          type: mediaUpload.file.mimetype.startsWith('image/') ? 'image' : 
                mediaUpload.file.mimetype.startsWith('video/') ? 'video' : 
                mediaUpload.file.mimetype.startsWith('audio/') ? 'audio' : 'document',
          mediaType: mediaUpload.file.mimetype,
          url: mediaUpload.url,
          thumbnailUrl: mediaUpload.thumbnailUrl,
          cloudinaryPublicId: mediaUpload.publicId,
          mediaSize: mediaUpload.file.size,
          uploadStatus: 'completed',
          processingStatus: 'completed',
          metadata: {
            originalName: mediaUpload.file.originalname,
            uploadedFrom: 'mobile'
          },
          createdBy: req.user._id
        });

        await media.save();
        report.media.push(media._id);
      }

      if (mediaResults.successful.length > 0) {
        await report.save();
      }
    }

    // Populate the report with user and media details
    await report.populate([
      { path: 'reporterId', select: 'name phone' },
      { path: 'media', select: 'type url thumbnailUrl mediaSize' }
    ]);

    res.status(201).json({
      success: true,
      message: 'Report created successfully',
      data: {
        report,
        mediaUpload: mediaResults ? {
          successful: mediaResults.successCount,
          failed: mediaResults.failureCount,
          total: mediaResults.totalFiles
        } : null
      }
    });

  } catch (error) {
    console.error('Report creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating report'
    });
  }
});

// @route   GET /api/reports
// @desc    Get all reports with filtering and pagination
// @access  Private
router.get('/', authenticate, validateReportQuery, async (req, res) => {
  try {
    const {
      page = 1,
      limit = 10,
      status,
      category,
      priority,
      department,
      lat,
      lng,
      radius = 5,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      assignedTo,
      reporterId
    } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    // Build filter query
    const filter = {
      isActive: true,
      isDeleted: false
    };

    // Role-based filtering
    if (req.user.role === 'citizen') {
      // Citizens can only see their own reports
      filter.reporterId = req.user._id;
    } else if (req.user.role === 'staff') {
      // Staff can see reports assigned to them or in their department
      filter.$or = [
        { assignedTo: req.user._id },
        { department: req.user.department }
      ];
    }
    // Admin and supervisor can see all reports (no additional filter)

    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;
    if (department) filter.department = department;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (reporterId) filter.reporterId = reporterId;

    // Location-based filtering
    if (lat && lng) {
      const latitude = parseFloat(lat);
      const longitude = parseFloat(lng);
      const radiusKm = parseFloat(radius);
      
      filter.latitude = {
        $gte: latitude - (radiusKm / 111),
        $lte: latitude + (radiusKm / 111)
      };
      filter.longitude = {
        $gte: longitude - (radiusKm / (111 * Math.cos(latitude * Math.PI / 180))),
        $lte: longitude + (radiusKm / (111 * Math.cos(latitude * Math.PI / 180)))
      };
    }

    // Text search
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { 'location.address': { $regex: search, $options: 'i' } }
      ];
    }

    // Sort options
    const sortOptions = {};
    sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;

    // Execute query
    const [reports, totalReports] = await Promise.all([
      Report.find(filter)
        .populate('reporterId', 'name phone')
        .populate('assignedTo', 'name role')
        .populate('media', 'type url thumbnailUrl mediaSize')
        .sort(sortOptions)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Report.countDocuments(filter)
    ]);

    // Calculate pagination info
    const totalPages = Math.ceil(totalReports / limitNum);
    const hasNextPage = pageNum < totalPages;
    const hasPrevPage = pageNum > 1;

    res.json({
      success: true,
      data: {
        reports,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalReports,
          hasNextPage,
          hasPrevPage,
          limit: limitNum
        }
      }
    });

  } catch (error) {
    console.error('Reports fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching reports'
    });
  }
});

// @route   GET /api/reports/:id
// @desc    Get a single report by ID
// @access  Private
router.get('/:id', authenticate, validateObjectId, async (req, res) => {
  try {
    const report = await Report.findOne({
      _id: req.params.id,
      isActive: true,
      isDeleted: false
    })
    .populate('reporterId', 'name phone email')
    .populate('assignedTo', 'name role phone')
    .populate('assignedBy', 'name role')
    .populate('media', 'type url thumbnailUrl mediaSize mediaDuration')
    .populate('comments.userId', 'name role');

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Check permissions
    if (req.user.role === 'citizen' && report.reporterId._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    // Filter comments based on role
    if (req.user.role === 'citizen') {
      report.comments = report.comments.filter(comment => !comment.isInternal);
    }

    res.json({
      success: true,
      data: { report }
    });

  } catch (error) {
    console.error('Report fetch error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching report'
    });
  }
});

// @route   PATCH /api/reports/:id
// @desc    Update report status
// @access  Private (Staff/Admin)
router.patch('/:id', authenticate, requireStaff, validateReportUpdate, async (req, res) => {
  try {
    const { status, comment } = req.body;

    const report = await Report.findOne({
      _id: req.params.id,
      isActive: true,
      isDeleted: false
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Update status
    if (status) {
      await report.updateStatus(status, req.user._id, comment, req.user.role);
    }

    // Add comment if provided
    if (comment && !status) {
      await report.addComment(req.user._id, comment, true); // Internal comment
    }

    await report.populate([
      { path: 'reporterId', select: 'name phone' },
      { path: 'assignedTo', select: 'name role' }
    ]);

    res.json({
      success: true,
      message: 'Report updated successfully',
      data: { report }
    });

  } catch (error) {
    console.error('Report update error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating report'
    });
  }
});

// @route   POST /api/reports/:id/comments
// @desc    Add comment to report
// @access  Private
router.post('/:id/comments', authenticate, validateComment, async (req, res) => {
  try {
    const { content, isInternal = false } = req.body;

    const report = await Report.findOne({
      _id: req.params.id,
      isActive: true,
      isDeleted: false
    });

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    // Check permissions for internal comments
    if (isInternal && req.user.role === 'citizen') {
      return res.status(403).json({
        success: false,
        message: 'Citizens cannot add internal comments'
      });
    }

    // Check if citizen can comment on this report
    if (req.user.role === 'citizen' && report.reporterId.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only comment on your own reports'
      });
    }

    await report.addComment(req.user._id, content, isInternal);

    await report.populate('comments.userId', 'name role');

    // Filter comments based on role
    let filteredComments = report.comments;
    if (req.user.role === 'citizen') {
      filteredComments = report.comments.filter(comment => !comment.isInternal);
    }

    res.json({
      success: true,
      message: 'Comment added successfully',
      data: {
        comments: filteredComments
      }
    });

  } catch (error) {
    console.error('Comment add error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding comment'
    });
  }
});

// @route   PUT /api/reports/:id/assign
// @desc    Assign report to staff member
// @access  Private (Admin/Supervisor)
router.put('/:id/assign', authenticate, authorize('admin', 'supervisor'), async (req, res) => {
  try {
    const { assignedTo } = req.body;

    if (!assignedTo) {
      return res.status(400).json({
        success: false,
        message: 'assignedTo is required'
      });
    }

    const [report, assignee] = await Promise.all([
      Report.findOne({
        _id: req.params.id,
        isActive: true,
        isDeleted: false
      }),
      User.findOne({
        _id: assignedTo,
        $or: [
          { isStaff: true },
          { isSupervisor: true },
          { isAdmin: true }
        ],
        isActive: true,
        isDeleted: false
      })
    ]);

    if (!report) {
      return res.status(404).json({
        success: false,
        message: 'Report not found'
      });
    }

    if (!assignee) {
      return res.status(404).json({
        success: false,
        message: 'Staff member not found'
      });
    }

    await report.assignTo(assignedTo, req.user._id);

    await report.populate([
      { path: 'reporterId', select: 'name phone' },
      { path: 'assignedTo', select: 'name role phone' },
      { path: 'assignedBy', select: 'name role' }
    ]);

    res.json({
      success: true,
      message: 'Report assigned successfully',
      data: { report }
    });

  } catch (error) {
    console.error('Report assignment error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while assigning report'
    });
  }
});

// @route   GET /api/reports/stats/dashboard
// @desc    Get dashboard statistics
// @access  Private (Staff/Admin)
router.get('/stats/dashboard', authenticate, requireStaff, async (req, res) => {
  try {
    const [statusStats, categoryStats, priorityStats, recentReports] = await Promise.all([
      Report.getStats(),
      Report.aggregate([
        { $match: { isActive: true, isDeleted: false } },
        { $group: { _id: '$category', count: { $sum: 1 } } }
      ]),
      Report.aggregate([
        { $match: { isActive: true, isDeleted: false } },
        { $group: { _id: '$priority', count: { $sum: 1 } } }
      ]),
      Report.find({ isActive: true, isDeleted: false })
        .populate('reporterId', 'name')
        .sort({ createdAt: -1 })
        .limit(10)
        .select('title status priority createdAt reporterId')
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          byStatus: statusStats,
          byCategory: categoryStats,
          byPriority: priorityStats
        },
        recentReports
      }
    });

  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching dashboard stats'
    });
  }
});

module.exports = router;
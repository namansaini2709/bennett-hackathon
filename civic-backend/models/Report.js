const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  reportId: {
    type: String,
    unique: true,
    default: function() {
      return 'RPT_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
  },
  reporterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Reporter ID is required']
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'road_maintenance',
      'water_supply',
      'electricity',
      'waste_management',
      'street_lighting',
      'drainage',
      'public_transport',
      'parks_maintenance',
      'noise_pollution',
      'air_pollution',
      'illegal_construction',
      'traffic_issues',
      'other'
    ]
  },
  location: {
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
      maxlength: [300, 'Address cannot exceed 300 characters']
    },
    city: {
      type: String,
      trim: true,
      default: 'Ranchi'
    },
    state: {
      type: String,
      default: 'Jharkhand'
    },
    pincode: {
      type: String,
      match: [/^[1-9][0-9]{5}$/, 'Please enter a valid pincode']
    }
  },
  latitude: {
    type: Number,
    required: [true, 'Latitude is required'],
    min: [-90, 'Latitude must be between -90 and 90'],
    max: [90, 'Latitude must be between -90 and 90']
  },
  longitude: {
    type: Number,
    required: [true, 'Longitude is required'],
    min: [-180, 'Longitude must be between -180 and 180'],
    max: [180, 'Longitude must be between -180 and 180']
  },
  status: {
    type: String,
    enum: ['submitted', 'acknowledged', 'assigned', 'in_progress', 'resolved', 'rejected', 'closed'],
    default: 'submitted'
  },
  complaintStatus: {
    type: String,
    enum: ['submitted', 'acknowledged', 'assigned', 'in_progress', 'resolved', 'rejected', 'closed'],
    default: 'submitted'
  },
  complaintStatusUpdatedAt: {
    type: Date,
    default: Date.now
  },
  complaintStatusUpdatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  complaintStatusUpdatedByRole: {
    type: String,
    enum: ['citizen', 'staff', 'supervisor', 'admin']
  },
  complaintStatusUpdatedByComment: {
    type: String,
    trim: true,
    maxlength: [500, 'Status comment cannot exceed 500 characters']
  },
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedAt: {
    type: Date
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium'
  },
  department: {
    type: String,
    enum: [
      'public_works',
      'water_supply',
      'electricity_board',
      'waste_management',
      'traffic_police',
      'municipal_corporation',
      'pollution_control',
      'parks_department'
    ]
  },
  estimatedResolutionTime: {
    type: Number, // in hours
    min: [1, 'Resolution time must be at least 1 hour']
  },
  actualResolutionTime: {
    type: Number // in hours
  },
  media: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Media'
  }],
  comments: [{
    commentId: {
      type: String,
      default: function() {
        return 'CMT_' + Date.now() + '_' + Math.random().toString(36).substr(2, 6);
      }
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    content: {
      type: String,
      required: [true, 'Comment content is required'],
      trim: true,
      maxlength: [1000, 'Comment cannot exceed 1000 characters']
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    isInternal: {
      type: Boolean,
      default: false // false means visible to citizen, true means only for staff
    }
  }],
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  votesCount: {
    type: Number,
    default: 0,
    min: [0, 'Votes count cannot be negative']
  },
  voters: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  isDeleted: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  updatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for efficient queries
reportSchema.index({ reporterId: 1, createdAt: -1 });
reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ category: 1, status: 1 });
reportSchema.index({ assignedTo: 1, status: 1 });
reportSchema.index({ latitude: 1, longitude: 1 }); // For geospatial queries
reportSchema.index({ 'location.city': 1, 'location.pincode': 1 });
reportSchema.index({ department: 1, status: 1 });
reportSchema.index({ priority: 1, createdAt: -1 });

// Virtual for time since creation
reportSchema.virtual('timeAgo').get(function() {
  const now = new Date();
  const diff = now - this.createdAt;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) {
    const hours = Math.floor(diff / (1000 * 60 * 60));
    return hours === 0 ? 'Just now' : `${hours} hour${hours > 1 ? 's' : ''} ago`;
  }
  return `${days} day${days > 1 ? 's' : ''} ago`;
});

// Virtual for resolution SLA status
reportSchema.virtual('slaStatus').get(function() {
  if (this.status === 'resolved' || this.status === 'closed') {
    return 'completed';
  }
  
  if (!this.estimatedResolutionTime) {
    return 'no_sla';
  }
  
  const now = new Date();
  const hoursElapsed = (now - this.createdAt) / (1000 * 60 * 60);
  
  if (hoursElapsed > this.estimatedResolutionTime) {
    return 'overdue';
  } else if (hoursElapsed > this.estimatedResolutionTime * 0.8) {
    return 'warning';
  }
  
  return 'on_track';
});

// Method to add comment
reportSchema.methods.addComment = function(userId, content, isInternal = false) {
  this.comments.push({
    userId,
    content,
    isInternal,
    timestamp: new Date()
  });
  return this.save();
};

// Method to update status
reportSchema.methods.updateStatus = function(newStatus, updatedBy, comment = '', role = 'citizen') {
  this.status = newStatus;
  this.complaintStatus = newStatus;
  this.complaintStatusUpdatedAt = new Date();
  this.complaintStatusUpdatedBy = updatedBy;
  this.complaintStatusUpdatedByRole = role;
  this.complaintStatusUpdatedByComment = comment;
  this.updatedBy = updatedBy;
  
  if (newStatus === 'resolved' || newStatus === 'closed') {
    const hoursElapsed = (new Date() - this.createdAt) / (1000 * 60 * 60);
    this.actualResolutionTime = Math.round(hoursElapsed);
  }
  
  return this.save();
};

// Method to assign report
reportSchema.methods.assignTo = function(userId, assignedBy) {
  this.assignedTo = userId;
  this.assignedBy = assignedBy;
  this.assignedAt = new Date();
  this.status = 'assigned';
  this.complaintStatus = 'assigned';
  this.complaintStatusUpdatedAt = new Date();
  this.complaintStatusUpdatedBy = assignedBy;
  this.updatedBy = assignedBy;
  
  return this.save();
};

// Static method to find reports by location
reportSchema.statics.findByLocation = function(lat, lng, radius = 5) {
  // radius in kilometers
  return this.find({
    latitude: {
      $gte: lat - (radius / 111),
      $lte: lat + (radius / 111)
    },
    longitude: {
      $gte: lng - (radius / (111 * Math.cos(lat * Math.PI / 180))),
      $lte: lng + (radius / (111 * Math.cos(lat * Math.PI / 180)))
    },
    isActive: true,
    isDeleted: false
  });
};

// Static method to get reports statistics
reportSchema.statics.getStats = function() {
  return this.aggregate([
    {
      $match: { isActive: true, isDeleted: false }
    },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 }
      }
    }
  ]);
};

module.exports = mongoose.model('Report', reportSchema);
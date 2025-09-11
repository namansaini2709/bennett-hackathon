const mongoose = require('mongoose');

const mediaSchema = new mongoose.Schema({
  mediaId: {
    type: String,
    unique: true,
    default: function() {
      return 'MED_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }
  },
  reportId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Report',
    required: [true, 'Report ID is required']
  },
  type: {
    type: String,
    enum: ['image', 'video', 'audio', 'document'],
    required: [true, 'Media type is required']
  },
  mediaType: {
    type: String,
    required: [true, 'Media MIME type is required'],
    validate: {
      validator: function(value) {
        const allowedTypes = [
          // Images
          'image/jpeg',
          'image/jpg', 
          'image/png',
          'image/webp',
          'image/gif',
          // Videos
          'video/mp4',
          'video/webm',
          'video/quicktime',
          'video/x-msvideo', // .avi
          // Audio
          'audio/mpeg',
          'audio/wav',
          'audio/ogg',
          'audio/mp4',
          // Documents
          'application/pdf',
          'text/plain'
        ];
        return allowedTypes.includes(value);
      },
      message: 'Unsupported media type'
    }
  },
  url: {
    type: String,
    required: [true, 'Media URL is required'],
    validate: {
      validator: function(value) {
        try {
          new URL(value);
          return true;
        } catch {
          return false;
        }
      },
      message: 'Invalid URL format'
    }
  },
  thumbnailUrl: {
    type: String,
    validate: {
      validator: function(value) {
        if (!value) return true; // Optional field
        try {
          new URL(value);
          return true;
        } catch {
          return false;
        }
      },
      message: 'Invalid thumbnail URL format'
    }
  },
  cloudinaryPublicId: {
    type: String,
    required: [true, 'Cloudinary public ID is required']
  },
  mediaSize: {
    type: Number,
    required: [true, 'Media size is required'],
    min: [0, 'Media size cannot be negative'],
    max: [100 * 1024 * 1024, 'Media size cannot exceed 100MB'] // 100MB limit
  },
  mediaDuration: {
    type: Number, // in seconds, for video/audio files
    min: [0, 'Duration cannot be negative'],
    max: [3600, 'Duration cannot exceed 1 hour'] // 1 hour limit
  },
  dimensions: {
    width: {
      type: Number,
      min: [0, 'Width cannot be negative']
    },
    height: {
      type: Number,
      min: [0, 'Height cannot be negative']
    }
  },
  metadata: {
    originalName: {
      type: String,
      trim: true
    },
    uploadedAt: {
      type: Date,
      default: Date.now
    },
    uploadedFrom: {
      type: String,
      enum: ['mobile', 'web', 'api'],
      default: 'mobile'
    },
    device: {
      platform: String,
      model: String,
      os: String
    },
    location: {
      latitude: {
        type: Number,
        min: [-90, 'Latitude must be between -90 and 90'],
        max: [90, 'Latitude must be between -90 and 90']
      },
      longitude: {
        type: Number,
        min: [-180, 'Longitude must be between -180 and 180'],
        max: [180, 'Longitude must be between -180 and 180']
      }
    }
  },
  uploadStatus: {
    type: String,
    enum: ['uploading', 'completed', 'failed', 'processing'],
    default: 'uploading'
  },
  processingStatus: {
    type: String,
    enum: ['pending', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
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
mediaSchema.index({ reportId: 1, type: 1 });
mediaSchema.index({ cloudinaryPublicId: 1 });
mediaSchema.index({ uploadStatus: 1, processingStatus: 1 });
mediaSchema.index({ createdAt: -1 });
mediaSchema.index({ isActive: 1, isDeleted: 1 });

// Virtual for file size in human readable format
mediaSchema.virtual('fileSizeFormatted').get(function() {
  const bytes = this.mediaSize;
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
});

// Virtual for media category based on type
mediaSchema.virtual('category').get(function() {
  if (this.mediaType.startsWith('image/')) return 'image';
  if (this.mediaType.startsWith('video/')) return 'video';
  if (this.mediaType.startsWith('audio/')) return 'audio';
  return 'document';
});

// Virtual for duration formatted (for video/audio)
mediaSchema.virtual('durationFormatted').get(function() {
  if (!this.mediaDuration) return null;
  
  const minutes = Math.floor(this.mediaDuration / 60);
  const seconds = Math.floor(this.mediaDuration % 60);
  
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
});

// Method to mark upload as completed
mediaSchema.methods.markUploadCompleted = function() {
  this.uploadStatus = 'completed';
  this.processingStatus = 'completed';
  return this.save();
};

// Method to mark upload as failed
mediaSchema.methods.markUploadFailed = function(error) {
  this.uploadStatus = 'failed';
  this.processingStatus = 'failed';
  this.metadata.errorMessage = error;
  return this.save();
};

// Static method to get media by report
mediaSchema.statics.findByReport = function(reportId) {
  return this.find({
    reportId,
    isActive: true,
    isDeleted: false,
    uploadStatus: 'completed'
  }).sort({ createdAt: 1 });
};

// Static method to get media statistics
mediaSchema.statics.getStats = function() {
  return this.aggregate([
    {
      $match: { isActive: true, isDeleted: false }
    },
    {
      $group: {
        _id: '$type',
        count: { $sum: 1 },
        totalSize: { $sum: '$mediaSize' }
      }
    }
  ]);
};

// Static method to cleanup failed uploads (older than 24 hours)
mediaSchema.statics.cleanupFailedUploads = function() {
  const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  
  return this.deleteMany({
    uploadStatus: 'failed',
    createdAt: { $lt: oneDayAgo }
  });
};

// Pre-save middleware to set dimensions for images
mediaSchema.pre('save', function(next) {
  // Auto-generate thumbnail URL for images if not provided
  if (this.type === 'image' && this.url && !this.thumbnailUrl) {
    // For Cloudinary, we can generate thumbnail URLs
    if (this.url.includes('cloudinary.com')) {
      this.thumbnailUrl = this.url.replace('/upload/', '/upload/c_thumb,w_200,h_200/');
    }
  }
  
  next();
});

module.exports = mongoose.model('Media', mediaSchema);
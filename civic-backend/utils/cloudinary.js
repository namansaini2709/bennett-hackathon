const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const path = require('path');

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// Multer memory storage for file uploads
const storage = multer.memoryStorage();

// File filter function
const fileFilter = (req, file, cb) => {
  // Check file type
  const allowedTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/webp',
    'image/gif',
    'video/mp4',
    'video/webm',
    'video/quicktime',
    'video/x-msvideo',
    'audio/mpeg',
    'audio/wav',
    'audio/ogg',
    'audio/mp4',
    'application/pdf',
    'text/plain'
  ];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error(`Unsupported file type: ${file.mimetype}`), false);
  }
};

// Multer configuration
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 100 * 1024 * 1024, // 100MB limit
    files: 10 // Maximum 10 files per request
  },
  fileFilter: fileFilter
});

// Upload file to Cloudinary
const uploadToCloudinary = async (file, options = {}) => {
  try {
    const { buffer, mimetype, originalname } = file;
    
    // Default upload options
    const defaultOptions = {
      resource_type: 'auto',
      folder: 'civic-reports',
      use_filename: true,
      unique_filename: true,
      overwrite: false,
      transformation: []
    };
    
    // Merge with provided options
    const uploadOptions = { ...defaultOptions, ...options };
    
    // Add transformations based on file type
    if (mimetype.startsWith('image/')) {
      uploadOptions.transformation = [
        { quality: 'auto', fetch_format: 'auto' },
        { width: 1920, height: 1080, crop: 'limit' }
      ];
    } else if (mimetype.startsWith('video/')) {
      uploadOptions.resource_type = 'video';
      uploadOptions.transformation = [
        { quality: 'auto', fetch_format: 'auto' },
        { width: 1280, height: 720, crop: 'limit', bit_rate: '1m' }
      ];
    }
    
    // Upload file buffer to Cloudinary
    return new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        uploadOptions,
        (error, result) => {
          if (error) {
            reject(error);
          } else {
            resolve(result);
          }
        }
      );
      
      uploadStream.end(buffer);
    });
    
  } catch (error) {
    throw new Error(`Cloudinary upload failed: ${error.message}`);
  }
};

// Delete file from Cloudinary
const deleteFromCloudinary = async (publicId, resourceType = 'auto') => {
  try {
    const result = await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType
    });
    
    return result;
  } catch (error) {
    throw new Error(`Cloudinary delete failed: ${error.message}`);
  }
};

// Generate thumbnail URL
const generateThumbnailUrl = (publicId, options = {}) => {
  const defaultOptions = {
    width: 200,
    height: 200,
    crop: 'thumb',
    gravity: 'auto',
    quality: 'auto',
    fetch_format: 'auto'
  };
  
  const transformOptions = { ...defaultOptions, ...options };
  
  return cloudinary.url(publicId, transformOptions);
};

// Get optimized URL for different devices
const getOptimizedUrl = (publicId, device = 'mobile') => {
  const transformations = {
    mobile: [
      { width: 800, height: 600, crop: 'limit' },
      { quality: 'auto:low', fetch_format: 'auto' }
    ],
    tablet: [
      { width: 1200, height: 900, crop: 'limit' },
      { quality: 'auto:good', fetch_format: 'auto' }
    ],
    desktop: [
      { width: 1920, height: 1080, crop: 'limit' },
      { quality: 'auto:best', fetch_format: 'auto' }
    ]
  };
  
  return cloudinary.url(publicId, {
    transformation: transformations[device] || transformations.mobile
  });
};

// Process multiple files
const processMultipleFiles = async (files, reportId) => {
  const uploadPromises = files.map(async (file, index) => {
    try {
      const uploadOptions = {
        folder: `civic-reports/${reportId}`,
        public_id: `${reportId}_${index + 1}_${Date.now()}`
      };
      
      const result = await uploadToCloudinary(file, uploadOptions);
      
      return {
        success: true,
        file: file,
        result: result,
        url: result.secure_url,
        publicId: result.public_id,
        thumbnailUrl: file.mimetype.startsWith('image/') ? 
          generateThumbnailUrl(result.public_id) : null
      };
    } catch (error) {
      return {
        success: false,
        file: file,
        error: error.message
      };
    }
  });
  
  const results = await Promise.all(uploadPromises);
  
  return {
    successful: results.filter(r => r.success),
    failed: results.filter(r => !r.success),
    totalFiles: files.length,
    successCount: results.filter(r => r.success).length,
    failureCount: results.filter(r => !r.success).length
  };
};

// Validate file size and type
const validateFile = (file) => {
  const errors = [];
  
  // Check file size (100MB limit)
  if (file.size > 100 * 1024 * 1024) {
    errors.push('File size exceeds 100MB limit');
  }
  
  // Check file type
  const allowedTypes = [
    'image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif',
    'video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo',
    'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4',
    'application/pdf', 'text/plain'
  ];
  
  if (!allowedTypes.includes(file.mimetype)) {
    errors.push(`Unsupported file type: ${file.mimetype}`);
  }
  
  return {
    isValid: errors.length === 0,
    errors
  };
};

// Get file metadata
const getFileMetadata = (file) => {
  return {
    originalName: file.originalname,
    mimeType: file.mimetype,
    size: file.size,
    uploadedAt: new Date(),
    extension: path.extname(file.originalname).toLowerCase()
  };
};

module.exports = {
  cloudinary,
  upload,
  uploadToCloudinary,
  deleteFromCloudinary,
  generateThumbnailUrl,
  getOptimizedUrl,
  processMultipleFiles,
  validateFile,
  getFileMetadata
};
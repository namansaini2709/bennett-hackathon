const { body, param, query, validationResult } = require('express-validator');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      }))
    });
  }
  
  next();
};

// User validation rules
const validateUserRegistration = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
    
  body('phone')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please enter a valid Indian mobile number'),
    
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please enter a valid email address'),
    
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain at least one lowercase, one uppercase, and one number'),
    
  body('language')
    .optional()
    .isIn(['hindi', 'english', 'local'])
    .withMessage('Language must be hindi, english, or local'),
    
  handleValidationErrors
];

const validateUserLogin = [
  body('phone')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Please enter a valid Indian mobile number'),
    
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
    
  handleValidationErrors
];

// Report validation rules
const validateReportCreation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 5, max: 200 })
    .withMessage('Title must be between 5 and 200 characters'),
    
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),
    
  body('category')
    .isIn([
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
    ])
    .withMessage('Invalid category'),
    
  body('location.address')
    .trim()
    .notEmpty()
    .withMessage('Address is required')
    .isLength({ max: 300 })
    .withMessage('Address cannot exceed 300 characters'),
    
  body('location.pincode')
    .optional()
    .matches(/^[1-9][0-9]{5}$/)
    .withMessage('Please enter a valid pincode'),
    
  body('latitude')
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
    
  body('longitude')
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
    
  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Priority must be low, medium, high, or critical'),
    
  handleValidationErrors
];

const validateReportUpdate = [
  param('id')
    .isMongoId()
    .withMessage('Invalid report ID'),
    
  body('status')
    .optional()
    .isIn(['submitted', 'acknowledged', 'assigned', 'in_progress', 'resolved', 'rejected', 'closed'])
    .withMessage('Invalid status'),
    
  body('comment')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Comment cannot exceed 500 characters'),
    
  handleValidationErrors
];

// Comment validation
const validateComment = [
  param('id')
    .isMongoId()
    .withMessage('Invalid report ID'),
    
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Comment content is required')
    .isLength({ min: 1, max: 1000 })
    .withMessage('Comment must be between 1 and 1000 characters'),
    
  body('isInternal')
    .optional()
    .isBoolean()
    .withMessage('isInternal must be a boolean'),
    
  handleValidationErrors
];

// Query validation
const validateReportQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
    
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
    
  query('status')
    .optional()
    .isIn(['submitted', 'acknowledged', 'assigned', 'in_progress', 'resolved', 'rejected', 'closed'])
    .withMessage('Invalid status'),
    
  query('category')
    .optional()
    .isIn([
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
    ])
    .withMessage('Invalid category'),
    
  query('priority')
    .optional()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Invalid priority'),
    
  query('lat')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Latitude must be between -90 and 90'),
    
  query('lng')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Longitude must be between -180 and 180'),
    
  query('radius')
    .optional()
    .isFloat({ min: 0.1, max: 100 })
    .withMessage('Radius must be between 0.1 and 100 km'),
    
  handleValidationErrors
];

// ID parameter validation
const validateObjectId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format'),
    
  handleValidationErrors
];

module.exports = {
  validateUserRegistration,
  validateUserLogin,
  validateReportCreation,
  validateReportUpdate,
  validateComment,
  validateReportQuery,
  validateObjectId,
  handleValidationErrors
};
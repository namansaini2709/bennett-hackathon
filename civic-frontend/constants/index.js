// App Constants
export const APP_NAME = 'Civic Reporter';
export const VERSION = '1.0.0';

// Colors
export const COLORS = {
  primary: '#2196F3',
  primaryDark: '#1976D2',
  primaryLight: '#BBDEFB',
  secondary: '#FF9800',
  secondaryDark: '#F57C00',
  secondaryLight: '#FFE0B2',
  
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',
  
  background: '#FFFFFF',
  surface: '#F5F5F5',
  text: '#212121',
  textSecondary: '#757575',
  textLight: '#FFFFFF',
  
  border: '#E0E0E0',
  divider: '#BDBDBD',
  
  // Status colors
  statusSubmitted: '#2196F3',
  statusAcknowledged: '#FF9800',
  statusAssigned: '#9C27B0',
  statusInProgress: '#3F51B5',
  statusResolved: '#4CAF50',
  statusRejected: '#F44336',
  statusClosed: '#757575',
  
  // Priority colors
  priorityLow: '#4CAF50',
  priorityMedium: '#FF9800',
  priorityHigh: '#FF5722',
  priorityCritical: '#F44336',
};

// Typography
export const TYPOGRAPHY = {
  h1: {
    fontSize: 32,
    fontWeight: 'bold',
    lineHeight: 40,
  },
  h2: {
    fontSize: 28,
    fontWeight: 'bold',
    lineHeight: 36,
  },
  h3: {
    fontSize: 24,
    fontWeight: '600',
    lineHeight: 32,
  },
  h4: {
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 28,
  },
  body1: {
    fontSize: 16,
    fontWeight: 'normal',
    lineHeight: 24,
  },
  body2: {
    fontSize: 14,
    fontWeight: 'normal',
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    fontWeight: 'normal',
    lineHeight: 16,
  },
  button: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 20,
  },
};

// Spacing
export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Border Radius
export const BORDER_RADIUS = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  round: 50,
};

// Shadow
export const SHADOW = {
  light: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  medium: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
  },
  heavy: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
};

// Report Categories
export const REPORT_CATEGORIES = [
  { id: 'road_maintenance', label: 'Road Maintenance', icon: 'road' },
  { id: 'water_supply', label: 'Water Supply', icon: 'water' },
  { id: 'electricity', label: 'Electricity', icon: 'flash' },
  { id: 'waste_management', label: 'Waste Management', icon: 'trash' },
  { id: 'street_lighting', label: 'Street Lighting', icon: 'lightbulb' },
  { id: 'drainage', label: 'Drainage', icon: 'water-outline' },
  { id: 'public_transport', label: 'Public Transport', icon: 'bus' },
  { id: 'parks_maintenance', label: 'Parks Maintenance', icon: 'leaf' },
  { id: 'noise_pollution', label: 'Noise Pollution', icon: 'volume-high' },
  { id: 'air_pollution', label: 'Air Pollution', icon: 'cloud' },
  { id: 'illegal_construction', label: 'Illegal Construction', icon: 'construct' },
  { id: 'traffic_issues', label: 'Traffic Issues', icon: 'car' },
  { id: 'other', label: 'Other', icon: 'ellipsis-horizontal' },
];

// Report Status
export const REPORT_STATUS = {
  SUBMITTED: 'submitted',
  ACKNOWLEDGED: 'acknowledged',
  ASSIGNED: 'assigned',
  IN_PROGRESS: 'in_progress',
  RESOLVED: 'resolved',
  REJECTED: 'rejected',
  CLOSED: 'closed',
};

// Report Priority
export const REPORT_PRIORITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  CRITICAL: 'critical',
};

// User Roles
export const USER_ROLES = {
  CITIZEN: 'citizen',
  STAFF: 'staff',
  SUPERVISOR: 'supervisor',
  ADMIN: 'admin',
};

// Languages
export const LANGUAGES = [
  { code: 'hindi', label: 'हिंदी', name: 'Hindi' },
  { code: 'english', label: 'English', name: 'English' },
  { code: 'local', label: 'स्थानीय', name: 'Local' },
];

// Media Types
export const MEDIA_TYPES = {
  IMAGE: 'image',
  VIDEO: 'video',
  AUDIO: 'audio',
  DOCUMENT: 'document',
};

// File Size Limits (in bytes)
export const FILE_LIMITS = {
  IMAGE_MAX_SIZE: 10 * 1024 * 1024, // 10MB
  VIDEO_MAX_SIZE: 50 * 1024 * 1024, // 50MB
  AUDIO_MAX_SIZE: 10 * 1024 * 1024, // 10MB
  DOCUMENT_MAX_SIZE: 5 * 1024 * 1024, // 5MB
  TOTAL_FILES_LIMIT: 10,
};

// AsyncStorage Keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: '@auth_token',
  USER_DATA: '@user_data',
  LANGUAGE: '@language',
  THEME: '@theme',
  OFFLINE_REPORTS: '@offline_reports',
  DRAFT_REPORTS: '@draft_reports',
  LAST_SYNC: '@last_sync',
  ONBOARDING_COMPLETE: '@onboarding_complete',
};

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your internet connection.',
  INVALID_CREDENTIALS: 'Invalid phone number or password.',
  UNAUTHORIZED: 'You are not authorized. Please check your credentials and try again.',
  PHONE_REQUIRED: 'Phone number is required.',
  PASSWORD_REQUIRED: 'Password is required.',
  PASSWORD_WEAK: 'Password must contain at least one lowercase, one uppercase, and one number.',
  NAME_REQUIRED: 'Name is required.',
  TITLE_REQUIRED: 'Report title is required.',
  DESCRIPTION_REQUIRED: 'Report description is required.',
  CATEGORY_REQUIRED: 'Please select a category.',
  LOCATION_REQUIRED: 'Location is required.',
  MEDIA_UPLOAD_FAILED: 'Failed to upload media files.',
  CAMERA_PERMISSION: 'Camera permission is required to take photos.',
  LOCATION_PERMISSION: 'Location permission is required to get your current location.',
  STORAGE_PERMISSION: 'Storage permission is required to save photos.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
  REPORT_CREATED: 'Report submitted successfully!',
  PROFILE_UPDATED: 'Profile updated successfully!',
  PASSWORD_CHANGED: 'Password changed successfully!',
  LOGIN_SUCCESS: 'Login successful!',
  LOGOUT_SUCCESS: 'Logged out successfully!',
  REGISTRATION_SUCCESS: 'Registration successful!',
};

// Validation Rules
export const VALIDATION = {
  PHONE_REGEX: /^[6-9]\d{9}$/,
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 6,
  PASSWORD_REGEX: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 100,
  TITLE_MIN_LENGTH: 5,
  TITLE_MAX_LENGTH: 200,
  DESCRIPTION_MIN_LENGTH: 10,
  DESCRIPTION_MAX_LENGTH: 2000,
};

// Notification Types
export const NOTIFICATION_TYPES = {
  REPORT_STATUS_UPDATE: 'report_status_update',
  REPORT_COMMENT: 'report_comment',
  REPORT_ASSIGNED: 'report_assigned',
  SYSTEM_UPDATE: 'system_update',
};

// Sync Status
export const SYNC_STATUS = {
  PENDING: 'pending',
  SYNCING: 'syncing',
  SYNCED: 'synced',
  FAILED: 'failed',
};

// App States
export const APP_STATES = {
  LOADING: 'loading',
  AUTHENTICATED: 'authenticated',
  UNAUTHENTICATED: 'unauthenticated',
  ERROR: 'error',
};

// Screen Names
export const SCREENS = {
  // Auth Stack
  LOGIN: 'Login',
  REGISTER: 'Register',
  FORGOT_PASSWORD: 'ForgotPassword',
  
  // Main App Stack
  HOME: 'Home',
  CREATE_REPORT: 'CreateReport',
  REPORT_DETAIL: 'ReportDetail',
  MY_REPORTS: 'MyReports',
  PROFILE: 'Profile',
  SETTINGS: 'Settings',
  
  // Tab Navigation
  HOME_TAB: 'HomeTab',
  REPORTS_TAB: 'ReportsTab',
  CREATE_TAB: 'CreateTab',
  PROFILE_TAB: 'ProfileTab',
  
  // Staff/Admin Screens
  DASHBOARD: 'Dashboard',
  MANAGE_REPORTS: 'ManageReports',
  MANAGE_USERS: 'ManageUsers',
  ANALYTICS: 'Analytics',
};

export default {
  APP_NAME,
  VERSION,
  COLORS,
  TYPOGRAPHY,
  SPACING,
  BORDER_RADIUS,
  SHADOW,
  REPORT_CATEGORIES,
  REPORT_STATUS,
  REPORT_PRIORITY,
  USER_ROLES,
  LANGUAGES,
  MEDIA_TYPES,
  FILE_LIMITS,
  STORAGE_KEYS,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  VALIDATION,
  NOTIFICATION_TYPES,
  SYNC_STATUS,
  APP_STATES,
  SCREENS,
};
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { buildAPIUrl } from '../constants/config';

const API_CONFIG = {
  BASE_URL: buildAPIUrl(),
  TIMEOUT: 10000, // 10 seconds
  RETRY_ATTEMPTS: 3
};

// Debug: Log the API URL being used
console.log('API Base URL:', API_CONFIG.BASE_URL);

// Create axios instance
const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('@auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const { response } = error;
    
    // Handle 401 errors (unauthorized) - clear token and redirect to login
    if (response?.status === 401) {
      try {
        await AsyncStorage.multiRemove(['@auth_token', '@user_data']);
        // You can add navigation to login screen here
        // NavigationService.reset('Login');
      } catch (storageError) {
        console.error('Error clearing auth data:', storageError);
      }
    }
    
    // Handle network errors
    if (error.code === 'NETWORK_ERROR' || !response) {
      return Promise.reject({
        ...error,
        message: 'Network error. Please check your internet connection.',
      });
    }
    
    return Promise.reject(error);
  }
);

// API Methods
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  staffLogin: (credentials) => api.post('/auth/staff-login', credentials),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.post('/auth/change-password', data),
  logout: () => api.post('/auth/logout'),
};

export const reportsAPI = {
  createReport: (reportData, mediaFiles) => {
    const formData = new FormData();
    
    // Debug: Log what we're about to send
    console.log('Creating report with data:', reportData);
    console.log('Media files:', mediaFiles);
    
    // Add report data - handle nested objects properly
    Object.keys(reportData).forEach(key => {
      if (key === 'location' && typeof reportData[key] === 'object') {
        // Handle location as nested fields
        Object.keys(reportData[key]).forEach(locationKey => {
          if (reportData[key][locationKey] !== null && reportData[key][locationKey] !== undefined) {
            formData.append(`location.${locationKey}`, reportData[key][locationKey]);
          }
        });
      } else if (typeof reportData[key] === 'object') {
        formData.append(key, JSON.stringify(reportData[key]));
      } else if (reportData[key] !== null && reportData[key] !== undefined) {
        // Convert numbers to strings for FormData
        formData.append(key, String(reportData[key]));
      }
    });
    
    // Add media files
    if (mediaFiles && mediaFiles.length > 0) {
      mediaFiles.forEach((file, index) => {
        formData.append('media', {
          uri: file.uri,
          type: file.type,
          name: file.name || `media_${index}.${file.type.split('/')[1]}`,
        });
      });
    }
    
    return api.post('/reports', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  
  getReports: (params = {}) => api.get('/reports', { params }),
  getReport: (id) => api.get(`/reports/${id}`),
  updateReportStatus: (id, data) => api.patch(`/reports/${id}`, data),
  addComment: (id, comment) => api.post(`/reports/${id}/comments`, comment),
  assignReport: (id, assignedTo) => api.put(`/reports/${id}/assign`, { assignedTo }),
  getDashboardStats: () => api.get('/reports/stats/dashboard'),
};

export const usersAPI = {
  getProfile: () => api.get('/users/profile'),
  getUsers: (params = {}) => api.get('/users', { params }),
  getStaff: () => api.get('/users/staff'),
  getUser: (id) => api.get(`/users/${id}`),
  updateUser: (id, data) => api.put(`/users/${id}`, data),
  createStaff: (data) => api.post('/users/staff', data),
  deleteUser: (id) => api.delete(`/users/${id}`),
  getUserStats: () => api.get('/users/stats/dashboard'),
};

// Utility functions
export const handleAPIError = (error) => {
  if (error.response) {
    // Server responded with error status
    const { status, data } = error.response;
    
    // Handle specific status codes
    let errorMessage = data.message || 'An error occurred';
    
    if (status === 401) {
      errorMessage = 'You are not authorized. Please check your credentials and try again.';
    } else if (status === 403) {
      errorMessage = 'Access denied. You do not have permission to perform this action.';
    } else if (status === 404) {
      errorMessage = 'The requested resource was not found.';
    } else if (status === 500) {
      errorMessage = 'Server error. Please try again later.';
    }
    
    return {
      message: errorMessage,
      status,
      errors: data.errors || null,
    };
  } else if (error.request) {
    // Network error
    return {
      message: 'Network error. Please check your internet connection.',
      status: null,
      errors: null,
    };
  } else {
    // Other error
    return {
      message: error.message || 'An unexpected error occurred',
      status: null,
      errors: null,
    };
  }
};

export const isOnline = async () => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);
    
    const response = await fetch(API_CONFIG.BASE_URL + '/health', {
      method: 'HEAD',
      signal: controller.signal
    });
    
    clearTimeout(timeoutId);
    return response.ok;
  } catch (error) {
    return false;
  }
};

export default api;
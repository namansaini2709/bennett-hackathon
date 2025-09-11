import Constants from 'expo-constants';

// Get environment variables from .env file
const { manifest } = Constants;
const extra = manifest?.extra || {};

export const API_CONFIG = {
  PORT: extra.API_PORT || process.env.API_PORT || '3031',
  HOST_IP: extra.API_HOST_IP || process.env.API_HOST_IP || '192.168.1.11',
  LOCALHOST: extra.API_LOCALHOST || process.env.API_LOCALHOST || 'localhost',
  EMULATOR_HOST: extra.API_EMULATOR_HOST || process.env.API_EMULATOR_HOST || '10.0.2.2',
  PATH: extra.API_PATH || process.env.API_PATH || '/api',
};

export const ENVIRONMENT = {
  NODE_ENV: extra.NODE_ENV || process.env.NODE_ENV || 'development',
  IS_DEV: __DEV__,
};

export const CLOUDINARY_CONFIG = {
  CLOUD_NAME: extra.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME,
  API_KEY: extra.CLOUDINARY_API_KEY || process.env.CLOUDINARY_API_KEY,
  API_SECRET: extra.CLOUDINARY_API_SECRET || process.env.CLOUDINARY_API_SECRET,
};

export const FIREBASE_CONFIG = {
  API_KEY: extra.FIREBASE_API_KEY || process.env.FIREBASE_API_KEY,
  AUTH_DOMAIN: extra.FIREBASE_AUTH_DOMAIN || process.env.FIREBASE_AUTH_DOMAIN,
  PROJECT_ID: extra.FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID,
  STORAGE_BUCKET: extra.FIREBASE_STORAGE_BUCKET || process.env.FIREBASE_STORAGE_BUCKET,
  MESSAGING_SENDER_ID: extra.FIREBASE_MESSAGING_SENDER_ID || process.env.FIREBASE_MESSAGING_SENDER_ID,
  APP_ID: extra.FIREBASE_APP_ID || process.env.FIREBASE_APP_ID,
};

export const MAPS_CONFIG = {
  GOOGLE_API_KEY: extra.GOOGLE_MAPS_API_KEY || process.env.GOOGLE_MAPS_API_KEY,
};

// Helper function to build API URL
export const buildAPIUrl = () => {
  const { PORT, HOST_IP, LOCALHOST, EMULATOR_HOST, PATH } = API_CONFIG;
  
  if (!ENVIRONMENT.IS_DEV) {
    return `https://your-production-api.com${PATH}`;
  }
  
  const isWeb = typeof window !== 'undefined';
  const isAndroidEmulator = typeof navigator !== 'undefined' && 
    navigator.userAgent && 
    navigator.userAgent.includes('Android');
  
  // For development, always use network IP for better compatibility
  // This ensures desktop testing works with the network-accessible backend
  if (isWeb) {
    // For web/desktop development, use network IP instead of localhost
    // This allows desktop browser to connect to backend running on network IP
    return `http://${HOST_IP}:${PORT}${PATH}`;
  }
  
  if (isAndroidEmulator) {
    return `http://${EMULATOR_HOST}:${PORT}${PATH}`;
  }
  
  // For physical devices, use network IP
  return `http://${HOST_IP}:${PORT}${PATH}`;
};

export default {
  API_CONFIG,
  ENVIRONMENT,
  CLOUDINARY_CONFIG,
  FIREBASE_CONFIG,
  MAPS_CONFIG,
  buildAPIUrl,
};
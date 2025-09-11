import { useState, useEffect, useContext, createContext } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { authAPI, handleAPIError } from '../config/api';
import { STORAGE_KEYS } from '../constants';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  // Initialize auth state from storage
  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      setIsLoading(true);
      const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      const userData = await AsyncStorage.getItem(STORAGE_KEYS.USER_DATA);

      if (token && userData) {
        const parsedUserData = JSON.parse(userData);
        setUser(parsedUserData);
        setIsAuthenticated(true);
        
        // Verify token is still valid by fetching profile
        try {
          const response = await authAPI.getProfile();
          if (response.data.success) {
            setUser(response.data.data.user);
          }
        } catch (profileError) {
          // Token is invalid, clear auth state
          await clearAuthData();
        }
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
      await clearAuthData();
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (phone, password) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await authAPI.login({ phone, password });
      
      if (response.data.success) {
        const { user: userData, token } = response.data.data;
        
        // Store auth data
        await AsyncStorage.multiSet([
          [STORAGE_KEYS.AUTH_TOKEN, token],
          [STORAGE_KEYS.USER_DATA, JSON.stringify(userData)],
        ]);
        
        setUser(userData);
        setIsAuthenticated(true);
        
        return { success: true, user: userData };
      } else {
        throw new Error(response.data.message || 'Login failed');
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      setError(errorData.message);
      return { success: false, error: errorData.message };
    } finally {
      setIsLoading(false);
    }
  };

  const staffLogin = async (phone, password) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await authAPI.staffLogin({ phone, password });
      
      if (response.data.success) {
        const { user: userData, token } = response.data.data;
        
        // Store auth data
        await AsyncStorage.multiSet([
          [STORAGE_KEYS.AUTH_TOKEN, token],
          [STORAGE_KEYS.USER_DATA, JSON.stringify(userData)],
        ]);
        
        setUser(userData);
        setIsAuthenticated(true);
        
        return { success: true, user: userData };
      } else {
        throw new Error(response.data.message || 'Staff login failed');
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      setError(errorData.message);
      return { success: false, error: errorData.message };
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setIsLoading(true);
      setError(null);

      const response = await authAPI.register(userData);
      
      if (response.data.success) {
        const { user: newUser, token } = response.data.data;
        
        // Store auth data
        await AsyncStorage.multiSet([
          [STORAGE_KEYS.AUTH_TOKEN, token],
          [STORAGE_KEYS.USER_DATA, JSON.stringify(newUser)],
        ]);
        
        setUser(newUser);
        setIsAuthenticated(true);
        
        return { success: true, user: newUser };
      } else {
        throw new Error(response.data.message || 'Registration failed');
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      
      // Check if it's a validation error with specific details
      let errorMessage = errorData.message;
      if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
        // Use the first validation error message
        errorMessage = error.response.data.errors[0]?.message || errorData.message;
      }
      
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      
      // Call logout API
      try {
        await authAPI.logout();
      } catch (logoutError) {
        // Continue with local logout even if API call fails
        console.warn('Logout API call failed:', logoutError);
      }
      
      // Clear auth state and storage
      await clearAuthData();
      
      return { success: true };
    } catch (error) {
      console.error('Logout error:', error);
      // Still clear local data even if there's an error
      await clearAuthData();
      return { success: true };
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (profileData) => {
    try {
      setError(null);
      
      const response = await authAPI.updateProfile(profileData);
      
      if (response.data.success) {
        const updatedUser = response.data.data.user;
        
        // Update stored user data
        await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(updatedUser));
        setUser(updatedUser);
        
        return { success: true, user: updatedUser };
      } else {
        throw new Error(response.data.message || 'Profile update failed');
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      setError(errorData.message);
      return { success: false, error: errorData.message };
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      setError(null);
      
      const response = await authAPI.changePassword({
        currentPassword,
        newPassword,
      });
      
      if (response.data.success) {
        return { success: true };
      } else {
        throw new Error(response.data.message || 'Password change failed');
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      setError(errorData.message);
      return { success: false, error: errorData.message };
    }
  };

  const clearAuthData = async () => {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.AUTH_TOKEN,
        STORAGE_KEYS.USER_DATA,
      ]);
      
      setUser(null);
      setIsAuthenticated(false);
      setError(null);
    } catch (error) {
      console.error('Error clearing auth data:', error);
    }
  };

  const refreshProfile = async () => {
    try {
      const response = await authAPI.getProfile();
      
      if (response.data.success) {
        const updatedUser = response.data.data.user;
        
        await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(updatedUser));
        setUser(updatedUser);
        
        return { success: true, user: updatedUser };
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      return { success: false, error: errorData.message };
    }
  };

  const value = {
    user,
    isAuthenticated,
    isLoading,
    error,
    login,
    staffLogin,
    register,
    logout,
    updateProfile,
    changePassword,
    refreshProfile,
    clearAuthData,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'expo-camera';
import { Platform } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING, REPORT_CATEGORIES, VALIDATION, ERROR_MESSAGES } from '../../constants';
import { reportsAPI, handleAPIError } from '../../config/api';

const CreateReportScreen = ({ navigation }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    location: {
      address: '',
      city: 'Ranchi',
      state: 'Jharkhand',
    },
    latitude: null,
    longitude: null,
    priority: 'medium',
  });
  const [errors, setErrors] = useState({});
  const [mediaFiles, setMediaFiles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    requestLocationPermission();
  }, []);

  const requestLocationPermission = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        getCurrentLocation();
      }
    } catch (error) {
      console.error('Location permission error:', error);
    }
  };

  const getCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      
      // For web, try browser geolocation API first
      if (Platform.OS === 'web') {
        if (!navigator.geolocation) {
          Alert.alert(
            'Location Not Supported',
            'Geolocation is not supported by this browser. Please enter your location manually.',
            [{ text: 'OK', onPress: () => setShowLocationPicker(true) }]
          );
          return;
        }

        // Check if we're on HTTPS or localhost
        const isSecureContext = window.isSecureContext || window.location.protocol === 'https:' || window.location.hostname === 'localhost';
        if (!isSecureContext) {
          Alert.alert(
            'HTTPS Required',
            'Location access requires a secure connection (HTTPS). Please use the manual location picker to enter your location.',
            [{ text: 'OK', onPress: () => setShowLocationPicker(true) }]
          );
          return;
        }

        // Request permission and get location
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            
            setFormData(prev => ({
              ...prev,
              latitude,
              longitude
            }));

            // Try reverse geocoding
            try {
              const reverseGeocode = await Location.reverseGeocodeAsync({ 
                latitude, 
                longitude 
              });
              
              if (reverseGeocode.length > 0) {
                const address = reverseGeocode[0];
                const addressString = [
                  address.name,
                  address.street, 
                  address.subregion,
                  address.city || 'Ranchi'
                ].filter(Boolean).join(', ');
                
                setFormData(prev => ({
                  ...prev,
                  location: {
                    ...prev.location,
                    address: addressString,
                    city: address.city || 'Ranchi',
                    state: address.region || 'Jharkhand'
                  }
                }));
                
                Alert.alert('Success', 'Current location updated successfully!');
              } else {
                // Fallback to coordinates
                setFormData(prev => ({
                  ...prev,
                  location: {
                    ...prev.location,
                    address: `Location: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
                  }
                }));
                Alert.alert('Location Found', 'Location coordinates saved.');
              }
            } catch (geocodeError) {
              console.warn('Reverse geocoding failed:', geocodeError);
              setFormData(prev => ({
                ...prev,
                location: {
                  ...prev.location,
                  address: `Location: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
                }
              }));
              Alert.alert('Location Found', 'Location coordinates saved.');
            }
          },
          (error) => {
            console.error('Browser geolocation error:', error);
            let message = 'Unable to get your location. ';
            let title = 'Location Error';
            
            switch (error.code) {
              case error.PERMISSION_DENIED:
                // Check if it's the HTTPS requirement issue
                if (error.message && error.message.includes('secure origins')) {
                  title = 'HTTPS Required';
                  message = 'Location access requires a secure connection (HTTPS). Please try using the manual location picker instead.';
                } else {
                  message += 'Please allow location access in your browser and try again.';
                }
                break;
              case error.POSITION_UNAVAILABLE:
                message += 'Location information is unavailable.';
                break;
              case error.TIMEOUT:
                message += 'Location request timed out.';
                break;
              default:
                message += 'Please try again or enter your location manually.';
            }
            
            Alert.alert(
              title,
              message,
              [
                { text: 'Try Again', onPress: getCurrentLocation },
                { text: 'Enter Manually', onPress: () => setShowLocationPicker(true) }
              ]
            );
          },
          {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 60000
          }
        );
        return;
      }

      // For mobile devices, use Expo Location
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission Required', 
          'Location permission is required to get your current location.',
          [
            { text: 'Cancel' },
            { text: 'Enter Manually', onPress: () => setShowLocationPicker(true) }
          ]
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout: 10000,
      });
      const { latitude, longitude } = location.coords;
      
      setFormData(prev => ({
        ...prev,
        latitude,
        longitude
      }));

      // Reverse geocode to get address
      try {
        const reverseGeocode = await Location.reverseGeocodeAsync({ 
          latitude, 
          longitude 
        });
        
        if (reverseGeocode.length > 0) {
          const address = reverseGeocode[0];
          const addressString = [
            address.name,
            address.street, 
            address.subregion,
            address.city || 'Ranchi'
          ].filter(Boolean).join(', ');
          
          setFormData(prev => ({
            ...prev,
            location: {
              ...prev.location,
              address: addressString,
              city: address.city || 'Ranchi',
              state: address.region || 'Jharkhand'
            }
          }));
          
          Alert.alert('Success', 'Current location updated successfully!');
        }
      } catch (geocodeError) {
        console.warn('Reverse geocoding failed:', geocodeError);
        setFormData(prev => ({
          ...prev,
          location: {
            ...prev.location,
            address: `Location: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
          }
        }));
        Alert.alert('Location Found', 'Location coordinates saved.');
      }
    } catch (error) {
      console.error('Location error:', error);
      Alert.alert(
        'Location Error', 
        'Unable to get current location. Please try again or enter your location manually.',
        [
          { text: 'Try Again', onPress: getCurrentLocation },
          { text: 'Enter Manually', onPress: () => setShowLocationPicker(true) }
        ]
      );
    } finally {
      setLocationLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFormData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setFormData(prev => ({ ...prev, [field]: value }));
    }
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = ERROR_MESSAGES.TITLE_REQUIRED;
    } else if (formData.title.trim().length < VALIDATION.TITLE_MIN_LENGTH) {
      newErrors.title = `Title must be at least ${VALIDATION.TITLE_MIN_LENGTH} characters`;
    }

    if (!formData.description.trim()) {
      newErrors.description = ERROR_MESSAGES.DESCRIPTION_REQUIRED;
    } else if (formData.description.trim().length < VALIDATION.DESCRIPTION_MIN_LENGTH) {
      newErrors.description = `Description must be at least ${VALIDATION.DESCRIPTION_MIN_LENGTH} characters`;
    }

    if (!formData.category) {
      newErrors.category = ERROR_MESSAGES.CATEGORY_REQUIRED;
    }

    if (!formData.location.address.trim()) {
      newErrors.location = ERROR_MESSAGES.LOCATION_REQUIRED;
    }

    if (!formData.latitude || !formData.longitude) {
      newErrors.location = 'Location coordinates are required. Please use "Current Location" or "Search" to set your location.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const selectCategory = (categoryId) => {
    setFormData(prev => ({ ...prev, category: categoryId }));
    setShowCategoryModal(false);
  };

  const takePicture = async () => {
    try {
      const { status } = await Camera.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Camera permission is required to take photos.');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled) {
        setMediaFiles(prev => [...prev, result.assets[0]]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take picture');
    }
  };

  const selectFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        quality: 0.8,
      });

      if (!result.canceled) {
        setMediaFiles(prev => [...prev, ...result.assets]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to select images');
    }
  };

  const removeMedia = (index) => {
    setMediaFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);
      
      // Debug: Log the form data being sent
      console.log('Sending report data:', formData);
      console.log('Media files:', mediaFiles);
      
      // Call the API to create the report
      const result = await reportsAPI.createReport(formData, mediaFiles);
      
      // Debug: Log the entire response structure
      console.log('Full API Response:', result);
      console.log('Response data:', result.data);
      console.log('Success flag:', result.data?.success);
      
      // Temporary alert for debugging
      Alert.alert('Debug', `Response received. Success: ${result.data?.success}`);
      
      if (result.data.success) {
        Alert.alert(
          'Success',
          'Your report has been submitted successfully!',
          [
            {
              text: 'OK',
              onPress: () => {
                navigation.navigate('Home');
                // Reset form
                setFormData({
                  title: '',
                  description: '',
                  category: '',
                  location: { address: '', city: 'Ranchi', state: 'Jharkhand' },
                  latitude: null,
                  longitude: null,
                  priority: 'medium',
                });
                setMediaFiles([]);
              }
            }
          ]
        );
      } else {
        console.log('Success condition not met. Response:', result.data);
        Alert.alert('Error', result.data.message || 'Failed to submit report. Please try again.');
      }
    } catch (error) {
      console.error('Report submission error:', error);
      console.error('Error response:', error.response?.data);
      
      const errorData = handleAPIError(error);
      let errorMessage = errorData.message;
      
      // Show validation errors if available
      if (error.response?.data?.errors && Array.isArray(error.response.data.errors)) {
        const validationErrors = error.response.data.errors.map(err => `${err.field}: ${err.message}`);
        errorMessage += '\n\nValidation errors:\n' + validationErrors.join('\n');
      }
      
      Alert.alert('Error', errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const selectManualLocation = (locationText) => {
    setFormData(prev => ({
      ...prev,
      location: {
        ...prev.location,
        address: locationText,
      }
    }));
    setShowLocationPicker(false);
    setSearchQuery('');
  };

  const renderLocationPickerModal = () => (
    <Modal
      visible={showLocationPicker}
      transparent
      animationType="slide"
      onRequestClose={() => setShowLocationPicker(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Location</Text>
            <TouchableOpacity onPress={() => setShowLocationPicker(false)}>
              <Ionicons name="close" size={24} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          
          <View style={styles.locationPickerContent}>
            <Text style={styles.label}>Search or enter location manually:</Text>
            <TextInput
              style={styles.locationSearchInput}
              placeholder="Type location (e.g., Main Road, Ranchi)"
              value={searchQuery}
              onChangeText={setSearchQuery}
              autoFocus
            />
            
            <TouchableOpacity
              style={styles.useLocationButton}
              onPress={() => selectManualLocation(searchQuery)}
              disabled={!searchQuery.trim()}
            >
              <Text style={[styles.useLocationButtonText, !searchQuery.trim() && styles.disabledText]}>
                Use This Location
              </Text>
            </TouchableOpacity>

            <View style={styles.divider}>
              <Text style={styles.dividerText}>OR</Text>
            </View>

            <TouchableOpacity
              style={styles.tryLocationButton}
              onPress={() => {
                setShowLocationPicker(false);
                getCurrentLocation();
              }}
            >
              <Ionicons name="location" size={20} color={COLORS.primary} />
              <Text style={styles.tryLocationButtonText}>Try Current Location Again</Text>
            </TouchableOpacity>

            <Text style={styles.suggestionTitle}>Common locations in Ranchi:</Text>
            <ScrollView style={styles.suggestionList}>
              {[
                'Main Road, Ranchi',
                'Station Road, Ranchi',
                'Circular Road, Ranchi',
                'Albert Ekka Chowk, Ranchi',
                'Firayalal Chowk, Ranchi',
                'Harmu, Ranchi',
                'Doranda, Ranchi',
                'Morabadi, Ranchi'
              ].map((location, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.suggestionItem}
                  onPress={() => selectManualLocation(location)}
                >
                  <Ionicons name="location-outline" size={16} color={COLORS.textSecondary} />
                  <Text style={styles.suggestionText}>{location}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </View>
    </Modal>
  );

  const renderCategoryModal = () => (
    <Modal
      visible={showCategoryModal}
      transparent
      animationType="slide"
      onRequestClose={() => setShowCategoryModal(false)}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Category</Text>
            <TouchableOpacity onPress={() => setShowCategoryModal(false)}>
              <Ionicons name="close" size={24} color={COLORS.textSecondary} />
            </TouchableOpacity>
          </View>
          <ScrollView style={styles.categoryList}>
            {REPORT_CATEGORIES.map((category) => (
              <TouchableOpacity
                key={category.id}
                style={styles.categoryItem}
                onPress={() => selectCategory(category.id)}
              >
                <Ionicons name={category.icon} size={24} color={COLORS.primary} />
                <Text style={styles.categoryLabel}>{category.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const selectedCategory = REPORT_CATEGORIES.find(cat => cat.id === formData.category);

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <View style={styles.content}>
        {/* Title Input */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Issue Title *</Text>
          <TextInput
            style={[styles.input, errors.title && styles.inputError]}
            placeholder="Brief description of the issue"
            value={formData.title}
            onChangeText={(value) => handleInputChange('title', value)}
            maxLength={VALIDATION.TITLE_MAX_LENGTH}
          />
          {errors.title && <Text style={styles.errorText}>{errors.title}</Text>}
        </View>

        {/* Category Selection */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Category *</Text>
          <TouchableOpacity
            style={[styles.categorySelector, errors.category && styles.inputError]}
            onPress={() => setShowCategoryModal(true)}
          >
            {selectedCategory ? (
              <View style={styles.selectedCategory}>
                <Ionicons name={selectedCategory.icon} size={24} color={COLORS.primary} />
                <Text style={styles.selectedCategoryText}>{selectedCategory.label}</Text>
              </View>
            ) : (
              <Text style={styles.placeholderText}>Select a category</Text>
            )}
            <Ionicons name="chevron-down" size={20} color={COLORS.textSecondary} />
          </TouchableOpacity>
          {errors.category && <Text style={styles.errorText}>{errors.category}</Text>}
        </View>

        {/* Description Input */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Description *</Text>
          <TextInput
            style={[styles.textArea, errors.description && styles.inputError]}
            placeholder="Provide detailed information about the issue"
            value={formData.description}
            onChangeText={(value) => handleInputChange('description', value)}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
            maxLength={VALIDATION.DESCRIPTION_MAX_LENGTH}
          />
          {errors.description && <Text style={styles.errorText}>{errors.description}</Text>}
        </View>

        {/* Location Section */}
        <View style={styles.inputContainer}>
          <View style={styles.locationHeader}>
            <Text style={styles.label}>Location *</Text>
            <View style={styles.locationButtons}>
              <TouchableOpacity
                style={[styles.locationButton, locationLoading && styles.locationButtonDisabled]}
                onPress={getCurrentLocation}
                disabled={locationLoading}
              >
                <Ionicons 
                  name={locationLoading ? "refresh" : "location"} 
                  size={16} 
                  color={locationLoading ? COLORS.textSecondary : COLORS.primary} 
                />
                <Text style={[styles.locationButtonText, locationLoading && styles.locationButtonTextDisabled]}>
                  {locationLoading ? 'Getting...' : 'Current'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.manualLocationButton}
                onPress={() => setShowLocationPicker(true)}
              >
                <Ionicons name="search" size={16} color={COLORS.primary} />
                <Text style={styles.locationButtonText}>Search</Text>
              </TouchableOpacity>
            </View>
          </View>
          <TextInput
            style={[styles.input, errors.location && styles.inputError]}
            placeholder="Enter the location of the issue"
            value={formData.location.address}
            onChangeText={(value) => handleInputChange('location.address', value)}
            multiline
          />
          {errors.location && <Text style={styles.errorText}>{errors.location}</Text>}
        </View>

        {/* Media Section */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Photos/Videos (Optional)</Text>
          <View style={styles.mediaButtons}>
            <TouchableOpacity style={styles.mediaButton} onPress={takePicture}>
              <Ionicons name="camera" size={20} color={COLORS.primary} />
              <Text style={styles.mediaButtonText}>Take Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.mediaButton} onPress={selectFromGallery}>
              <Ionicons name="images" size={20} color={COLORS.primary} />
              <Text style={styles.mediaButtonText}>Gallery</Text>
            </TouchableOpacity>
          </View>
          
          {mediaFiles.length > 0 && (
            <ScrollView horizontal style={styles.mediaPreview}>
              {mediaFiles.map((media, index) => (
                <View key={index} style={styles.mediaItem}>
                  <Image source={{ uri: media.uri }} style={styles.mediaImage} />
                  <TouchableOpacity
                    style={styles.removeMediaButton}
                    onPress={() => removeMedia(index)}
                  >
                    <Ionicons name="close-circle" size={20} color={COLORS.error} />
                  </TouchableOpacity>
                </View>
              ))}
            </ScrollView>
          )}
        </View>

        {/* Priority Selection */}
        <View style={styles.inputContainer}>
          <Text style={styles.label}>Priority</Text>
          <View style={styles.priorityButtons}>
            {['low', 'medium', 'high'].map((priority) => (
              <TouchableOpacity
                key={priority}
                style={[
                  styles.priorityButton,
                  formData.priority === priority && styles.priorityButtonActive
                ]}
                onPress={() => handleInputChange('priority', priority)}
              >
                <Text style={[
                  styles.priorityText,
                  formData.priority === priority && styles.priorityTextActive
                ]}>
                  {priority.charAt(0).toUpperCase() + priority.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[styles.submitButton, isLoading && styles.submitButtonDisabled]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          <Text style={styles.submitButtonText}>
            {isLoading ? 'Submitting...' : 'Submit Report'}
          </Text>
        </TouchableOpacity>
      </View>

      {renderLocationPickerModal()}
      {renderCategoryModal()}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.lg,
  },
  inputContainer: {
    marginBottom: SPACING.lg,
  },
  label: {
    ...TYPOGRAPHY.body2,
    color: COLORS.text,
    fontWeight: '500',
    marginBottom: SPACING.xs,
  },
  input: {
    ...TYPOGRAPHY.body1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    color: COLORS.text,
  },
  textArea: {
    ...TYPOGRAPHY.body1,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    color: COLORS.text,
    minHeight: 100,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  errorText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.error,
    marginTop: SPACING.xs,
  },
  categorySelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.md,
  },
  selectedCategory: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  selectedCategoryText: {
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
    marginLeft: SPACING.sm,
  },
  placeholderText: {
    ...TYPOGRAPHY.body1,
    color: COLORS.textSecondary,
  },
  locationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.xs,
  },
  locationButtons: {
    flexDirection: 'row',
    gap: SPACING.xs,
  },
  locationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 6,
  },
  locationButtonDisabled: {
    backgroundColor: COLORS.surface,
  },
  manualLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.primary,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 6,
  },
  locationButtonText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primary,
    marginLeft: SPACING.xs,
    fontWeight: '500',
  },
  locationButtonTextDisabled: {
    color: COLORS.textSecondary,
  },
  mediaButtons: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
  },
  mediaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
    marginRight: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  mediaButtonText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.primary,
    marginLeft: SPACING.xs,
  },
  mediaPreview: {
    marginTop: SPACING.sm,
  },
  mediaItem: {
    marginRight: SPACING.sm,
    position: 'relative',
  },
  mediaImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  removeMediaButton: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: COLORS.background,
    borderRadius: 10,
  },
  priorityButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  priorityButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: SPACING.xs,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  priorityButtonActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  priorityText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.text,
  },
  priorityTextActive: {
    color: COLORS.textLight,
  },
  submitButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    marginTop: SPACING.lg,
  },
  submitButtonDisabled: {
    backgroundColor: COLORS.textSecondary,
  },
  submitButtonText: {
    ...TYPOGRAPHY.button,
    color: COLORS.textLight,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '70%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
  },
  categoryList: {
    padding: SPACING.lg,
  },
  categoryItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  categoryLabel: {
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
    marginLeft: SPACING.md,
  },
  locationPickerContent: {
    backgroundColor: COLORS.background,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: SPACING.lg,
    maxHeight: '80%',
  },
  locationSearchInput: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginBottom: SPACING.md,
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
  },
  useLocationButton: {
    backgroundColor: COLORS.primary,
    paddingVertical: SPACING.md,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.md,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
    marginHorizontal: SPACING.md,
    backgroundColor: COLORS.background,
    paddingHorizontal: SPACING.sm,
  },
  tryLocationButton: {
    backgroundColor: COLORS.secondary,
    paddingVertical: SPACING.md,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  suggestionTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  suggestionList: {
    maxHeight: 200,
  },
  suggestionItem: {
    backgroundColor: COLORS.surface,
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.md,
    borderRadius: 8,
    marginBottom: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  suggestionText: {
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
  },
  disabledText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
  },
});

export default CreateReportScreen;
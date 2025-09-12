import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/useAuth';
import { COLORS, TYPOGRAPHY, SPACING, VALIDATION, ERROR_MESSAGES, LANGUAGES } from '../../constants';

const RegisterScreen = ({ navigation }) => {
  const { register, isLoading } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    language: 'hindi',
    address: '',
    city: 'Ranchi',
    pincode: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [registrationError, setRegistrationError] = useState(null);
  const [currentStep, setCurrentStep] = useState(1);

  const validateStep1 = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = ERROR_MESSAGES.NAME_REQUIRED;
    } else if (formData.name.trim().length < VALIDATION.NAME_MIN_LENGTH) {
      newErrors.name = `Name must be at least ${VALIDATION.NAME_MIN_LENGTH} characters`;
    } else if (formData.name.trim().length > VALIDATION.NAME_MAX_LENGTH) {
      newErrors.name = `Name cannot exceed ${VALIDATION.NAME_MAX_LENGTH} characters`;
    }

    if (!formData.phone.trim()) {
      newErrors.phone = ERROR_MESSAGES.PHONE_REQUIRED;
    } else if (!VALIDATION.PHONE_REGEX.test(formData.phone.trim())) {
      newErrors.phone = 'Please enter a valid Indian mobile number';
    }

    if (formData.email.trim() && !VALIDATION.EMAIL_REGEX.test(formData.email.trim())) {
      newErrors.email = 'Please enter a valid email address';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};

    if (!formData.password) {
      newErrors.password = ERROR_MESSAGES.PASSWORD_REQUIRED;
    } else if (formData.password.length < VALIDATION.PASSWORD_MIN_LENGTH) {
      newErrors.password = `Password must be at least ${VALIDATION.PASSWORD_MIN_LENGTH} characters`;
    } else if (!VALIDATION.PASSWORD_REGEX.test(formData.password)) {
      newErrors.password = ERROR_MESSAGES.PASSWORD_WEAK;
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (formData.pincode && !/^\d{6}$/.test(formData.pincode)) {
      newErrors.pincode = 'Please enter a valid 6-digit pincode';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep1()) {
      setCurrentStep(2);
    }
  };

  const handleBack = () => {
    setCurrentStep(1);
  };

  const handleRegister = async () => {
    if (!validateStep2()) {
      return;
    }

    try {
      setRegistrationError(null); // Clear any previous error
      const registrationData = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim() || undefined,
        password: formData.password,
        language: formData.language,
        address: formData.address.trim() || undefined,
        city: formData.city.trim(),
        pincode: formData.pincode || undefined,
      };

      const result = await register(registrationData);

      if (!result.success) {
        setRegistrationError(result.error || 'Unable to create account');
        Alert.alert('Registration Failed', result.error || 'Unable to create account');
      }
      // Navigation will be handled automatically by the AuthProvider
    } catch (error) {
      const errorMessage = 'An unexpected error occurred. Please try again.';
      setRegistrationError(errorMessage);
      Alert.alert('Error', errorMessage);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }));
    }
    // Clear registration error when user starts typing
    if (registrationError) {
      setRegistrationError(null);
    }
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Personal Information</Text>
      
      {/* Name Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Full Name *</Text>
        <View style={[styles.inputWrapper, errors.name && styles.inputError]}>
          <Ionicons name="person-outline" size={20} color={COLORS.textSecondary} />
          <TextInput
            style={styles.input}
            placeholder="Enter your full name"
            value={formData.name}
            onChangeText={(value) => handleInputChange('name', value)}
            autoCompleteType="name"
            textContentType="name"
            autoCapitalize="words"
          />
        </View>
        {errors.name && <Text style={styles.errorText}>{errors.name}</Text>}
      </View>

      {/* Phone Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Phone Number *</Text>
        <View style={[styles.inputWrapper, errors.phone && styles.inputError]}>
          <Ionicons name="call-outline" size={20} color={COLORS.textSecondary} />
          <TextInput
            style={styles.input}
            placeholder="Enter your mobile number"
            value={formData.phone}
            onChangeText={(value) => handleInputChange('phone', value)}
            keyboardType="phone-pad"
            maxLength={10}
            autoCompleteType="tel"
            textContentType="telephoneNumber"
          />
        </View>
        {errors.phone && <Text style={styles.errorText}>{errors.phone}</Text>}
      </View>

      {/* Email Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Email (Optional)</Text>
        <View style={[styles.inputWrapper, errors.email && styles.inputError]}>
          <Ionicons name="mail-outline" size={20} color={COLORS.textSecondary} />
          <TextInput
            style={styles.input}
            placeholder="Enter your email address"
            value={formData.email}
            onChangeText={(value) => handleInputChange('email', value)}
            keyboardType="email-address"
            autoCompleteType="email"
            textContentType="emailAddress"
            autoCapitalize="none"
          />
        </View>
        {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
      </View>

      {/* Language Selection */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Preferred Language</Text>
        <View style={styles.languageContainer}>
          {LANGUAGES.map((lang) => (
            <TouchableOpacity
              key={lang.code}
              style={[
                styles.languageButton,
                formData.language === lang.code && styles.languageButtonActive
              ]}
              onPress={() => handleInputChange('language', lang.code)}
            >
              <Text style={[
                styles.languageText,
                formData.language === lang.code && styles.languageTextActive
              ]}>
                {lang.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity style={styles.nextButton} onPress={handleNext}>
        <Text style={styles.nextButtonText}>Next</Text>
        <Ionicons name="chevron-forward" size={20} color={COLORS.textLight} />
      </TouchableOpacity>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Security & Location</Text>
      
      {/* Password Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Password *</Text>
        <View style={[styles.inputWrapper, errors.password && styles.inputError]}>
          <Ionicons name="lock-closed-outline" size={20} color={COLORS.textSecondary} />
          <TextInput
            style={styles.input}
            placeholder="Enter your password"
            value={formData.password}
            onChangeText={(value) => handleInputChange('password', value)}
            secureTextEntry={!showPassword}
            autoCompleteType="password"
            textContentType="newPassword"
          />
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            style={styles.eyeIcon}
          >
            <Ionicons
              name={showPassword ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={COLORS.textSecondary}
            />
          </TouchableOpacity>
        </View>
        {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
        {!errors.password && (
          <Text style={styles.hintText}>
            Password must contain at least one lowercase, uppercase, and number
          </Text>
        )}
      </View>

      {/* Confirm Password Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Confirm Password *</Text>
        <View style={[styles.inputWrapper, errors.confirmPassword && styles.inputError]}>
          <Ionicons name="lock-closed-outline" size={20} color={COLORS.textSecondary} />
          <TextInput
            style={styles.input}
            placeholder="Confirm your password"
            value={formData.confirmPassword}
            onChangeText={(value) => handleInputChange('confirmPassword', value)}
            secureTextEntry={!showConfirmPassword}
            autoCompleteType="password"
            textContentType="newPassword"
          />
          <TouchableOpacity
            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
            style={styles.eyeIcon}
          >
            <Ionicons
              name={showConfirmPassword ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={COLORS.textSecondary}
            />
          </TouchableOpacity>
        </View>
        {errors.confirmPassword && <Text style={styles.errorText}>{errors.confirmPassword}</Text>}
      </View>

      {/* Address Input */}
      <View style={styles.inputContainer}>
        <Text style={styles.label}>Address (Optional)</Text>
        <View style={styles.inputWrapper}>
          <Ionicons name="home-outline" size={20} color={COLORS.textSecondary} />
          <TextInput
            style={styles.input}
            placeholder="Enter your address"
            value={formData.address}
            onChangeText={(value) => handleInputChange('address', value)}
            multiline
            numberOfLines={2}
            textAlignVertical="top"
          />
        </View>
      </View>

      {/* City and Pincode */}
      <View style={styles.row}>
        <View style={[styles.inputContainer, { flex: 1, marginRight: SPACING.sm }]}>
          <Text style={styles.label}>City</Text>
          <View style={styles.inputWrapper}>
            <Ionicons name="location-outline" size={20} color={COLORS.textSecondary} />
            <TextInput
              style={styles.input}
              placeholder="City"
              value={formData.city}
              onChangeText={(value) => handleInputChange('city', value)}
            />
          </View>
        </View>
        <View style={[styles.inputContainer, { flex: 1, marginLeft: SPACING.sm }]}>
          <Text style={styles.label}>Pincode</Text>
          <View style={[styles.inputWrapper, errors.pincode && styles.inputError]}>
            <TextInput
              style={[styles.input, { marginLeft: 0 }]}
              placeholder="Pincode"
              value={formData.pincode}
              onChangeText={(value) => handleInputChange('pincode', value)}
              keyboardType="numeric"
              maxLength={6}
            />
          </View>
          {errors.pincode && <Text style={styles.errorText}>{errors.pincode}</Text>}
        </View>
      </View>

      {/* Registration Error */}
      {registrationError && (
        <View style={styles.registrationErrorContainer}>
          <Text style={styles.registrationErrorText}>{registrationError}</Text>
        </View>
      )}

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.backButton} onPress={handleBack}>
          <Ionicons name="chevron-back" size={20} color={COLORS.primary} />
          <Text style={styles.backButtonText}>Back</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.registerButton, isLoading && styles.registerButtonDisabled]}
          onPress={handleRegister}
          disabled={isLoading}
        >
          <Text style={styles.registerButtonText}>
            {isLoading ? 'Creating Account...' : 'Register'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 64 : 0}
    >
      <ScrollView 
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={true}
        bounces={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join Civic Reporter to report issues</Text>
        </View>

        {/* Progress Indicator */}
        <View style={styles.progressContainer}>
          <View style={[styles.progressStep, currentStep >= 1 && styles.progressStepActive]}>
            <Text style={[styles.progressText, currentStep >= 1 && styles.progressTextActive]}>1</Text>
          </View>
          <View style={[styles.progressLine, currentStep >= 2 && styles.progressLineActive]} />
          <View style={[styles.progressStep, currentStep >= 2 && styles.progressStepActive]}>
            <Text style={[styles.progressText, currentStep >= 2 && styles.progressTextActive]}>2</Text>
          </View>
        </View>

        {/* Form Steps */}
        {currentStep === 1 ? renderStep1() : renderStep2()}

        {/* Login Link */}
        <View style={styles.loginContainer}>
          <Text style={styles.loginText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.loginLink}>Login here</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SPACING.lg,
    paddingBottom: SPACING.xl * 2,
    minHeight: '100%',
  },
  header: {
    alignItems: 'center',
    // marginTop: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  subtitle: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.xl,
  },
  progressStep: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  progressStepActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  progressText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
    fontWeight: 'bold',
  },
  progressTextActive: {
    color: COLORS.textLight,
  },
  progressLine: {
    width: 40,
    height: 2,
    backgroundColor: COLORS.border,
    marginHorizontal: SPACING.sm,
  },
  progressLineActive: {
    backgroundColor: COLORS.primary,
  },
  stepContainer: {
    marginBottom: SPACING.lg,
  },
  stepTitle: {
    ...TYPOGRAPHY.h3,
    color: COLORS.text,
    textAlign: 'center',
    marginBottom: SPACING.lg,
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
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    minHeight: 48,
  },
  inputError: {
    borderColor: COLORS.error,
  },
  input: {
    ...TYPOGRAPHY.body1,
    flex: 1,
    marginLeft: SPACING.sm,
    color: COLORS.text,
  },
  eyeIcon: {
    padding: SPACING.xs,
  },
  errorText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.error,
    marginTop: SPACING.xs,
  },
  hintText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: SPACING.xs,
    fontStyle: 'italic',
  },
  languageContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  languageButton: {
    flex: 1,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: SPACING.xs,
  },
  languageButtonActive: {
    backgroundColor: COLORS.primary,
  },
  languageText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
  },
  languageTextActive: {
    color: COLORS.textLight,
  },
  row: {
    flexDirection: 'row',
  },
  nextButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.lg,
  },
  nextButtonText: {
    ...TYPOGRAPHY.button,
    color: COLORS.textLight,
    marginRight: SPACING.xs,
  },
  registrationErrorContainer: {
    backgroundColor: COLORS.error + '10',
    borderWidth: 1,
    borderColor: COLORS.error,
    borderRadius: 8,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    marginTop: SPACING.md,
  },
  registrationErrorText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.error,
    textAlign: 'center',
  },
  buttonContainer: {
    flexDirection: 'row',
    marginTop: SPACING.lg,
  },
  backButton: {
    flex: 1,
    paddingVertical: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  backButtonText: {
    ...TYPOGRAPHY.button,
    color: COLORS.primary,
    marginLeft: SPACING.xs,
  },
  registerButton: {
    flex: 2,
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: SPACING.sm,
  },
  registerButtonDisabled: {
    backgroundColor: COLORS.textSecondary,
  },
  registerButtonText: {
    ...TYPOGRAPHY.button,
    color: COLORS.textLight,
  },
  loginContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  loginText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
  },
  loginLink: {
    ...TYPOGRAPHY.body2,
    color: COLORS.primary,
    fontWeight: '500',
  },
});

export default RegisterScreen;
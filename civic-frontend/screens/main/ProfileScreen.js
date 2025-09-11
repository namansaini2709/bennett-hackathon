import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/useAuth';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

const ProfileScreen = ({ navigation }) => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout }
      ]
    );
  };

  const ProfileItem = ({ icon, title, value, onPress }) => (
    <TouchableOpacity style={styles.profileItem} onPress={onPress}>
      <View style={styles.profileItemLeft}>
        <Ionicons name={icon} size={24} color={COLORS.primary} />
        <View style={styles.profileItemText}>
          <Text style={styles.profileItemTitle}>{title}</Text>
          {value && <Text style={styles.profileItemValue}>{value}</Text>}
        </View>
      </View>
      <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
    </TouchableOpacity>
  );

  return (
    <ScrollView style={styles.container}>
      {/* User Info Header */}
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={40} color={COLORS.textLight} />
        </View>
        <Text style={styles.name}>{user?.name || 'User'}</Text>
        <Text style={styles.phone}>{user?.phone}</Text>
        <Text style={styles.role}>
          {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1) || 'Citizen'}
        </Text>
      </View>

      {/* Profile Options */}
      <View style={styles.section}>
        <ProfileItem
          icon="person-outline"
          title="Edit Profile"
          value="Update your personal information"
          onPress={() => {/* TODO: Navigate to edit profile */}}
        />
        <ProfileItem
          icon="lock-closed-outline"
          title="Change Password"
          value="Update your password"
          onPress={() => {/* TODO: Navigate to change password */}}
        />
        <ProfileItem
          icon="language-outline"
          title="Language"
          value={user?.language || 'Hindi'}
          onPress={() => {/* TODO: Navigate to language settings */}}
        />
      </View>

      <View style={styles.section}>
        <ProfileItem
          icon="document-text-outline"
          title="My Reports"
          value="View your submitted reports"
          onPress={() => navigation.navigate('MyReports')}
        />
        <ProfileItem
          icon="notifications-outline"
          title="Notifications"
          value="Manage notification settings"
          onPress={() => {/* TODO: Navigate to notification settings */}}
        />
        <ProfileItem
          icon="help-circle-outline"
          title="Help & Support"
          value="Get help and support"
          onPress={() => {/* TODO: Navigate to help */}}
        />
      </View>

      <View style={styles.section}>
        <ProfileItem
          icon="information-circle-outline"
          title="About"
          value="App version and information"
          onPress={() => {/* TODO: Navigate to about */}}
        />
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Ionicons name="log-out-outline" size={24} color={COLORS.error} />
          <Text style={styles.logoutText}>Logout</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    alignItems: 'center',
    padding: SPACING.xl,
    backgroundColor: COLORS.primary,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: SPACING.md,
  },
  name: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textLight,
    marginBottom: SPACING.xs,
  },
  phone: {
    ...TYPOGRAPHY.body2,
    color: COLORS.primaryLight,
    marginBottom: SPACING.xs,
  },
  role: {
    ...TYPOGRAPHY.caption,
    color: COLORS.primaryLight,
    backgroundColor: COLORS.primaryDark,
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
  },
  section: {
    backgroundColor: COLORS.surface,
    marginTop: SPACING.md,
    marginHorizontal: SPACING.lg,
    borderRadius: 12,
    overflow: 'hidden',
  },
  profileItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  profileItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  profileItemText: {
    marginLeft: SPACING.md,
    flex: 1,
  },
  profileItemTitle: {
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
    fontWeight: '500',
  },
  profileItemValue: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    justifyContent: 'center',
  },
  logoutText: {
    ...TYPOGRAPHY.body1,
    color: COLORS.error,
    fontWeight: '500',
    marginLeft: SPACING.sm,
  },
});

export default ProfileScreen;
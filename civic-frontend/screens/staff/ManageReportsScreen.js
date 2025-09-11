import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, TYPOGRAPHY, SPACING } from '../../constants';

const ManageReportsScreen = () => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Manage Reports</Text>
      <Text style={styles.placeholder}>Coming Soon...</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: SPACING.lg,
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    ...TYPOGRAPHY.h2,
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  placeholder: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
  },
});

export default ManageReportsScreen;
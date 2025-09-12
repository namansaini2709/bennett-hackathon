import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../hooks/useAuth';
import { reportsAPI, handleAPIError } from '../../config/api';
import { COLORS, TYPOGRAPHY, SPACING, REPORT_STATUS, SCREENS } from '../../constants';

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    loadReports();
  }, []);

  const loadReports = async (refresh = false) => {
    try {
      if (refresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }

      const response = await reportsAPI.getReports({
        page: 1,
        limit: 10,
        sortBy: 'createdAt',
        sortOrder: 'desc'
      });

      if (response.data.success) {
        setReports(response.data.data.reports);
      }
    } catch (error) {
      const errorData = handleAPIError(error);
      Alert.alert('Error', errorData.message);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const onRefresh = () => {
    loadReports(true);
  };

  const getStatusColor = (status) => {
    const statusColors = {
      [REPORT_STATUS.SUBMITTED]: COLORS.statusSubmitted,
      [REPORT_STATUS.ACKNOWLEDGED]: COLORS.statusAcknowledged,
      [REPORT_STATUS.ASSIGNED]: COLORS.statusAssigned,
      [REPORT_STATUS.IN_PROGRESS]: COLORS.statusInProgress,
      [REPORT_STATUS.RESOLVED]: COLORS.statusResolved,
      [REPORT_STATUS.REJECTED]: COLORS.statusRejected,
      [REPORT_STATUS.CLOSED]: COLORS.statusClosed,
    };
    return statusColors[status] || COLORS.textSecondary;
  };

  const formatStatus = (status) => {
    return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const renderReportCard = (report) => (
    <TouchableOpacity
      key={report._id}
      style={styles.reportCard}
      onPress={() => navigation.navigate(SCREENS.REPORT_DETAIL, { reportId: report._id })}
    >
      <View style={styles.reportHeader}>
        <Text style={styles.reportTitle} numberOfLines={1}>
          {report.title}
        </Text>
        <View style={[styles.statusBadge, { backgroundColor: getStatusColor(report.status) }]}>
          <Text style={styles.statusText}>{formatStatus(report.status)}</Text>
        </View>
      </View>
      
      <Text style={styles.reportDescription} numberOfLines={2}>
        {report.description}
      </Text>
      
      <View style={styles.reportFooter}>
        <View style={styles.categoryContainer}>
          <Ionicons name="pricetag-outline" size={14} color={COLORS.textSecondary} />
          <Text style={styles.categoryText}>
            {report.category?.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) || 'Other'}
          </Text>
        </View>
        <Text style={styles.timeText}>
          {new Date(report.createdAt).toLocaleDateString()}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const renderQuickStats = () => {
    const statusCounts = reports.reduce((acc, report) => {
      acc[report.status] = (acc[report.status] || 0) + 1;
      return acc;
    }, {});

    return (
      <View style={styles.statsContainer}>
        <Text style={styles.sectionTitle}>Your Reports Overview</Text>
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statNumber}>{reports.length}</Text>
            <Text style={styles.statLabel}>Total</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: COLORS.statusInProgress }]}>
              {statusCounts[REPORT_STATUS.IN_PROGRESS] || 0}
            </Text>
            <Text style={styles.statLabel}>In Progress</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={[styles.statNumber, { color: COLORS.statusResolved }]}>
              {statusCounts[REPORT_STATUS.RESOLVED] || 0}
            </Text>
            <Text style={styles.statLabel}>Resolved</Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      style={styles.container}
      refreshControl={
        <RefreshControl
          refreshing={isRefreshing}
          onRefresh={onRefresh}
          colors={[COLORS.primary]}
        />
      }
    >
      {/* Welcome Header */}
      <View style={styles.header}>
        <Text style={styles.welcomeText}>
          Welcome, {user?.name || 'Citizen'}!
        </Text>
        <Text style={styles.subtitleText}>
          Keep track of your civic reports
        </Text>
      </View>

      {/* Quick Action Button */}
      <TouchableOpacity
        style={styles.quickActionButton}
        onPress={() => navigation.navigate(SCREENS.CREATE_REPORT)}
      >
        <Ionicons name="add-circle" size={24} color={COLORS.textLight} />
        <Text style={styles.quickActionText}>Report New Issue</Text>
      </TouchableOpacity>

      {/* Quick Stats */}
      {reports.length > 0 && renderQuickStats()}

      {/* Recent Reports */}
      <View style={styles.reportsSection}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Reports</Text>
          <TouchableOpacity onPress={() => navigation.navigate(SCREENS.REPORTS_TAB)}>
            <Text style={styles.viewAllText}>View All</Text>
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Loading reports...</Text>
          </View>
        ) : reports.length > 0 ? (
          <View>
            {reports.slice(0, 3).map(renderReportCard)}
          </View>
        ) : (
          <View style={styles.emptyContainer}>
            <Ionicons name="document-outline" size={48} color={COLORS.textSecondary} />
            <Text style={styles.emptyTitle}>No Reports Yet</Text>
            <Text style={styles.emptySubtitle}>
              Start by reporting your first civic issue
            </Text>
            <TouchableOpacity
              style={styles.emptyButton}
              onPress={() => navigation.navigate(SCREENS.CREATE_REPORT)}
            >
              <Text style={styles.emptyButtonText}>Create Report</Text>
            </TouchableOpacity>
          </View>
        )}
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
    padding: SPACING.lg,
    backgroundColor: COLORS.primary,
  },
  welcomeText: {
    ...TYPOGRAPHY.h3,
    color: COLORS.textLight,
    marginBottom: SPACING.xs,
  },
  subtitleText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.primaryLight,
  },
  quickActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.secondary,
    margin: SPACING.lg,
    paddingVertical: SPACING.md,
    borderRadius: 12,
    elevation: 2,
    shadowColor: COLORS.text,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  quickActionText: {
    ...TYPOGRAPHY.button,
    color: COLORS.textLight,
    marginLeft: SPACING.sm,
  },
  statsContainer: {
    padding: SPACING.lg,
    paddingTop: 0,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 8,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: SPACING.xs,
  },
  statNumber: {
    ...TYPOGRAPHY.h2,
    color: COLORS.primary,
    marginBottom: SPACING.xs,
  },
  statLabel: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  reportsSection: {
    padding: SPACING.lg,
    paddingTop: 0,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
  },
  viewAllText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.primary,
    fontWeight: '500',
  },
  reportCard: {
    backgroundColor: COLORS.surface,
    padding: SPACING.md,
    borderRadius: 8,
    marginBottom: SPACING.sm,
    elevation: 1,
    shadowColor: COLORS.text,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  reportHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  reportTitle: {
    ...TYPOGRAPHY.body1,
    color: COLORS.text,
    fontWeight: '500',
    flex: 1,
    marginRight: SPACING.sm,
  },
  statusBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    borderRadius: 12,
  },
  statusText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textLight,
    fontWeight: '500',
    fontSize: 10,
  },
  reportDescription: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
    marginBottom: SPACING.sm,
    lineHeight: 20,
  },
  reportFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  categoryContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginLeft: SPACING.xs,
  },
  timeText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  loadingContainer: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  loadingText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
  },
  emptyContainer: {
    padding: SPACING.xl,
    alignItems: 'center',
  },
  emptyTitle: {
    ...TYPOGRAPHY.h4,
    color: COLORS.text,
    marginTop: SPACING.md,
    marginBottom: SPACING.sm,
  },
  emptySubtitle: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  emptyButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: 8,
  },
  emptyButtonText: {
    ...TYPOGRAPHY.body2,
    color: COLORS.textLight,
    fontWeight: '500',
  },
});

export default HomeScreen;
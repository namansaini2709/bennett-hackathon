import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import { SCREENS, COLORS } from '../constants';
import { useAuth } from '../hooks/useAuth';

// Auth Screens
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// Main App Screens
import HomeScreen from '../screens/main/HomeScreen';
import CreateReportScreen from '../screens/main/CreateReportScreen';
import ReportDetailScreen from '../screens/main/ReportDetailScreen';
import MyReportsScreen from '../screens/main/MyReportsScreen';
import ProfileScreen from '../screens/main/ProfileScreen';
import SettingsScreen from '../screens/main/SettingsScreen';

// Staff/Admin Screens
import DashboardScreen from '../screens/staff/DashboardScreen';
import ManageReportsScreen from '../screens/staff/ManageReportsScreen';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Auth Stack Navigator
const AuthStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: COLORS.background },
      }}
    >
      <Stack.Screen name={SCREENS.LOGIN} component={LoginScreen} />
      <Stack.Screen name={SCREENS.REGISTER} component={RegisterScreen} />
    </Stack.Navigator>
  );
};

// Main App Tab Navigator
const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === SCREENS.HOME_TAB) {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === SCREENS.REPORTS_TAB) {
            iconName = focused ? 'list' : 'list-outline';
          } else if (route.name === SCREENS.CREATE_TAB) {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          } else if (route.name === SCREENS.PROFILE_TAB) {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: COLORS.background,
          borderTopColor: COLORS.border,
          height: 60,
          paddingBottom: 5,
          paddingTop: 5,
        },
        headerStyle: {
          backgroundColor: COLORS.primary,
        },
        headerTintColor: COLORS.textLight,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tab.Screen
        name={SCREENS.HOME_TAB}
        component={HomeScreen}
        options={{
          title: 'Home',
          tabBarLabel: 'Home',
        }}
      />
      <Tab.Screen
        name={SCREENS.REPORTS_TAB}
        component={MyReportsScreen}
        options={{
          title: 'My Reports',
          tabBarLabel: 'Reports',
        }}
      />
      <Tab.Screen
        name={SCREENS.CREATE_TAB}
        component={CreateReportScreen}
        options={{
          title: 'Report Issue',
          tabBarLabel: 'Report',
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate(SCREENS.CREATE_REPORT);
          },
        })}
      />
      <Tab.Screen
        name={SCREENS.PROFILE_TAB}
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
};

// Staff Tab Navigator
const StaffTabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === SCREENS.DASHBOARD) {
            iconName = focused ? 'analytics' : 'analytics-outline';
          } else if (route.name === SCREENS.MANAGE_REPORTS) {
            iconName = focused ? 'folder' : 'folder-outline';
          } else if (route.name === SCREENS.PROFILE_TAB) {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: COLORS.background,
          borderTopColor: COLORS.border,
          height: 60,
          paddingBottom: 5,
          paddingTop: 5,
        },
        headerStyle: {
          backgroundColor: COLORS.primary,
        },
        headerTintColor: COLORS.textLight,
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      })}
    >
      <Tab.Screen
        name={SCREENS.DASHBOARD}
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
          tabBarLabel: 'Dashboard',
        }}
      />
      <Tab.Screen
        name={SCREENS.MANAGE_REPORTS}
        component={ManageReportsScreen}
        options={{
          title: 'Manage Reports',
          tabBarLabel: 'Reports',
        }}
      />
      <Tab.Screen
        name={SCREENS.PROFILE_TAB}
        component={ProfileScreen}
        options={{
          title: 'Profile',
          tabBarLabel: 'Profile',
        }}
      />
    </Tab.Navigator>
  );
};

// Main App Stack Navigator
const AppStack = () => {
  const { user } = useAuth();
  
  const isStaff = user?.role && ['staff', 'supervisor', 'admin'].includes(user.role);

  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: COLORS.background },
      }}
    >
      {isStaff ? (
        <Stack.Screen name="StaffTabs" component={StaffTabNavigator} />
      ) : (
        <Stack.Screen name="MainTabs" component={MainTabNavigator} />
      )}
      
      {/* Modal Screens */}
      <Stack.Screen
        name={SCREENS.CREATE_REPORT}
        component={CreateReportScreen}
        options={{
          headerShown: true,
          title: 'Report Issue',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.textLight,
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name={SCREENS.REPORT_DETAIL}
        component={ReportDetailScreen}
        options={{
          headerShown: true,
          title: 'Report Details',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.textLight,
          presentation: 'modal',
        }}
      />
      <Stack.Screen
        name={SCREENS.SETTINGS}
        component={SettingsScreen}
        options={{
          headerShown: true,
          title: 'Settings',
          headerStyle: { backgroundColor: COLORS.primary },
          headerTintColor: COLORS.textLight,
          presentation: 'modal',
        }}
      />
    </Stack.Navigator>
  );
};

// Main App Navigator
const AppNavigator = () => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    // You can show a loading screen here
    return null;
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <AppStack /> : <AuthStack />}
    </NavigationContainer>
  );
};

export default AppNavigator;
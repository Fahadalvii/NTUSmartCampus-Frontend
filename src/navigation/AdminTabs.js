import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, StyleSheet, Platform, Text } from 'react-native';
import { Feather, FontAwesome5, Ionicons } from '@expo/vector-icons';
import { COLORS } from '../utils/constants';

import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import AdminUsersScreen from '../screens/admin/AdminUsersScreen';
import AdminComplaintsScreen from '../screens/admin/AdminComplaintsScreen';
import ProfileScreen from '../screens/student/ProfileScreen'; // Temporarily used for Settings
import SettingsScreen from '../screens/student/SettingsScreen';
import useAdminStore from '../store/adminStore';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const SettingsStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="SettingsMain" component={ProfileScreen} />
    <Stack.Screen name="SettingsScreen" component={SettingsScreen} />
  </Stack.Navigator>
);

const TabIcon = ({ name, focused, pendingComplaints }) => {
  let IconComponent = FontAwesome5;
  let iconName = 'circle';
  let size = 20;

  if (name === 'Dashboard') {
    IconComponent = FontAwesome5;
    iconName = 'home';
  } else if (name === 'Users') {
    IconComponent = FontAwesome5;
    iconName = 'user-friends';
  } else if (name === 'Issues') {
    IconComponent = FontAwesome5;
    iconName = 'bullhorn';
  } else if (name === 'Settings') {
    IconComponent = FontAwesome5;
    iconName = 'cog';
  }

  return (
    <View style={[styles.tabIconWrapper, { minWidth: 60 }]}>
      <IconComponent 
        name={iconName} 
        size={size} 
        color={focused ? '#DC2626' : '#64748B'} 
        solid={focused}
      />
      <Text style={[styles.tabLabel, { color: focused ? '#DC2626' : '#64748B' }]}>{name}</Text>
      {name === 'Issues' && pendingComplaints > 0 && (
        <View style={styles.badgeContainer}>
          <Text style={styles.badgeText}>{pendingComplaints}</Text>
        </View>
      )}
    </View>
  );
};

const AdminTabs = () => {
  const { dashboardStats, allComplaints } = useAdminStore();
  
  // If we have loaded all complaints, calculate from there for most live view, else use dashboard summary
  const pendingCount = allComplaints.length > 0 
    ? allComplaints.filter(c => c.status === 'Pending').length 
    : (dashboardStats?.complaints?.pending || 0);

  return (
    <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarShowLabel: false,
      tabBarActiveTintColor: '#DC2626',
      tabBarInactiveTintColor: '#64748B',
      tabBarStyle: styles.tabBar,
      tabBarItemStyle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
      tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} pendingComplaints={pendingCount} />,
    })}
  >
    <Tab.Screen name="Dashboard" component={AdminDashboardScreen} />
    <Tab.Screen name="Users" component={AdminUsersScreen} />
    <Tab.Screen name="Issues" component={AdminComplaintsScreen} />
    <Tab.Screen name="Settings" component={SettingsStack} />
  </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    height: Platform.OS === 'ios' ? 85 : 65,
    paddingBottom: Platform.OS === 'ios' ? 25 : 5,
    paddingTop: 5,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -2 },
        shadowOpacity: 0.05,
        shadowRadius: 6,
      },
      android: {
        elevation: 10,
      },
      web: {
        boxShadow: '0 -2px 10px rgba(0,0,0,0.05)',
      }
    })
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '600',
    marginTop: 4,
  },
  tabIconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeContainer: {
    position: 'absolute',
    top: -6,
    right: -12,
    backgroundColor: '#DC2626',
    borderRadius: 10,
    paddingHorizontal: 4,
    paddingVertical: 1,
    minWidth: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  }
});

export default AdminTabs;


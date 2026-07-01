import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS } from '../utils/constants';

import TeacherHomeScreen from '../screens/teacher/TeacherHomeScreen';
import MarkAttendanceScreen from '../screens/teacher/MarkAttendanceScreen';
import PostNoticeScreen from '../screens/teacher/PostNoticeScreen';
import TeacherAppointmentsScreen from '../screens/teacher/TeacherAppointmentsScreen';
import ProfileScreen from '../screens/student/ProfileScreen';
import SettingsScreen from '../screens/student/SettingsScreen';
import UploadMarksScreen from '../screens/teacher/UploadMarksScreen';
import SetOfficeHoursScreen from '../screens/teacher/SetOfficeHoursScreen';
import CampusMapScreen from '../screens/student/CampusMapScreen';
import IndoorMapScreen from '../screens/student/IndoorMapScreen';
import AppointmentChatScreen from '../screens/shared/AppointmentChatScreen';
import useAppointmentStore from '../store/appointmentStore';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TabIcon = ({ name, focused }) => {
  const icons = { Home: '🏠', Attendance: '✅', Notices: '📢', Appointments: '📅', Marks: '📊' };
  return (
    <Text style={{ fontSize: 20, opacity: focused ? 1 : 0.4 }}>{icons[name] || '●'}</Text>
  );
};

const TeacherTabs = () => {
  const { unreadMsgCount, fetchAppointments } = useAppointmentStore();

  React.useEffect(() => {
    fetchAppointments();
  }, []);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: styles.tabLabel,
        tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
      })}
    >
      <Tab.Screen name="Home" component={TeacherHomeScreen} />
      <Tab.Screen name="Attendance" component={MarkAttendanceScreen} />
      <Tab.Screen name="Marks" component={UploadMarksScreen} />
      <Tab.Screen name="Notices" component={PostNoticeScreen} />
      <Tab.Screen 
        name="Appointments" 
        component={TeacherAppointmentsScreen}
        options={{
          tabBarBadge: unreadMsgCount > 0 ? unreadMsgCount : null,
          tabBarBadgeStyle: { backgroundColor: '#EF4444', color: '#fff', fontSize: 10 }
        }}
      />
    </Tab.Navigator>
  );
};

const TeacherNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Tabs" component={TeacherTabs} />
    <Stack.Screen name="Profile" component={ProfileScreen} />
    <Stack.Screen name="Settings" component={SettingsScreen} />
    <Stack.Screen name="SetOfficeHours" component={SetOfficeHoursScreen} />
    <Stack.Screen name="CampusMap" component={CampusMapScreen} />
    <Stack.Screen name="IndoorMap" component={IndoorMapScreen} />
    <Stack.Screen name="AppointmentChat" component={AppointmentChatScreen} />
  </Stack.Navigator>
);

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#F0F0F0',
    height: 60,
    paddingBottom: 6,
    paddingTop: 4,
    elevation: 8,
  },
  tabLabel: { fontSize: 11, fontWeight: '600' },
});

export default TeacherNavigator;

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { View, StyleSheet, Platform, Text } from 'react-native';
import { Feather, FontAwesome5 } from '@expo/vector-icons';
import { COLORS } from '../utils/constants';
import useNoticeStore from '../store/noticeStore';

// Student Screens
import StudentHomeScreen from '../screens/student/HomeScreen';
import ComplaintListScreen from '../screens/student/ComplaintListScreen';
import SubmitComplaintScreen from '../screens/student/SubmitComplaintScreen';
import ComplaintDetailScreen from '../screens/student/ComplaintDetailScreen';
import AttendanceScreen from '../screens/student/AttendanceScreen';
import TimetableScreen from '../screens/student/TimetableScreen';
import NoticeBoardScreen from '../screens/student/NoticeBoardScreen';
import ProfileScreen from '../screens/student/ProfileScreen';
import UploadReportScreen from '../screens/student/UploadReportScreen';
import BookAppointmentScreen from '../screens/student/BookAppointmentScreen';
import AppointmentsScreen from '../screens/student/AppointmentsScreen';
import SettingsScreen from '../screens/student/SettingsScreen';
import CampusMapScreen from '../screens/student/CampusMapScreen';
import IndoorMapScreen from '../screens/student/IndoorMapScreen';
import AcademicsScreen from '../screens/student/AcademicsScreen';
import HealthScreen from '../screens/student/HealthScreen';
import AppointmentChatScreen from '../screens/shared/AppointmentChatScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TabIcon = ({ name, focused }) => {
  // Use unreadCount (not total notices) for the badge — only show when > 0
  const { unreadCount } = useNoticeStore();

  let IconComponent = Feather;
  let iconName = 'circle';
  let size = 20;

  if (name === 'Home') {
    IconComponent = FontAwesome5;
    iconName = 'home';
  } else if (name === 'Attendance') {
    IconComponent = FontAwesome5;
    iconName = 'calendar-check';
  } else if (name === 'Notices') {
    IconComponent = FontAwesome5;
    iconName = 'bullhorn';
  } else if (name === 'Complaints') {
    IconComponent = FontAwesome5;
    iconName = 'shield-alt';
  } else if (name === 'Profile') {
    IconComponent = Feather;
    iconName = 'user';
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
      {/* Badge: only show for Notices tab AND only when unreadCount > 0 */}
      {name === 'Notices' && unreadCount > 0 && (
        <View style={styles.badgeContainer}>
          <Text style={styles.badgeText}>{unreadCount > 99 ? '99+' : unreadCount}</Text>
        </View>
      )}
    </View>
  );
};

const ComplaintsStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="ComplaintList" component={ComplaintListScreen} />
    <Stack.Screen name="SubmitComplaint" component={SubmitComplaintScreen} />
    <Stack.Screen name="ComplaintDetail" component={ComplaintDetailScreen} />
  </Stack.Navigator>
);

const SettingsStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="SettingsMain" component={SettingsScreen} />
  </Stack.Navigator>
);

// Health tab removed — Health screens are now accessible from the Home screen quick actions
const StudentTabNavigator = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarShowLabel: false,
      tabBarActiveTintColor: '#DC2626',
      tabBarInactiveTintColor: '#64748B',
      tabBarStyle: styles.tabBar,
      tabBarItemStyle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
      tabBarIcon: ({ focused }) => <TabIcon name={route.name} focused={focused} />,
    })}
  >
    <Tab.Screen name="Home" component={StudentHomeScreen} />
    <Tab.Screen name="Attendance" component={AttendanceScreen} />
    <Tab.Screen name="Notices" component={NoticeBoardScreen} />
    <Tab.Screen name="Complaints" component={ComplaintsStack} />
  </Tab.Navigator>
);

const StudentNavigator = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Tabs" component={StudentTabNavigator} />
    <Stack.Screen name="Timetable" component={TimetableScreen} />
    <Stack.Screen name="Profile" component={ProfileScreen} />
    <Stack.Screen name="Settings" component={SettingsStack} />
    <Stack.Screen name="CampusMap" component={CampusMapScreen} />
    <Stack.Screen name="IndoorMap" component={IndoorMapScreen} />
    <Stack.Screen name="Academics" component={AcademicsScreen} />
    {/* Health screens */}
    <Stack.Screen name="Health" component={HealthScreen} />
    <Stack.Screen name="UploadReport" component={UploadReportScreen} />
    <Stack.Screen name="BookAppointment" component={BookAppointmentScreen} />
    <Stack.Screen name="MyAppointments" component={AppointmentsScreen} />
    {/* Shared chat screen — accessible from both student and teacher */}
    <Stack.Screen name="AppointmentChat" component={AppointmentChatScreen} />
  </Stack.Navigator>
);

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
  tabLabel: { fontSize: 10, fontWeight: '600', marginTop: 4 },
  tabIconWrapper: { alignItems: 'center', justifyContent: 'center' },
  badgeContainer: {
    position: 'absolute',
    top: -6,
    right: -10,
    backgroundColor: '#DC2626',
    borderRadius: 10,
    paddingHorizontal: 4,
    paddingVertical: 1,
    minWidth: 18,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#fff',
  },
  badgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
  }
});

export default StudentNavigator;

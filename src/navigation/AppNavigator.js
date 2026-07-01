import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import useAuthStore from '../store/authStore';

// Auth Screens
import SplashScreen from '../screens/auth/SplashScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';

// Role Navigators
import StudentTabs from './StudentTabs';
import TeacherTabs from './TeacherTabs';
import AdminTabs from './AdminTabs';

const Stack = createNativeStackNavigator();

const AuthStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="Login" component={LoginScreen} />
    <Stack.Screen name="Register" component={RegisterScreen} />
    <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
  </Stack.Navigator>
);

const AppNavigator = () => {
  const { user, isInitialized, initAuth } = useAuthStore();

  useEffect(() => {
    initAuth();
  }, []);

  if (!isInitialized) {
    return <SplashScreen />;
  }

  const getRoleNavigator = () => {
    if (!user) return <AuthStack />;
    switch (user.role) {
      case 'teacher': return <TeacherTabs />;
      case 'admin':   return <AdminTabs />;
      default:        return <StudentTabs />;
    }
  };

  return (
    <NavigationContainer>
      {getRoleNavigator()}
    </NavigationContainer>
  );
};

export default AppNavigator;

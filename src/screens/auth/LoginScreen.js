import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, SafeAreaView, Alert, Image
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import useAuthStore from '../../store/authStore';
import { COLORS, SIZES } from '../../utils/constants';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const LoginScreen = ({ navigation }) => {
  const [selectedRole, setSelectedRole] = useState('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, isLoading } = useAuthStore();

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      Alert.alert('Missing Fields', 'Please enter both email and password.');
      return;
    }
    const result = await login(email.trim(), password);
    if (!result.success) {
      Alert.alert('Login Failed', result.error || 'Invalid credentials. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Top Logo Section */}
          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Image source={require('../../../assets/ntu_logo.jpg')} style={{ width: 80, height: 80 }} resizeMode="contain" />
            </View>
            <Text style={styles.appName}>NTU Smart Campus</Text>
          </View>

          {/* Form Section */}
          <View style={styles.formContainer}>
            
            {/* Dummy Role Selector */}
            <View style={styles.roleSelectorContainer}>
              {['Student', 'Teacher', 'Admin'].map((role) => {
                const key = role.toLowerCase();
                const isActive = selectedRole === key;
                return (
                  <TouchableOpacity
                    key={key}
                    style={[styles.roleTab, isActive && styles.roleTabActive]}
                    onPress={() => setSelectedRole(key)}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.roleTabText, isActive && styles.roleTabTextActive]}>
                      {role}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Input
              value={email}
              onChangeText={setEmail}
              placeholder="Email / Roll No"
              leftIcon="mail"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Input
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              leftIcon="lock"
              secureTextEntry={true}
            />

            <TouchableOpacity
              style={styles.forgotBtn}
              onPress={() => navigation.navigate('ForgotPassword')}
            >
              <Text style={styles.forgotText}>Forgot password?</Text>
            </TouchableOpacity>

            <Button
              title="Login"
              onPress={handleLogin}
              loading={isLoading}
              style={styles.loginBtn}
            />
            
            <TouchableOpacity onPress={() => navigation.navigate('Register')} style={{marginTop: 10, alignItems: 'center'}}>
               <Text style={{color: COLORS.textSecondary, fontSize: 14}}>Don't have an account? <Text style={{color: COLORS.primary, fontWeight: '700'}}>Register</Text></Text>
            </TouchableOpacity>

            <View style={styles.termsContainer}>
              <Text style={styles.termsText}>By logging in, you agree to our</Text>
              <TouchableOpacity>
                <Text style={styles.termsLink}>Terms and Privacy Policy.</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  flex: { flex: 1 },
  scrollContent: { 
    flexGrow: 1, 
    paddingHorizontal: 24, 
    justifyContent: 'center',
    paddingBottom: 40 
  },
  header: {
    alignItems: 'center',
    marginTop: 60,
    marginBottom: 40,
  },
  logoContainer: {
    marginBottom: 16,
  },
  appName: {
    fontSize: 26, 
    fontWeight: '800', 
    color: '#1E293B',
  },
  roleSelectorContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 4,
    width: '100%',
    marginBottom: 24,
  },
  roleTab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 8,
  },
  roleTabActive: {
    backgroundColor: '#fff',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  roleTabText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748B',
  },
  roleTabTextActive: {
    color: '#DC2626', // Use primary red color for active text to match NTU theme
  },
  formContainer: {
    width: '100%',
  },
  forgotBtn: { 
    alignSelf: 'flex-end', 
    marginBottom: 24,
    marginTop: -4,
  },
  forgotText: { 
    color: COLORS.primary, 
    fontSize: 14, 
    fontWeight: '500' 
  },
  loginBtn: { 
    marginBottom: 24 
  },
  termsContainer: {
    alignItems: 'center',
    marginTop: 40,
  },
  termsText: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  termsLink: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  }
});

export default LoginScreen;

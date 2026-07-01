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

const RegisterScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const { register, isLoading } = useAuthStore();

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      Alert.alert('Missing Fields', 'Please fill in all required fields.');
      return;
    }
    const result = await register({
      name, email, password, role,
      rollNo: role === 'student' ? rollNo : undefined,
    });
    if (!result.success) {
      Alert.alert('Registration Failed', result.error || 'Failed to register.');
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
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
              <Feather name="arrow-left" size={24} color={COLORS.textPrimary} />
            </TouchableOpacity>
            
            <View style={styles.logoContainer}>
              <Image 
                source={require('../../../assets/ntu_logo.jpg')} 
                style={styles.logoImage} 
                resizeMode="contain" 
              />
            </View>
            <Text style={styles.appName}>NTU Smart Campus</Text>
            <Text style={styles.roleText}>Sign Up</Text>
          </View>

          {/* Form */}
          <View style={styles.formContainer}>
            <Input
              value={name}
              onChangeText={setName}
              placeholder="Full Name"
              leftIcon="user"
            />
            
            <Input
              value={rollNo}
              onChangeText={setRollNo}
              placeholder="NTU ID"
              leftIcon="credit-card"
            />

            <Input
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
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

            {/* Role Toggle */}
            <View style={styles.roleToggleContainer}>
              <Text style={styles.roleLabel}>Role</Text>
              <View style={styles.toggleRow}>
                <TouchableOpacity
                  style={[styles.toggleBtn, role === 'student' && styles.toggleBtnActive]}
                  onPress={() => setRole('student')}
                >
                  {role === 'student' && <Feather name="check" size={16} color="#fff" style={{marginRight: 6}}/>}
                  <Text style={[styles.toggleText, role === 'student' && styles.toggleTextActive]}>
                    Student
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[styles.toggleBtn, role === 'teacher' && styles.toggleBtnActive]}
                  onPress={() => setRole('teacher')}
                >
                  {role === 'teacher' && <Feather name="check" size={16} color="#fff" style={{marginRight: 6}}/>}
                  <Text style={[styles.toggleText, role === 'teacher' && styles.toggleTextActive]}>
                    Teacher
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <Button
              title="Register"
              onPress={handleRegister}
              loading={isLoading}
              style={styles.registerBtn}
            />

            <View style={styles.termsContainer}>
              <Text style={styles.termsText}>By signing up, you agree to our</Text>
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
    paddingBottom: 40 
  },
  header: {
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 30,
  },
  backBtn: {
    position: 'absolute',
    left: 0,
    top: 10,
    padding: 10,
    marginLeft: -10,
  },
  logoContainer: {
    marginBottom: 16,
    marginTop: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  appName: {
    fontSize: 26, 
    fontWeight: '800', 
    color: '#1E293B',
    marginBottom: 8,
  },
  roleText: { 
    fontSize: 16, 
    color: COLORS.textSecondary,
    fontWeight: '500'
  },
  formContainer: {
    width: '100%',
  },
  roleToggleContainer: {
    marginBottom: 24,
    marginTop: 8,
  },
  roleLabel: {
    fontSize: 14,
    color: COLORS.textPrimary,
    fontWeight: '600',
    marginBottom: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  toggleBtn: {
    flex: 1,
    flexDirection: 'row',
    height: 48,
    borderRadius: SIZES.radius,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FAFAFA',
  },
  toggleBtnActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
  },
  toggleText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  toggleTextActive: {
    color: '#fff',
  },
  registerBtn: { 
    marginBottom: 24 
  },
  termsContainer: {
    alignItems: 'center',
    marginTop: 10,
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

export default RegisterScreen;

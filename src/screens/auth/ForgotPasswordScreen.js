import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  KeyboardAvoidingView, Platform, SafeAreaView, Alert
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS } from '../../utils/constants';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const ForgotPasswordScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleReset = async () => {
    if (!email.trim()) {
      Alert.alert('Missing Field', 'Please enter your email address.');
      return;
    }
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      Alert.alert(
        'Email Sent',
        'If an account with that email exists, you will receive password reset instructions shortly.',
        [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
      );
    }, 1500);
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
              <Feather name="shield" size={60} color={COLORS.primary} />
            </View>
            <Text style={styles.appName}>NTU Smart Campus</Text>
          </View>

          {/* Titles & Info */}
          <View style={styles.infoContainer}>
            <Text style={styles.title}>Forgot Password?</Text>
            <Text style={styles.subtitle}>
              Enter your registered email to receive password reset instructions
            </Text>
          </View>

          {/* Form */}
          <View style={styles.formContainer}>
            <Input
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              leftIcon="mail"
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <Button
              title="Reset Password"
              onPress={handleReset}
              loading={isLoading}
              style={styles.resetBtn}
            />

            <View style={styles.loginLinkContainer}>
              <Text style={styles.loginText}>Remember your password? </Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.loginLink}>Login</Text>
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
    marginBottom: 40,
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
  },
  appName: {
    fontSize: 26, 
    fontWeight: '800', 
    color: '#1E293B',
  },
  infoContainer: {
    alignItems: 'center',
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: '800',
    color: '#1E293B',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    color: COLORS.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 10,
    lineHeight: 22,
  },
  formContainer: {
    width: '100%',
  },
  resetBtn: {
    marginTop: 8,
    marginBottom: 40,
  },
  loginLinkContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  loginLink: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  }
});

export default ForgotPasswordScreen;

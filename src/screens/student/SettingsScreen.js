import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, ScrollView, Switch, Platform, StatusBar, Image, Alert, ActivityIndicator } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import useAuthStore from '../../store/authStore';
import useSettingsStore from '../../store/settingsStore';
import api from '../../services/api';

const SettingsScreen = ({ navigation }) => {
  const { user, updateUser } = useAuthStore();
  const { isDarkMode, toggleDarkMode } = useSettingsStore();
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isSaving, setIsSaving] = useState(false);

  const bg = isDarkMode ? '#121212' : '#FAFAFA';
  const cardBg = isDarkMode ? '#1E1E1E' : '#fff';
  const textColor = isDarkMode ? '#F1F5F9' : '#1E293B';
  const subTextColor = isDarkMode ? '#94A3B8' : '#64748B';
  const inputBg = isDarkMode ? '#2A2A2A' : '#F8FAFC';
  const inputBorder = isDarkMode ? '#374151' : '#E2E8F0';

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Name cannot be empty.');
      return;
    }
    setIsSaving(true);
    try {
      const res = await api.put('/auth/me', { name: name.trim(), email: email.trim() });
      const updatedUser = res.data?.data;
      if (updatedUser) {
        await updateUser({
          name: updatedUser.name,
          email: updatedUser.email,
        });
      }
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to update profile. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: bg }]}>
      <StatusBar barStyle="light-content" backgroundColor="#DC2626" />

      {/* Header */}
      <View style={styles.headerBackground}>
        <View style={styles.headerContent}>
          <View style={styles.headerTitleRow}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12 }}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.logoIconContainer}>
              <Ionicons name="settings" size={22} color="#DC2626" />
            </View>
            <Text style={styles.headerTitle}>Settings</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
            <View style={styles.headerAvatarContainer}>
              <View style={styles.headerAvatarInitial}>
                <Text style={styles.headerAvatarText}>{(user?.name || 'U')[0].toUpperCase()}</Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.mainCard, { backgroundColor: cardBg }]}>
          <Text style={[styles.pageTitle, { color: textColor }]}>Settings</Text>

          {/* Display Settings */}
          <Text style={[styles.sectionTitle, { color: subTextColor }]}>Display Settings</Text>
          <View style={[styles.settingRow, { borderBottomColor: isDarkMode ? '#374151' : '#F1F5F9' }]}>
            <View style={styles.settingLeft}>
              <View style={[styles.settingIconBox, { backgroundColor: isDarkMode ? '#2A2A2A' : '#F8FAFC' }]}>
                <Ionicons name={isDarkMode ? 'moon' : 'sunny'} size={18} color={isDarkMode ? '#818CF8' : '#F59E0B'} />
              </View>
              <Text style={[styles.settingLabel, { color: textColor }]}>Dark Mode</Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleDarkMode}
              trackColor={{ false: '#E2E8F0', true: '#FECDD3' }}
              thumbColor={isDarkMode ? '#DC2626' : '#fff'}
            />
          </View>

          {/* Account Settings */}
          <Text style={[styles.sectionTitle, { marginTop: 12, color: subTextColor }]}>Account</Text>

          <View style={styles.formGroup}>
            <Text style={[styles.inputLabel, { color: subTextColor }]}>Full Name</Text>
            <View style={[styles.inputContainer, { backgroundColor: inputBg, borderColor: inputBorder }]}>
              <FontAwesome5 name="user" size={16} color="#64748B" style={{ marginRight: 12 }} />
              <TextInput
                style={[styles.input, { color: textColor }]}
                value={name}
                onChangeText={setName}
                placeholderTextColor="#94A3B8"
                placeholder="Enter your full name"
              />
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={[styles.inputLabel, { color: subTextColor }]}>Email Address</Text>
            <View style={[styles.inputContainer, { backgroundColor: inputBg, borderColor: inputBorder }]}>
              <FontAwesome5 name="envelope" size={16} color="#64748B" style={{ marginRight: 12 }} />
              <TextInput
                style={[styles.input, { color: textColor }]}
                value={email}
                onChangeText={setEmail}
                placeholderTextColor="#94A3B8"
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="Enter your email"
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.saveBtn, isSaving && { opacity: 0.7 }]}
            activeOpacity={0.8}
            onPress={handleSave}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.saveBtnText}>Save Changes</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerBackground: {
    backgroundColor: '#DC2626',
    paddingTop: Platform.OS === 'android' ? 40 : 50,
    paddingBottom: 60,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center' },
  logoIconContainer: {
    width: 32, height: 32, backgroundColor: '#fff', borderRadius: 8,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  headerTitle: { fontSize: 20, color: '#fff', fontWeight: '600' },
  headerAvatarContainer: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)', overflow: 'hidden',
    alignItems: 'center', justifyContent: 'center',
  },
  headerAvatarInitial: {
    width: '100%', height: '100%',
    alignItems: 'center', justifyContent: 'center',
    backgroundColor: '#FEE2E2',
  },
  headerAvatarText: { color: '#DC2626', fontWeight: '800', fontSize: 18 },

  scrollContent: { paddingBottom: 100 },
  mainCard: {
    marginTop: -30,
    marginHorizontal: 16,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  pageTitle: { fontSize: 24, fontWeight: '700', marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 16 },

  settingRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingVertical: 12, borderBottomWidth: 1, marginBottom: 20,
  },
  settingLeft: { flexDirection: 'row', alignItems: 'center' },
  settingIconBox: {
    width: 32, height: 32, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  settingLabel: { fontSize: 16, fontWeight: '500' },

  formGroup: { marginBottom: 20 },
  inputLabel: { fontSize: 13, fontWeight: '600', marginBottom: 8 },
  inputContainer: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1, borderRadius: 12, height: 52, paddingHorizontal: 16,
  },
  input: { flex: 1, fontSize: 15, fontWeight: '500' },

  saveBtn: {
    backgroundColor: '#DC2626', borderRadius: 28, paddingVertical: 16,
    alignItems: 'center', marginTop: 10,
    shadowColor: '#DC2626', shadowOpacity: 0.3, shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 }, elevation: 6,
  },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});

export default SettingsScreen;

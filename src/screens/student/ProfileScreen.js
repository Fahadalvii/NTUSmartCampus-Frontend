import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Alert, Image, Platform, ActivityIndicator } from 'react-native';
import { FontAwesome5, Ionicons, Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import useAuthStore from '../../store/authStore';
import api from '../../services/api';

const ListItem = ({ icon, color, title, onPress }) => (
  <TouchableOpacity style={styles.listItem} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.listLeft}>
      <View style={[styles.iconBox, { backgroundColor: color }]}>
        <FontAwesome5 name={icon} size={16} color="#fff" />
      </View>
      <Text style={styles.listTitle}>{title}</Text>
    </View>
    <Feather name="chevron-right" size={20} color="#94A3B8" />
  </TouchableOpacity>
);

const ProfileScreen = ({ navigation }) => {
  const { user, logout, updateUser } = useAuthStore();
  const [isUploading, setIsUploading] = useState(false);

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to sign out?')) {
        logout();
      }
    } else {
      Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ]);
    }
  };

  const handleChangePicture = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission needed', 'Please allow camera roll access to change profile picture.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.5,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      try {
        setIsUploading(true);
        const formData = new FormData();
        formData.append('image', {
          uri: asset.uri,
          name: asset.fileName || 'profile.jpg',
          type: asset.mimeType || 'image/jpeg',
        });

        const res = await api.put('/auth/me', formData, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });

        await updateUser({ profileImage: res.data.data.profileImage });
        Alert.alert('Success', 'Profile picture updated successfully!');
      } catch (e) {
        Alert.alert('Error', e.response?.data?.message || 'Failed to update profile picture.');
      } finally {
        setIsUploading(false);
      }
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#DC2626" />
      
      {/* Header */}
      <View style={styles.headerBackground}>
        <View style={styles.headerContent}>
          <View style={styles.headerTitleRow}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={{marginRight: 12}}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.logoIconContainer}>
              <Ionicons name="person" size={20} color="#DC2626" />
            </View>
            <Text style={styles.headerTitle}>Profile</Text>
          </View>
          <View style={styles.headerAvatarContainer}>
            <Image source={{ uri: user?.profileImage || 'https://i.pravatar.cc/150?u=fahad' }} style={styles.headerAvatar} />
          </View>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.mainCard}>
          
          {/* Top Row */}
          <View style={styles.pageHeaderRow}>
            <Text style={styles.pageTitle}>Profile</Text>
            <TouchableOpacity style={styles.editIconBtn} onPress={() => navigation.navigate('Settings')}>
              <Feather name="edit-2" size={18} color="#64748B" />
            </TouchableOpacity>
          </View>

          {/* Main Avatar Profile */}
          <View style={styles.profileCenter}>
            <TouchableOpacity onPress={handleChangePicture} disabled={isUploading}>
              <View style={styles.largeAvatarRing}>
                {isUploading ? (
                  <View style={[styles.largeAvatar, { alignItems: 'center', justifyContent: 'center', backgroundColor: '#F1F5F9' }]}>
                    <ActivityIndicator color="#DC2626" />
                  </View>
                ) : (
                  <Image source={{ uri: user?.profileImage || 'https://i.pravatar.cc/150?u=fahad' }} style={styles.largeAvatar} />
                )}
                <View style={styles.cameraBadge}>
                  <FontAwesome5 name="camera" size={10} color="#fff" />
                </View>
              </View>
            </TouchableOpacity>
            
            <Text style={styles.profileName}>{user?.name || 'Fahad Malik'}</Text>
            <Text style={styles.profileSub}>
              {user?.role === 'admin' ? 'System Administrator' : user?.role === 'teacher' ? 'Faculty Member' : 'Undergraduate Student'}
            </Text>
            <Text style={styles.profileId}>NTU ID: {user?.rollNo || 'N/A'}</Text>

            <TouchableOpacity style={styles.editProfileBtn} onPress={() => navigation.navigate('Settings')}>
              <Text style={styles.editProfileBtnText}>Edit Profile</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          {/* List Items */}
          <View style={styles.listContainer}>
            <ListItem icon="cog" color="#64748B" title="Settings" onPress={() => navigation.navigate('Settings')} />
            <ListItem icon="sign-out-alt" color="#DC2626" title="Logout" onPress={handleLogout} />
          </View>

        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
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
  notificationDot: {
    position: 'absolute', top: -4, right: -4,
    width: 14, height: 14, borderRadius: 7, backgroundColor: '#DC2626',
    borderWidth: 2, borderColor: '#fff',
  },
  headerTitle: { fontSize: 20, color: '#fff', fontWeight: '600' },
  headerAvatarContainer: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)', overflow: 'hidden'
  },
  headerAvatar: { width: '100%', height: '100%' },
  
  scrollContent: { paddingBottom: 100 },
  mainCard: {
    backgroundColor: '#fff',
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
  pageHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  pageTitle: { fontSize: 24, fontWeight: '700', color: '#1E293B' },
  editIconBtn: { padding: 8 },
  
  profileCenter: { alignItems: 'center', marginBottom: 24 },
  largeAvatarRing: {
    width: 110, height: 110, borderRadius: 55,
    borderWidth: 3, borderColor: '#DC2626',
    padding: 4, marginBottom: 16,
  },
  largeAvatar: { width: '100%', height: '100%', borderRadius: 50 },
  cameraBadge: {
    position: 'absolute', bottom: 4, right: 4,
    backgroundColor: '#1E293B', width: 24, height: 24, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#fff'
  },
  profileName: { fontSize: 22, fontWeight: '700', color: '#1E293B', marginBottom: 4 },
  profileSub: { fontSize: 15, color: '#64748B', marginBottom: 2 },
  profileId: { fontSize: 13, color: '#94A3B8', fontWeight: '500', marginBottom: 20 },
  
  editProfileBtn: {
    backgroundColor: '#DC2626',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 24,
    width: '100%',
    alignItems: 'center',
  },
  editProfileBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  
  divider: { height: 1, backgroundColor: '#E2E8F0', width: '100%', marginBottom: 16 },
  
  listContainer: { width: '100%' },
  listItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  listLeft: { flexDirection: 'row', alignItems: 'center' },
  iconBox: {
    width: 36, height: 36, borderRadius: 10,
    alignItems: 'center', justifyContent: 'center', marginRight: 16,
  },
  listTitle: { fontSize: 16, color: '#334155', fontWeight: '500' },
});

export default ProfileScreen;

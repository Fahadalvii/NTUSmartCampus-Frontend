import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, StatusBar, RefreshControl, TouchableOpacity, SafeAreaView, Platform, ActivityIndicator, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../utils/constants';
import useAdminStore from '../../store/adminStore';
import Toast from 'react-native-toast-message';

const ROLE_COLORS = { student: COLORS.primary, teacher: '#10B981', admin: '#F43F5E' };

const AdminUsersScreen = () => {
  const { users, isLoading, fetchUsers, updateUserStatus } = useAdminStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchUsers(1, 50, {}, true);
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchUsers(1, 50, {}, true);
    setRefreshing(false);
  };

  const toggleStatus = async (user) => {
    const action = user.isActive ? 'Deactivate' : 'Activate';
    
    const confirmToggle = () => performStatusUpdate(user._id, !user.isActive);

    if (Platform.OS === 'web') {
      if (window.confirm(`Are you sure you want to ${action.toLowerCase()} ${user.name}?`)) {
        confirmToggle();
      }
    } else {
      Alert.alert(
        `${action} User`,
        `Are you sure you want to ${action.toLowerCase()} ${user.name}?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: action, style: user.isActive ? 'destructive' : 'default', onPress: confirmToggle }
        ]
      );
    }
  };

  const performStatusUpdate = async (id, newStatus) => {
    const result = await updateUserStatus(id, newStatus);
    if (result.success) {
      Toast.show({
        type: 'success',
        text1: 'User Updated',
        text2: `User has been successfully ${newStatus ? 'activated' : 'deactivated'}.`
      });
    } else {
      Toast.show({
        type: 'error',
        text1: 'Update Failed',
        text2: result.error
      });
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <SafeAreaView style={styles.headerSafeArea}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>User Management</Text>
          <Text style={styles.headerSub}>Managing {users.length} registered accounts</Text>
        </View>
      </SafeAreaView>

      <View style={styles.listContainer}>
        {isLoading && !refreshing && users.length === 0 ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={users}
            keyExtractor={item => item._id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={COLORS.primary} />}
            renderItem={({ item }) => (
              <View style={[styles.card, !item.isActive && styles.cardInactive]}>
                <View style={[styles.avatar, { backgroundColor: ROLE_COLORS[item.role] + '20' }]}>
                  <Text style={[styles.avatarText, { color: ROLE_COLORS[item.role] }]}>
                    {(item.name || 'U')[0].toUpperCase()}
                  </Text>
                </View>
                
                <View style={styles.info}>
                  <View style={styles.nameRow}>
                    <Text style={styles.name}>{item.name}</Text>
                    {!item.isActive && (
                      <View style={styles.inactiveBadge}>
                        <Text style={styles.inactiveText}>Inactive</Text>
                      </View>
                    )}
                  </View>
                  <Text style={styles.email}>{item.email}</Text>
                  {item.rollNo && <Text style={styles.roll}>{item.rollNo}</Text>}
                </View>

                <View style={styles.actionsContainer}>
                  <View style={[styles.roleBadge, { backgroundColor: ROLE_COLORS[item.role] + '20' }]}>
                    <Text style={[styles.roleText, { color: ROLE_COLORS[item.role] }]}>
                      {item.role?.toUpperCase()}
                    </Text>
                  </View>
                  
                  <TouchableOpacity 
                    style={styles.actionBtn}
                    onPress={() => toggleStatus(item)}
                  >
                    <Feather 
                      name={item.isActive ? "user-x" : "user-check"} 
                      size={18} 
                      color={item.isActive ? COLORS.textSecondary : COLORS.success} 
                    />
                  </TouchableOpacity>
                </View>
              </View>
            )}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  headerSafeArea: {
    backgroundColor: COLORS.primary,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: 20,
    marginTop: Platform.OS === 'android' ? 30 : 0,
  },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 4 },
  listContainer: {
    flex: 1,
    maxWidth: Platform.OS === 'web' ? 900 : '100%',
    width: '100%',
    alignSelf: 'center',
  },
  list: { padding: 16, paddingBottom: 100 },
  card: {
    backgroundColor: '#fff', 
    borderRadius: 16, 
    padding: 16, 
    marginBottom: 12,
    flexDirection: 'row', 
    alignItems: 'center', 
    gap: 12, 
    ...SHADOWS.light,
  },
  cardInactive: {
    opacity: 0.6,
    backgroundColor: '#F1F5F9',
  },
  avatar: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  avatarText: { fontSize: 20, fontWeight: '800' },
  info: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  name: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  inactiveBadge: { backgroundColor: COLORS.error + '20', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4 },
  inactiveText: { fontSize: 10, color: COLORS.error, fontWeight: '700' },
  email: { fontSize: 13, color: COLORS.textSecondary },
  roll: { fontSize: 12, color: COLORS.primary, marginTop: 4, fontWeight: '600' },
  actionsContainer: { alignItems: 'flex-end', gap: 12 },
  roleBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  roleText: { fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  actionBtn: { padding: 8, backgroundColor: '#F1F5F9', borderRadius: 8 },
});

export default AdminUsersScreen;


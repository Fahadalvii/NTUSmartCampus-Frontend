import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, StatusBar, TouchableOpacity, Alert, RefreshControl, SafeAreaView, Platform, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../utils/constants';
import useAdminStore from '../../store/adminStore';
import Badge from '../../components/common/Badge';
import Toast from 'react-native-toast-message';

const STATUS_FLOW = ['Pending', 'Assigned', 'In Progress', 'Resolved'];

const AdminComplaintsScreen = () => {
  const { allComplaints, isLoading, fetchAllComplaints, updateComplaintStatus } = useAdminStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchAllComplaints(1, 50, {}, true);
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    await fetchAllComplaints(1, 50, {}, true);
    setRefreshing(false);
  };

  const cycleStatus = async (id, currentStatus) => {
    const nextIdx = (STATUS_FLOW.indexOf(currentStatus) + 1) % STATUS_FLOW.length;
    const nextStatus = STATUS_FLOW[nextIdx];
    
    // In React Native Web, Alert.alert is not fully supported, so we could just use window.confirm or just update it directly.
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(`Change status to "${nextStatus}"?`);
      if (confirmed) {
        performUpdate(id, nextStatus);
      }
    } else {
      Alert.alert(
        'Update Status',
        `Change status to "${nextStatus}"?`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Update', onPress: () => performUpdate(id, nextStatus) }
        ]
      );
    }
  };

  const performUpdate = async (id, nextStatus) => {
    const result = await updateComplaintStatus(id, nextStatus);
    if (result.success) {
      Toast.show({
        type: 'success',
        text1: 'Status Updated',
        text2: `Complaint is now ${nextStatus}`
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
          <Text style={styles.headerTitle}>Complaint Management</Text>
          <Text style={styles.headerSub}>Tracking {allComplaints.length} reports</Text>
        </View>
      </SafeAreaView>

      <View style={styles.listContainer}>
        {isLoading && !refreshing && allComplaints.length === 0 ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
        ) : (
          <FlatList
            data={allComplaints}
            keyExtractor={item => item._id}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={COLORS.primary} />}
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Feather name="check-circle" size={48} color={COLORS.success} />
                <Text style={styles.emptyTitle}>All caught up!</Text>
                <Text style={{color: COLORS.textSecondary}}>No complaints to show.</Text>
              </View>
            }
            renderItem={({ item }) => (
              <View style={styles.card}>
                <View style={styles.cardTop}>
                  <View style={styles.cardInfo}>
                    <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                    <Text style={styles.cardSub}>
                      {item.category} • {item.submittedBy?.name || 'Unknown'} • {new Date(item.createdAt).toLocaleDateString()}
                    </Text>
                  </View>
                  <Badge status={item.status} />
                </View>
                
                <Text style={styles.desc} numberOfLines={2}>{item.description}</Text>
                
                <View style={styles.cardFooter}>
                  <Badge status={item.priority} />
                  <TouchableOpacity style={styles.updateBtn} onPress={() => cycleStatus(item._id, item.status)}>
                    <Text style={styles.updateText}>Update Status →</Text>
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
    ...SHADOWS.light 
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  cardInfo: { flex: 1, marginRight: 12 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  cardSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  desc: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20, marginBottom: 16 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#F1F5F9', paddingTop: 12 },
  updateBtn: { backgroundColor: COLORS.primary + '15', paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  updateText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  emptyBox: { alignItems: 'center', paddingVertical: 80, gap: 10 },
  emptyTitle: { fontSize: 20, fontWeight: '800', color: COLORS.textPrimary, marginTop: 8 },
});

export default AdminComplaintsScreen;


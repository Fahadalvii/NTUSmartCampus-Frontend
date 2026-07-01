import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, StatusBar, Image, Platform } from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import useAuthStore from '../../store/authStore';
import useComplaintStore from '../../store/complaintStore';

const ComplaintCard = ({ item, onPress }) => {
  const isResolved = item.status === 'Resolved';
  const badgeColor = isResolved ? '#48BB78' : '#F6AD55';

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.85}>
      {/* Image Thumbnail */}
      <View style={styles.imageContainer}>
        {item.image ? (
          <Image source={{ uri: item.image }} style={styles.thumbnail} />
        ) : (
          <View style={[styles.thumbnail, styles.placeholderThumbnail]}>
            <FontAwesome5 name="image" size={24} color="#CBD5E1" />
          </View>
        )}
        {isResolved && (
          <View style={styles.imageBadge}>
            <FontAwesome5 name="check-circle" size={12} color="#fff" solid />
          </View>
        )}
      </View>

      <View style={styles.cardBody}>
        <View style={styles.cardTop}>
          <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
          <View style={[styles.statusBadge, { backgroundColor: badgeColor }]}>
            <Text style={styles.statusBadgeText}>{item.status || 'Pending'}</Text>
          </View>
        </View>

        <Text style={styles.cardCategory}>{item.category} Issue</Text>
        
        <Text style={styles.cardTime}>
          {isResolved ? `Resolved on ${new Date(item.updatedAt || item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}` : 'Reported recently'}
        </Text>

        {item.aiClassification && (
          <Text style={styles.aiText}>AI classified as a {item.category} Issue.</Text>
        )}

        <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>

        <View style={styles.cardFooter}>
          <Text style={styles.footerDate}>
            {new Date(item.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
          </Text>
          <View style={styles.datePill}>
            <Text style={styles.datePillText}>
              {new Date(item.updatedAt || item.createdAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const ComplaintListScreen = ({ navigation }) => {
  const { user } = useAuthStore();
  const { complaints, isLoading, fetchMyComplaints } = useComplaintStore();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState('Pending'); // 'Pending' or 'Resolved'

  useEffect(() => {
    fetchMyComplaints(1, 20, true);
  }, []);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchMyComplaints(1, 20, true);
    setRefreshing(false);
  }, []);

  const filteredComplaints = complaints.filter(c => {
    if (filter === 'Resolved') return c.status === 'Resolved';
    return c.status !== 'Resolved';
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#DC2626" />

      {/* Red Header Background */}
      <View style={styles.headerBackground}>
        <View style={styles.headerContent}>
          <View style={styles.headerTitleRow}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={{marginRight: 12}}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            {/* Removed chat icon */}
            <Text style={styles.headerTitle}>NTU Smart Campus</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
            {user?.profileImage ? (
              <Image source={{ uri: user.profileImage }} style={styles.avatarContainer} />
            ) : (
              <View style={styles.avatarContainer}>
                <Text style={styles.avatarText}>{(user?.name || 'U')[0].toUpperCase()}</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.mainContentOverlay}>
        <View style={styles.pageHeader}>
          <Text style={styles.pageTitle}>My Reports</Text>
        </View>

        {/* Segmented Control */}
        <View style={styles.segmentedControl}>
          <TouchableOpacity 
            style={[styles.segmentButton, filter === 'Pending' && styles.segmentButtonActive]}
            onPress={() => setFilter('Pending')}
          >
            <Text style={[styles.segmentText, filter === 'Pending' && styles.segmentTextActive]}>Pending</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.segmentButton, filter === 'Resolved' && styles.segmentButtonActive]}
            onPress={() => setFilter('Resolved')}
          >
            <Text style={[styles.segmentText, filter === 'Resolved' && styles.segmentTextActive]}>Resolved</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={filteredComplaints}
          keyExtractor={item => item._id}
          renderItem={({ item }) => (
            <ComplaintCard
              item={item}
              onPress={() => navigation.navigate('ComplaintDetail', { complaintId: item._id })}
            />
          )}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#DC2626" />}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No {filter.toLowerCase()} reports found.</Text>
            </View>
          }
        />
      </View>
      
      {/* Floating Action Button */}
      <TouchableOpacity 
        style={styles.fab}
        onPress={() => navigation.navigate('SubmitComplaint')}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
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
  avatarContainer: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)',
  },
  avatarText: { color: '#DC2626', fontSize: 20, fontWeight: 'bold' },
  mainContentOverlay: {
    flex: 1,
    backgroundColor: '#FAFAFA',
    marginTop: -30,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    overflow: 'hidden',
  },
  pageHeader: { paddingHorizontal: 24, paddingTop: 24, paddingBottom: 16 },
  pageTitle: { fontSize: 24, fontWeight: '700', color: '#1E293B' },
  segmentedControl: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    marginBottom: 20,
    gap: 12,
  },
  segmentButton: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    backgroundColor: '#fff',
  },
  segmentButtonActive: {
    backgroundColor: '#DC2626',
    borderColor: '#DC2626',
  },
  segmentText: { fontSize: 14, fontWeight: '600', color: '#64748B' },
  segmentTextActive: { color: '#fff' },
  listContent: { paddingHorizontal: 20, paddingBottom: 100 },
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },
  imageContainer: { marginRight: 16 },
  thumbnail: { width: 60, height: 60, borderRadius: 12, backgroundColor: '#F1F5F9' },
  placeholderThumbnail: { alignItems: 'center', justifyContent: 'center' },
  imageBadge: {
    position: 'absolute', top: -6, right: -6,
    backgroundColor: '#48BB78', borderRadius: 10, width: 20, height: 20,
    alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff'
  },
  cardBody: { flex: 1 },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#334155', flex: 1, marginRight: 8 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  statusBadgeText: { color: '#fff', fontSize: 11, fontWeight: 'bold' },
  cardCategory: { fontSize: 13, color: '#64748B', marginBottom: 2 },
  cardTime: { fontSize: 13, color: '#64748B', marginBottom: 8 },
  aiText: { fontSize: 13, color: '#64748B', marginBottom: 8 },
  cardDesc: { fontSize: 14, color: '#475569', lineHeight: 20, marginBottom: 16 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  footerDate: { fontSize: 13, color: '#94A3B8', fontWeight: '500' },
  datePill: { backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16 },
  datePillText: { fontSize: 12, color: '#64748B', fontWeight: '600' },
  emptyContainer: { padding: 40, alignItems: 'center' },
  emptyText: { color: '#94A3B8', fontSize: 16 },
  fab: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 100 : 80,
    right: 24,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#DC2626',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  }
});

export default ComplaintListScreen;

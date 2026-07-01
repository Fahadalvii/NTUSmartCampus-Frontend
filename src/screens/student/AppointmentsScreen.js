import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, StatusBar, RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Feather, FontAwesome5 } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../utils/constants';
import useAppointmentStore from '../../store/appointmentStore';
import useAuthStore from '../../store/authStore';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';

const statusColor = {
  Pending: '#F59E0B',
  Confirmed: '#10B981',
  Cancelled: '#EF4444',
  Completed: '#6366F1',
};

const AppointmentsScreen = ({ navigation }) => {
  const { user } = useAuthStore();
  const { appointments, isLoading: loading, fetchAppointments } = useAppointmentStore();
  const [refreshing, setRefreshing] = useState(false);

  // Refresh every time screen is visited
  useFocusEffect(useCallback(() => { fetchAppointments(); }, []));

  if (loading) return <Loader fullScreen text="Loading appointments…" />;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Appointments</Text>
        <Text style={styles.headerSub}>{appointments.length} total</Text>
        <TouchableOpacity
          style={styles.bookBtn}
          onPress={() => navigation.navigate('BookAppointment')}
          activeOpacity={0.85}
        >
          <FontAwesome5 name="plus" size={12} color="#fff" />
          <Text style={styles.bookBtnText}>Book New</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={appointments}
        keyExtractor={item => item._id}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => { setRefreshing(true); await fetchAppointments(); setRefreshing(false); }}
            tintColor={COLORS.primary}
          />
        }
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={{ fontSize: 52, marginBottom: 12 }}>📅</Text>
            <Text style={styles.emptyTitle}>No Appointments Yet</Text>
            <Text style={styles.emptySub}>Tap "Book New" to request a slot with your teacher.</Text>
            <TouchableOpacity
              style={styles.emptyBookBtn}
              onPress={() => navigation.navigate('BookAppointment')}
            >
              <Text style={styles.emptyBookBtnText}>Book Appointment</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => {
          const msgCount = item.messages?.length || 0;
          const hasUnread = user?.role === 'student' ? item.hasUnreadStudent : item.hasUnreadTeacher;
          const dot = statusColor[item.status] || '#94A3B8';
          return (
            <View style={styles.card}>
              {/* Top row */}
              <View style={styles.cardTop}>
                <View style={styles.avatarCircle}>
                  <Text style={styles.avatarLetter}>
                    {(item.teacherId?.name || 'T')[0].toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.teacherName}>{item.teacherId?.name || 'Teacher'}</Text>
                  <Text style={styles.dept}>{item.teacherId?.department || '—'}</Text>
                </View>
                <Badge status={item.status} />
              </View>

              {/* Slot */}
              <View style={styles.slotRow}>
                <Feather name="calendar" size={13} color="#64748B" />
                <Text style={styles.slotText}>
                  {new Date(item.date).toLocaleDateString('en-PK', { dateStyle: 'medium' })}
                  {'  ·  '}{item.timeSlot}
                </Text>
              </View>

              {/* Student's reason */}
              {item.studentMessage ? (
                <Text style={styles.reason} numberOfLines={2}>💬 {item.studentMessage}</Text>
              ) : null}

              {/* Teacher response */}
              {item.teacherResponse ? (
                <Text style={styles.teacherResp}>📩 {item.teacherResponse}</Text>
              ) : null}

              {/* Actions */}
              <View style={styles.cardActions}>
                <TouchableOpacity
                  style={styles.msgBtn}
                  onPress={() => navigation.navigate('AppointmentChat', { appointment: item })}
                  activeOpacity={0.8}
                >
                  <Feather name="message-circle" size={14} color={hasUnread ? '#fff' : COLORS.primary} />
                  <Text style={[styles.msgBtnText, hasUnread && { color: '#fff' }]}>Messages</Text>
                  {hasUnread && (
                    <View style={styles.unreadDot} />
                  )}
                  {msgCount > 0 && !hasUnread && (
                    <View style={styles.msgBadge}>
                      <Text style={styles.msgBadgeText}>{msgCount}</Text>
                    </View>
                  )}
                </TouchableOpacity>

                <View style={[styles.statusPill, { backgroundColor: dot + '20' }]}>
                  <View style={[styles.statusDot, { backgroundColor: dot }]} />
                  <Text style={[styles.statusPillText, { color: dot }]}>{item.status}</Text>
                </View>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary, paddingTop: 52, paddingBottom: 20,
    paddingHorizontal: 20, borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
    flexDirection: 'row', alignItems: 'flex-end', gap: 10, flexWrap: 'wrap',
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff', flex: 1 },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.6)', fontWeight: '600' },
  bookBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20,
  },
  bookBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },

  list: { padding: 16, paddingBottom: 100 },
  card: {
    backgroundColor: COLORS.card, borderRadius: 18, padding: 16,
    marginBottom: 12, ...SHADOWS.light,
  },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  avatarCircle: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.primary + '15',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarLetter: { fontSize: 20, fontWeight: '800', color: COLORS.primary },
  teacherName: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  dept: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },

  slotRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  slotText: { fontSize: 13, color: '#64748B', fontWeight: '500' },
  reason: { fontSize: 13, color: '#475569', fontStyle: 'italic', marginBottom: 6 },
  teacherResp: { fontSize: 13, color: COLORS.primary, fontStyle: 'italic', marginBottom: 6 },

  cardActions: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F1F5F9',
  },
  msgBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: COLORS.primary + '10',
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20,
  },
  msgBtnText: { fontSize: 13, fontWeight: '700', color: COLORS.primary },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#EF4444' },
  msgBadge: {
    backgroundColor: COLORS.primary, borderRadius: 10,
    paddingHorizontal: 6, paddingVertical: 1,
    minWidth: 18, alignItems: 'center',
  },
  msgBadgeText: { color: '#fff', fontSize: 10, fontWeight: '800' },
  statusPill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20,
  },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusPillText: { fontSize: 12, fontWeight: '700' },

  emptyBox: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  emptySub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', paddingHorizontal: 30 },
  emptyBookBtn: {
    marginTop: 16, backgroundColor: COLORS.primary,
    paddingHorizontal: 28, paddingVertical: 12, borderRadius: 24,
  },
  emptyBookBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
});

export default AppointmentsScreen;

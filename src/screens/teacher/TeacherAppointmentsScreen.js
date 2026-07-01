import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, StatusBar, TouchableOpacity, Alert, RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../utils/constants';
import useAppointmentStore from '../../store/appointmentStore';
import useAuthStore from '../../store/authStore';
import appointmentService from '../../services/appointmentService';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';

const statusColor = {
  Pending: '#F59E0B',
  Confirmed: '#10B981',
  Cancelled: '#EF4444',
  Completed: '#6366F1',
};

const TeacherAppointmentsScreen = ({ navigation }) => {
  const { user } = useAuthStore();
  const { appointments, isLoading: loading, fetchAppointments } = useAppointmentStore();
  const [refreshing, setRefreshing] = useState(false);

  useFocusEffect(useCallback(() => { fetchAppointments(); }, []));

  const respond = async (id, status) => {
    try {
      await appointmentService.respondToAppointment(id, status, null);
      // Let it refresh via focus effect or do a manual fetch:
      fetchAppointments();
    } catch (e) {
      Alert.alert('Error', 'Could not update appointment.');
    }
  };

  const confirmAction = (id, status) => {
    Alert.alert(
      `${status} Appointment`,
      `Are you sure you want to ${status.toLowerCase()} this appointment?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: status, onPress: () => respond(id, status) },
      ]
    );
  };

  if (loading) return <Loader fullScreen text="Loading appointments…" />;

  const pendingCount = appointments.filter(a => a.status === 'Pending').length;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle}>Appointment Requests</Text>
          {pendingCount > 0 ? (
            <Text style={styles.headerSub}>{pendingCount} pending review</Text>
          ) : (
            <Text style={styles.headerSub}>All caught up ✓</Text>
          )}
        </View>
        <TouchableOpacity
          style={styles.officeBtn}
          onPress={() => navigation.navigate('SetOfficeHours')}
        >
          <Feather name="clock" size={13} color="#fff" />
          <Text style={styles.officeBtnText}>Office Hours</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={appointments}
        keyExtractor={item => item._id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={async () => { setRefreshing(true); await fetchAppointments(); setRefreshing(false); }}
            tintColor={COLORS.primary}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Text style={{ fontSize: 52 }}>📅</Text>
            <Text style={styles.emptyTitle}>No Appointments</Text>
            <Text style={styles.emptySub}>Students will appear here when they book a slot.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const msgCount = item.messages?.length || 0;
          const hasUnread = user?.role === 'student' ? item.hasUnreadStudent : item.hasUnreadTeacher;
          const dot = statusColor[item.status] || '#94A3B8';
          return (
            <View style={styles.card}>
              {/* Student info */}
              <View style={styles.cardTop}>
                <View style={styles.avatarCircle}>
                  <Text style={styles.avatarLetter}>
                    {(item.studentId?.name || 'S')[0].toUpperCase()}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.studentName}>{item.studentId?.name || 'Student'}</Text>
                  <Text style={styles.roll}>{item.studentId?.rollNo || '—'}</Text>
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

              {/* Student's message */}
              {item.studentMessage ? (
                <Text style={styles.studentMsg}>💬 "{item.studentMessage}"</Text>
              ) : null}

              {/* Confirm/Cancel buttons for pending */}
              {item.status === 'Pending' && (
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.confirmBtn]}
                    onPress={() => confirmAction(item._id, 'Confirmed')}
                  >
                    <Feather name="check" size={14} color={COLORS.success} />
                    <Text style={[styles.actionBtnText, { color: COLORS.success }]}>Confirm</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionBtn, styles.declineBtn]}
                    onPress={() => confirmAction(item._id, 'Cancelled')}
                  >
                    <Feather name="x" size={14} color={COLORS.error} />
                    <Text style={[styles.actionBtnText, { color: COLORS.error }]}>Decline</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Message button row */}
              <View style={styles.cardFooter}>
                <TouchableOpacity
                  style={styles.msgBtn}
                  onPress={() => navigation.navigate('AppointmentChat', { appointment: item })}
                  activeOpacity={0.8}
                >
                  <Feather name="message-circle" size={14} color={hasUnread ? '#fff' : COLORS.primary} />
                  <Text style={[styles.msgBtnText, hasUnread && { color: '#fff' }]}>Message Student</Text>
                  {hasUnread && (
                    <View style={styles.unreadDot} />
                  )}
                  {msgCount > 0 && !hasUnread && (
                    <View style={styles.msgBadge}>
                      <Text style={styles.msgBadgeText}>{msgCount}</Text>
                    </View>
                  )}
                </TouchableOpacity>

                {item.status === 'Confirmed' && (
                  <TouchableOpacity
                    style={styles.completeBtn}
                    onPress={() => confirmAction(item._id, 'Completed')}
                  >
                    <Text style={styles.completeBtnText}>Mark Done</Text>
                  </TouchableOpacity>
                )}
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
    flexDirection: 'row', alignItems: 'center', gap: 12,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 3, fontWeight: '600' },
  officeBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20,
  },
  officeBtnText: { color: '#fff', fontWeight: '700', fontSize: 12 },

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
  studentName: { fontSize: 15, fontWeight: '800', color: COLORS.textPrimary },
  roll: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },

  slotRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  slotText: { fontSize: 13, color: '#64748B', fontWeight: '500' },
  studentMsg: { fontSize: 13, color: '#475569', fontStyle: 'italic', marginBottom: 10 },

  actionRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  actionBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, padding: 10, borderRadius: 12, borderWidth: 1.5,
  },
  confirmBtn: { backgroundColor: COLORS.success + '10', borderColor: COLORS.success },
  declineBtn: { backgroundColor: COLORS.error + '10', borderColor: COLORS.error },
  actionBtnText: { fontWeight: '700', fontSize: 13 },

  cardFooter: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 12, borderTopWidth: 1, borderTopColor: '#F1F5F9',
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
  completeBtn: {
    backgroundColor: '#6366F1' + '15', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 8, borderWidth: 1, borderColor: '#6366F1',
  },
  completeBtnText: { color: '#6366F1', fontWeight: '700', fontSize: 12 },

  emptyBox: { alignItems: 'center', paddingVertical: 60, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary },
  emptySub: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', paddingHorizontal: 30 },
});

export default TeacherAppointmentsScreen;

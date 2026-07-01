import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform,
  StatusBar, TextInput, Alert, ActivityIndicator,
} from 'react-native';
import { Feather, FontAwesome5 } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../utils/constants';
import appointmentService from '../../services/appointmentService';

// Generate the next 7 days from today
const getNextDays = () => {
  const days = [];
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    days.push({
      label: i === 0 ? 'Today' : dayNames[d.getDay()],
      date: d.getDate(),
      full: d,
    });
  }
  return days;
};

const TIME_SLOTS = ['9:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '2:00 PM', '3:00 PM', '4:00 PM'];

const BookAppointmentScreen = ({ navigation }) => {
  const [teachers, setTeachers] = useState([]);
  const [loadingTeachers, setLoadingTeachers] = useState(true);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [selectedTime, setSelectedTime] = useState(TIME_SLOTS[1]);
  const [reason, setReason] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const DAYS = getNextDays();

  useEffect(() => {
    appointmentService.getTeachers()
      .then(data => {
        setTeachers(data || []);
        if (data?.length > 0) setSelectedTeacher(data[0]);
      })
      .catch(() => Alert.alert('Error', 'Could not load teachers list.'))
      .finally(() => setLoadingTeachers(false));
  }, []);

  const handleBook = async () => {
    if (!selectedTeacher) { Alert.alert('Missing', 'Please select a teacher.'); return; }
    if (!reason.trim()) { Alert.alert('Missing', 'Please describe the reason for your appointment.'); return; }

    setIsBooking(true);
    try {
      await appointmentService.bookAppointment({
        teacherId: selectedTeacher._id,
        date: DAYS[selectedDayIndex].full.toISOString(),
        timeSlot: selectedTime,
        studentMessage: reason.trim(),
      });

      Alert.alert('Appointment Requested! 📅', `Your appointment with ${selectedTeacher.name} has been sent for approval.`, [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Booking Failed', e.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book Appointment</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Teacher Picker */}
        <Text style={styles.sectionLabel}>Select Teacher</Text>
        {loadingTeachers ? (
          <ActivityIndicator color={COLORS.primary} style={{ marginVertical: 16 }} />
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.teacherRow}>
            {teachers.map(teacher => {
              const active = selectedTeacher?._id === teacher._id;
              return (
                <TouchableOpacity
                  key={teacher._id}
                  style={[styles.teacherChip, active && styles.teacherChipActive]}
                  onPress={() => setSelectedTeacher(teacher)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.teacherAvatar, active && styles.teacherAvatarActive]}>
                    <Text style={[styles.teacherAvatarText, active && { color: '#fff' }]}>
                      {teacher.name[0].toUpperCase()}
                    </Text>
                  </View>
                  <View style={styles.teacherInfo}>
                    <Text style={[styles.teacherName, active && styles.teacherNameActive]}>
                      {teacher.name}
                    </Text>
                    {teacher.department ? (
                      <Text style={[styles.teacherDept, active && styles.teacherDeptActive]}>
                        {teacher.department}
                      </Text>
                    ) : null}
                  </View>
                  {active && <Feather name="check-circle" size={16} color="#fff" style={{ marginLeft: 4 }} />}
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}

        {/* Date Picker */}
        <Text style={styles.sectionLabel}>Select Date</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateRow}>
          {DAYS.map((item, index) => {
            const active = index === selectedDayIndex;
            return (
              <TouchableOpacity
                key={index}
                style={[styles.dateBox, active && styles.dateBoxActive]}
                onPress={() => setSelectedDayIndex(index)}
                activeOpacity={0.8}
              >
                <Text style={[styles.dateDay, active && styles.dateTextActive]}>{item.label}</Text>
                <Text style={[styles.dateNum, active && styles.dateTextActive]}>{item.date}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Time Picker */}
        <Text style={styles.sectionLabel}>Select Time Slot</Text>
        <View style={styles.timeGrid}>
          {TIME_SLOTS.map(time => {
            const active = selectedTime === time;
            return (
              <TouchableOpacity
                key={time}
                style={[styles.timeChip, active && styles.timeChipActive]}
                onPress={() => setSelectedTime(time)}
                activeOpacity={0.8}
              >
                <Text style={[styles.timeText, active && styles.timeTextActive]}>{time}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Reason */}
        <Text style={styles.sectionLabel}>Reason for Appointment *</Text>
        <TextInput
          style={styles.reasonInput}
          placeholder="e.g. Assignment clarification, grade query, project discussion…"
          placeholderTextColor="#94A3B8"
          value={reason}
          onChangeText={setReason}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        {/* Summary */}
        {selectedTeacher && (
          <View style={styles.summaryCard}>
            <FontAwesome5 name="calendar-check" size={16} color={COLORS.primary} />
            <Text style={styles.summaryText}>
              <Text style={{ fontWeight: '700' }}>{selectedTeacher.name}</Text>
              {'  ·  '}
              {DAYS[selectedDayIndex].full.toLocaleDateString('en-PK', { dateStyle: 'medium' })}
              {'  ·  '}{selectedTime}
            </Text>
          </View>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Book Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.bookBtn, isBooking && { opacity: 0.7 }]}
          onPress={handleBook}
          disabled={isBooking}
          activeOpacity={0.9}
        >
          {isBooking ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <FontAwesome5 name="calendar-plus" size={16} color="#fff" style={{ marginRight: 10 }} />
              <Text style={styles.bookBtnText}>Request Appointment</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },

  header: {
    backgroundColor: COLORS.primary,
    paddingTop: Platform.OS === 'android' ? 44 : 56,
    paddingBottom: 18,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  backBtn: { padding: 4 },
  headerTitle: { color: '#fff', fontSize: 20, fontWeight: '800' },

  scroll: { padding: 20 },
  sectionLabel: {
    fontSize: 14, fontWeight: '700', color: '#475569',
    marginBottom: 12, marginTop: 20,
  },

  // Teacher
  teacherRow: { gap: 10, paddingBottom: 4 },
  teacherChip: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 16,
    padding: 12, gap: 10,
    borderWidth: 1.5, borderColor: '#E2E8F0',
    ...SHADOWS.light,
  },
  teacherChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  teacherAvatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: COLORS.primary + '20',
    alignItems: 'center', justifyContent: 'center',
  },
  teacherAvatarActive: { backgroundColor: 'rgba(255,255,255,0.25)' },
  teacherAvatarText: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  teacherInfo: { maxWidth: 130 },
  teacherName: { fontSize: 14, fontWeight: '700', color: '#1E293B' },
  teacherNameActive: { color: '#fff' },
  teacherDept: { fontSize: 11, color: '#94A3B8', marginTop: 2 },
  teacherDeptActive: { color: 'rgba(255,255,255,0.75)' },

  // Dates
  dateRow: { gap: 10, paddingBottom: 4 },
  dateBox: {
    width: 62, height: 76, borderRadius: 14,
    backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#E2E8F0', ...SHADOWS.light,
  },
  dateBoxActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  dateDay: { fontSize: 12, color: '#94A3B8', fontWeight: '600', marginBottom: 4 },
  dateNum: { fontSize: 18, color: '#334155', fontWeight: '800' },
  dateTextActive: { color: '#fff' },

  // Times
  timeGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  timeChip: {
    paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 20, backgroundColor: '#fff',
    borderWidth: 1.5, borderColor: '#E2E8F0', ...SHADOWS.light,
  },
  timeChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  timeText: { fontSize: 13, fontWeight: '600', color: '#64748B' },
  timeTextActive: { color: '#fff' },

  // Reason
  reasonInput: {
    backgroundColor: '#fff', borderRadius: 14, padding: 14,
    fontSize: 14, color: '#1E293B', minHeight: 100,
    borderWidth: 1.5, borderColor: '#E2E8F0', ...SHADOWS.light,
  },

  // Summary
  summaryCard: {
    marginTop: 20, backgroundColor: '#EFF6FF',
    borderRadius: 12, padding: 14,
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderWidth: 1, borderColor: '#BFDBFE',
  },
  summaryText: { fontSize: 13, color: COLORS.primary, flex: 1 },

  // Footer button
  footer: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff', paddingHorizontal: 20,
    paddingTop: 12, paddingBottom: Platform.OS === 'ios' ? 34 : 20,
    borderTopWidth: 1, borderTopColor: '#F1F5F9',
    ...SHADOWS.light,
  },
  bookBtn: {
    backgroundColor: COLORS.primary, borderRadius: 28, paddingVertical: 16,
    alignItems: 'center', flexDirection: 'row', justifyContent: 'center',
  },
  bookBtnText: { color: '#fff', fontSize: 17, fontWeight: '800' },
});

export default BookAppointmentScreen;

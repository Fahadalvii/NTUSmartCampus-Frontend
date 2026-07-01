import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, StatusBar, Image, Platform } from 'react-native';
import { Feather, FontAwesome5 } from '@expo/vector-icons';
import { COLORS, SIZES, SHADOWS } from '../../utils/constants';
import useAuthStore from '../../store/authStore';
import useAttendanceStore from '../../store/attendanceStore';

const DATES = [
  { day: 'Mon', date: '2' },
  { day: 'Tue', date: '3' },
  { day: 'Wed', date: '4' },
  { day: 'Thu', date: '5' },
  { day: 'Fri', date: '6' },
];

const TimetableScreen = ({ navigation }) => {
  const { user } = useAuthStore();
  const { studentAttendanceSummary } = useAttendanceStore();
  const firstName = user?.name ? user.name.split(' ')[0] : 'S';

  const [activeDay, setActiveDay] = useState('Mon');

  const userCourses = studentAttendanceSummary || [];

  const todaysClasses = [];
  userCourses.forEach(course => {
    const schedulesForDay = (course.schedule || []).filter(s => s.day === activeDay);
    schedulesForDay.forEach(sched => {
      todaysClasses.push({
        courseName: course.courseName,
        courseCode: course.courseCode,
        startTime: sched.startTime,
        endTime: sched.endTime,
        room: sched.room,
      });
    });
  });

  todaysClasses.sort((a, b) => {
    const parseTime = (t) => {
      if (!t) return 0;
      const [time, modifier] = t.split(' ');
      if (!time || !modifier) return 0;
      let [hours, minutes] = time.split(':');
      if (hours === '12') hours = '00';
      if (modifier === 'PM') hours = parseInt(hours, 10) + 12;
      return parseInt(hours) * 60 + parseInt(minutes || 0);
    };
    return parseTime(a.startTime) - parseTime(b.startTime);
  });

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      
      {/* Red Header Background */}
      <View style={styles.headerBg}>
        <SafeAreaView>
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.iconBtn}>
              <Feather name="arrow-left" size={24} color="#fff" />
            </TouchableOpacity>
            
            <Text style={styles.headerTitle}>NTU Smart Campus</Text>
            
            <TouchableOpacity style={styles.avatarBtn}>
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>{firstName[0]}</Text>
              </View>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>

      {/* Main Content Card (overlaps header) */}
      <View style={styles.mainCard}>
        <Text style={styles.pageTitle}>Timetable</Text>

        {/* Date Picker */}
        <View style={styles.dateSelector}>
          {DATES.map((d, index) => {
            const isToday = activeDay === d.day;
            return (
              <TouchableOpacity 
                key={index} 
                style={[styles.dateItem, isToday && styles.dateItemActive]}
                onPress={() => setActiveDay(d.day)}
              >
                <Text style={[styles.dayText, isToday && styles.textActive]}>{d.day}</Text>
                <Text style={[styles.dateText, isToday && styles.textActive]}>{d.date}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {todaysClasses.length === 0 ? (
            <Text style={{textAlign: 'center', marginTop: 40, color: COLORS.textSecondary}}>No classes scheduled for {activeDay}.</Text>
          ) : null}

          {todaysClasses.map((c, index) => {
            const icons = ['graduation-cap', 'laptop', 'book', 'project-diagram', 'code'];

            return (
              <View key={index} style={styles.classCard}>
                <View style={styles.classRow}>
                  <View style={styles.classIcon}>
                    <FontAwesome5 
                      name={icons[index % icons.length]} 
                      size={20} 
                      color={COLORS.primary} 
                    />
                  </View>
                  <View style={styles.classInfo}>
                    <Text style={styles.classTime}>{c.startTime} – {c.endTime}</Text>
                    <Text style={styles.className}>{c.courseName}</Text>
                    <Text style={styles.classMeta}>
                      {c.courseCode}
                    </Text>
                    <Text style={styles.classRoom}>{c.room}</Text>
                  </View>
                </View>
              </View>
            );
          })}
          <View style={{height: 40}} />
        </ScrollView>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary },
  headerBg: {
    backgroundColor: COLORS.primary,
    paddingBottom: 40,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: Platform.OS === 'android' ? 40 : 10,
    marginBottom: 20,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  iconBtn: { padding: 4 },
  badge: {
    position: 'absolute',
    top: -4,
    right: -6,
    backgroundColor: '#F59E0B',
    borderRadius: 10,
    minWidth: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: 'bold',
  },
  avatarBtn: { position: 'relative' },
  avatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '800',
  },
  mainCard: {
    flex: 1,
    backgroundColor: '#F8F9FA',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -20,
    paddingTop: 32,
    paddingHorizontal: 20,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 24,
  },
  dateSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingHorizontal: 4,
  },
  dateItem: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 16,
    width: 50,
  },
  dateItemActive: {
    backgroundColor: COLORS.primary,
    ...SHADOWS.medium,
  },
  dayText: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
    marginBottom: 4,
  },
  dateText: {
    fontSize: 18,
    color: COLORS.textPrimary,
    fontWeight: '700',
  },
  textActive: {
    color: '#fff',
  },
  todayText: {
    color: '#fff',
    fontSize: 10,
    marginTop: 4,
    fontWeight: '600',
  },
  scrollContent: {
    paddingBottom: 20,
  },
  classCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    ...SHADOWS.light,
  },
  classRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 16,
  },
  classIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#FEF2F2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  classInfo: {
    flex: 1,
  },
  classTime: {
    fontSize: 12,
    color: COLORS.textSecondary,
    fontWeight: '600',
    marginBottom: 6,
  },
  className: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 6,
  },
  classMeta: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 2,
  },
  classRoom: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  }
});

export default TimetableScreen;

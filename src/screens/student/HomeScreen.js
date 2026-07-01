import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, SafeAreaView, Image, Platform, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, FontAwesome5 } from '@expo/vector-icons';
import useAuthStore from '../../store/authStore';
import useAttendanceStore from '../../store/attendanceStore';
import useNoticeStore from '../../store/noticeStore';
import useAppointmentStore from '../../store/appointmentStore';
import { COLORS, SIZES, SHADOWS } from '../../utils/constants';

const QuickAction = ({ icon, family, label, onPress }) => (
  <TouchableOpacity style={styles.actionCard} onPress={onPress} activeOpacity={0.85}>
    <View style={styles.actionIconContainer}>
      {family === 'FontAwesome5' ? (
        <FontAwesome5 name={icon} size={24} color={COLORS.primary} />
      ) : (
        <Feather name={icon} size={24} color={COLORS.primary} />
      )}
    </View>
    <Text style={styles.actionLabel}>{label}</Text>
  </TouchableOpacity>
);

const HomeScreen = ({ navigation }) => {
  const { user } = useAuthStore();
  const { fetchStudentAttendance, studentAttendanceSummary, isLoading: isAttendanceLoading } = useAttendanceStore();
  const { notices, fetchNotices } = useNoticeStore();
  const { unreadMsgCount, fetchAppointments } = useAppointmentStore();
  
  const firstName = user?.name ? user.name.split(' ')[0] : 'Student';

  useEffect(() => {
    if (user?.role === 'student') {
      fetchStudentAttendance(user._id);
      fetchNotices(1, 5, {}, true); // Fetch top 5 recent notices
      fetchAppointments();
    }
  }, [user]);

  // Calculate real attendance stats
  const totalClasses = studentAttendanceSummary.reduce((acc, course) => acc + course.totalClasses, 0);
  const totalAttended = studentAttendanceSummary.reduce((acc, course) => acc + course.attended, 0);
  const overallPercentage = totalClasses === 0 ? 0 : Math.round((totalAttended / totalClasses) * 100);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />
      
      <ScrollView style={styles.flex} showsVerticalScrollIndicator={false} bounces={false}>
        {/* Red Gradient Header Area */}
        <LinearGradient
          colors={COLORS.primaryGradient}
          style={styles.headerGradient}
        >
          <SafeAreaView>
            {/* Top Bar */}
            <View style={styles.topBar}>
              {/* Message / Appointments icon — top left */}
              <TouchableOpacity
                style={styles.msgIconBtn}
                onPress={() => navigation.navigate('MyAppointments')}
                activeOpacity={0.8}
              >
                <FontAwesome5 name="comments" size={18} color="#fff" />
                {unreadMsgCount > 0 && (
                  <View style={[styles.badge, styles.msgBadge]}>
                    <Text style={styles.badgeText}>{unreadMsgCount}</Text>
                  </View>
                )}
              </TouchableOpacity>

              <Text style={styles.headerTitle}>NTU Smart Campus</Text>
              
              <TouchableOpacity style={styles.avatarBtn} onPress={() => navigation.navigate('Profile')}>
                {user?.profileImage ? (
                  <Image source={{ uri: user.profileImage }} style={styles.avatarPlaceholder} />
                ) : (
                  <View style={styles.avatarPlaceholder}>
                    <Text style={styles.avatarText}>{firstName[0]}</Text>
                  </View>
                )}
                <View style={[styles.badge, styles.avatarBadge]}>
                  <Text style={styles.badgeText}>1</Text>
                </View>
              </TouchableOpacity>
            </View>

            {/* Greeting */}
            <View style={styles.greetingContainer}>
              <Text style={styles.greetingTitle}>Hi {firstName} 👋</Text>
              <Text style={styles.greetingSub}>What would you like to do today?</Text>
            </View>

            {/* Prominent Attendance Card */}
            <LinearGradient
              colors={['#E11D48', '#BE123C']}
              style={styles.mainAttendanceCard}
            >
              <View style={styles.macContent}>
                <View style={styles.macHeader}>
                  <Feather name="check-square" size={18} color="#fff" />
                  <Text style={styles.macTitle}>Attendance</Text>
                </View>
                
                <View style={styles.macRow}>
                  <View>
                    {isAttendanceLoading ? (
                      <ActivityIndicator color="#fff" style={{alignSelf: 'flex-start', marginVertical: 4}} />
                    ) : (
                      <>
                        <Text style={styles.macPercentage}>{overallPercentage}% <Text style={styles.macPresent}>Present</Text></Text>
                        <Text style={styles.macClasses}>{totalAttended} of {totalClasses} classes attended</Text>
                      </>
                    )}
                  </View>
                  
                  <View style={styles.progressCircle}>
                    <Text style={styles.progressText}>{isAttendanceLoading ? '-' : `${overallPercentage}%`}</Text>
                    {!isAttendanceLoading && <Feather name="check" size={14} color="#fff" style={{marginTop: -2}} />}
                  </View>
                </View>

                <TouchableOpacity style={styles.macViewBtn} onPress={() => navigation.navigate('Attendance')}>
                  <Text style={styles.macViewText}>View Attendance</Text>
                  <Feather name="chevron-right" size={16} color="#fff" />
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </SafeAreaView>
        </LinearGradient>

        <View style={styles.body}>
          {/* Quick Actions Grid */}
          <View style={[styles.actionsGrid, { flexWrap: 'wrap', gap: 10 }]}>
            <QuickAction icon="calendar-check" family="FontAwesome5" label="Attendance" onPress={() => navigation.navigate('Attendance')} />
            <QuickAction icon="calendar-alt" family="FontAwesome5" label="Timetable" onPress={() => navigation.navigate('Timetable')} />
            <QuickAction icon="book-open" family="FontAwesome5" label="Academics" onPress={() => navigation.navigate('Academics')} />
            <QuickAction icon="heartbeat" family="FontAwesome5" label="Health" onPress={() => navigation.navigate('Health')} />
            <QuickAction icon="shield-alt" family="FontAwesome5" label="Report Issue" onPress={() => navigation.navigate('Complaints')} />
            <QuickAction icon="comments" family="FontAwesome5" label="Appointments" onPress={() => navigation.navigate('MyAppointments')} />
            <QuickAction icon="map-marked-alt" family="FontAwesome5" label="Campus Map" onPress={() => navigation.navigate('CampusMap')} />
          </View>

          {/* Today's Classes */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Today's Classes</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Timetable')}>
              <Text style={styles.viewAllBtn}>View All <Feather name="chevron-right" size={14}/></Text>
            </TouchableOpacity>
          </View>
          
          {studentAttendanceSummary && studentAttendanceSummary.length > 0 ? (
            <View style={styles.card}>
              <View style={styles.classRow}>
                <View style={styles.classIcon}>
                  <FontAwesome5 name="graduation-cap" size={20} color={COLORS.primary} />
                </View>
                <View style={styles.classInfo}>
                  <Text style={styles.classTime}>10:00 AM – 11:30 AM</Text>
                  <Text style={styles.className}>{studentAttendanceSummary[0].courseName}</Text>
                  <Text style={styles.classMeta}>{studentAttendanceSummary[0].courseCode}  •  LT 5</Text>
                </View>
                <Feather name="chevron-right" size={20} color={COLORS.textSecondary} />
              </View>
            </View>
          ) : (
            <View style={styles.card}>
              <Text style={{textAlign: 'center', color: COLORS.textSecondary, padding: 10}}>No classes today</Text>
            </View>
          )}

          {/* Notices */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Notices</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Notices')}>
              <Text style={styles.viewAllBtn}>View All <Feather name="chevron-right" size={14}/></Text>
            </TouchableOpacity>
          </View>
          
          {notices && notices.length > 0 ? (
            <View style={styles.card}>
              <View style={styles.classRow}>
                <View style={styles.classIcon}>
                  <FontAwesome5 name="bullhorn" size={20} color={COLORS.primary} />
                </View>
                <View style={styles.classInfo}>
                  <Text style={styles.noticeTitle}>{notices[0].title}</Text>
                  <Text style={styles.noticeDesc} numberOfLines={2}>
                    {notices[0].body}
                  </Text>
                </View>
              </View>
            </View>
          ) : (
            <View style={styles.card}>
              <Text style={{textAlign: 'center', color: COLORS.textSecondary, padding: 10}}>No recent notices</Text>
            </View>
          )}

          <View style={{ height: 100 }} />
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  flex: { flex: 1 },
  headerGradient: {
    paddingBottom: 40,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: Platform.OS === 'android' ? 40 : 10,
    marginBottom: 24,
  },
  msgIconBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  iconBtn: {
    padding: 4,
  },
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
  msgBadge: {
    top: -4,
    right: -4,
  },
  avatarBtn: {
    position: 'relative',
  },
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
  avatarBadge: {
    top: -2,
    right: -4,
    backgroundColor: '#F59E0B',
  },
  greetingContainer: {
    paddingHorizontal: 24,
    marginBottom: 20,
  },
  greetingTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 6,
  },
  greetingSub: {
    fontSize: 15,
    color: 'rgba(255,255,255,0.85)',
  },
  mainAttendanceCard: {
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 20,
    ...SHADOWS.medium,
    marginBottom: -60, // overlap effect
  },
  macHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  macTitle: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  macRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  macPercentage: {
    fontSize: 32,
    fontWeight: '800',
    color: '#fff',
    marginBottom: 4,
  },
  macPresent: {
    fontSize: 16,
    fontWeight: '600',
  },
  macClasses: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.8)',
  },
  progressCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 6,
    borderColor: 'rgba(255,255,255,0.3)',
    borderTopColor: '#fff', // Fake progress
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressText: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
  },
  macViewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  macViewText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  body: {
    paddingHorizontal: 20,
    paddingTop: 80, // compensate for overlap
  },
  actionsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 32,
  },
  actionCard: {
    width: '30%',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    ...SHADOWS.light,
  },
  actionIconContainer: {
    marginBottom: 8,
  },
  actionLabel: {
    fontSize: 11,
    color: COLORS.textPrimary,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.textPrimary,
  },
  viewAllBtn: {
    fontSize: 14,
    color: COLORS.primary,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 16,
    marginBottom: 24,
    ...SHADOWS.light,
  },
  classRow: {
    flexDirection: 'row',
    alignItems: 'center',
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
    marginBottom: 4,
  },
  className: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  classMeta: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  noticeTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  noticeDesc: {
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 18,
  }
});

export default HomeScreen;

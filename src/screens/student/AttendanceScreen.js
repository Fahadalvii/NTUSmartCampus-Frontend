import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, SafeAreaView, Platform, TouchableOpacity, ActivityIndicator } from 'react-native';
import { Feather, FontAwesome5 } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../utils/constants';
import useAttendanceStore from '../../store/attendanceStore';
import useAuthStore from '../../store/authStore';

const getIconForCourse = (courseName) => {
  const name = courseName.toLowerCase();
  if (name.includes('data')) return { icon: 'database', color: COLORS.primary };
  if (name.includes('math') || name.includes('discrete')) return { icon: 'square-root-alt', color: '#64748B' };
  if (name.includes('software')) return { icon: 'laptop-code', color: COLORS.primary };
  if (name.includes('communication') || name.includes('english')) return { icon: 'comments', color: '#64748B' };
  return { icon: 'book', color: COLORS.primary };
};

const AttendanceScreen = ({ navigation }) => {
  const { user } = useAuthStore();
  const { studentAttendanceSummary, isLoading, fetchStudentAttendance } = useAttendanceStore();

  useEffect(() => {
    if (user && user._id) {
      fetchStudentAttendance(user._id);
    }
  }, [user]);

  const getProgressColor = (percent) => {
    return percent >= 80 ? COLORS.success : COLORS.error;
  };

  // Calculate overall metrics
  const totalClasses = studentAttendanceSummary.reduce((sum, c) => sum + c.totalClasses, 0);
  const totalAttended = studentAttendanceSummary.reduce((sum, c) => sum + c.attended, 0);
  const overallPercentage = totalClasses > 0 ? Math.round((totalAttended / totalClasses) * 100) : 0;
  const overallColor = getProgressColor(overallPercentage);

  return (
    <View style={styles.container}>
      {/* Header Background */}
      <View style={styles.headerBg}>
        <SafeAreaView>
          <View style={styles.topBar}>
            <TouchableOpacity style={styles.iconBtn}>
              <Feather name="message-square" size={24} color="#fff" />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>NTU Smart Campus</Text>
            <TouchableOpacity style={styles.avatarBtn}>
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>{user?.name?.[0] || 'S'}</Text>
              </View>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>

      {/* Main Content Card (overlaps header) */}
      <View style={styles.mainCard}>
        <Text style={styles.pageTitle}>Attendance</Text>

        {isLoading ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {/* Overall Card */}
            <View style={styles.overallCard}>
              <View style={styles.overallTextCont}>
                <Text style={styles.overallLabel}>Overall Attendance</Text>
                <Text style={styles.overallValue}>{overallPercentage}% <Text style={styles.overallPresent}>Present</Text></Text>
                <Text style={styles.overallSub}>{totalAttended} of {totalClasses} classes attended</Text>
              </View>
              <View style={[styles.progressCircle, { borderTopColor: overallColor, borderRightColor: overallColor, borderBottomColor: overallColor }]}>
                <Text style={[styles.progressText, { color: overallColor }]}>{overallPercentage}%</Text>
              </View>
            </View>

            {/* Subjects List */}
            {studentAttendanceSummary.length === 0 ? (
              <Text style={{ textAlign: 'center', marginTop: 20, color: COLORS.textSecondary }}>No attendance records found.</Text>
            ) : null}

            {studentAttendanceSummary.map((sub, index) => {
              const { icon, color } = getIconForCourse(sub.courseName);
              const progressColor = getProgressColor(sub.percentage);
              
              return (
                <View key={sub.courseId || index} style={styles.subjectCard}>
                  <View style={styles.subLeft}>
                    <FontAwesome5 name={icon} size={22} color={color} style={styles.subIcon} />
                    <View>
                      <Text style={styles.subName}>{sub.courseName}</Text>
                      <Text style={styles.subFraction}>{sub.attended} of {sub.totalClasses} classes</Text>
                    </View>
                  </View>
                  <View style={styles.subRight}>
                    <Text style={[styles.subPercent, { color: progressColor }]}>
                      {sub.percentage}%
                    </Text>
                    <View style={styles.progressBarBg}>
                      <View 
                        style={[
                          styles.progressBarFill, 
                          { width: `${sub.percentage}%`, backgroundColor: progressColor }
                        ]} 
                      />
                    </View>
                  </View>
                </View>
              );
            })}
            <View style={{height: 40}} />
          </ScrollView>
        )}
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
  badgeText: { color: '#fff', fontSize: 10, fontWeight: 'bold' },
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
  scrollContent: {
    paddingBottom: 40,
  },
  overallCard: {
    backgroundColor: '#fff',
    borderRadius: 24,
    padding: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    ...SHADOWS.light,
  },
  overallTextCont: {
    flex: 1,
  },
  overallLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  overallValue: {
    fontSize: 32,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  overallPresent: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  overallSub: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  progressCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 6,
    borderColor: '#E2E8F0',
    borderTopColor: COLORS.success,
    borderRightColor: COLORS.success,
    borderBottomColor: COLORS.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressText: {
    fontSize: 20,
    fontWeight: '800',
    color: COLORS.success,
  },
  subjectCard: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    ...SHADOWS.light,
  },
  subLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  subIcon: {
    width: 32,
  },
  subName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  subFraction: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  subRight: {
    alignItems: 'flex-end',
  },
  subPercent: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
  },
  progressBarBg: {
    width: 60,
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  }
});

export default AttendanceScreen;

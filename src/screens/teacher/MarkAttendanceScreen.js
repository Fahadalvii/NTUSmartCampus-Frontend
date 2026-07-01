import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, ActivityIndicator } from 'react-native';
import { Feather } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { COLORS, SHADOWS } from '../../utils/constants';
import useAttendanceStore from '../../store/attendanceStore';

const MarkAttendanceScreen = ({ navigation }) => {
  const [activeTab, setActiveTab] = useState('Mark Attendance');
  const { teacherCourses, isLoading, fetchTeacherCourses, submitAttendance, fetchCourseAttendance, courseAttendanceSummary } = useAttendanceStore();
  const [students, setStudents] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchTeacherCourses();
  }, []);

  useEffect(() => {
    // Auto-select the first course and initialize students state
    if (teacherCourses && teacherCourses.length > 0) {
      const course = teacherCourses[0];
      setSelectedCourse(course);
      fetchCourseAttendance(course._id);
      
      const initialStudents = (course.studentIds || []).map(st => ({
        id: st._id,
        name: st.name,
        rollNo: st.rollNo,
        status: 'Present' // default
      }));
      setStudents(initialStudents);
    }
  }, [teacherCourses]);

  const toggleStatus = (id) => {
    setStudents(students.map(s => {
      if (s.id === id) {
        return { ...s, status: s.status === 'Present' ? 'Absent' : 'Present' };
      }
      return s;
    }));
  };

  const handleComplete = async () => {
    if (!selectedCourse || students.length === 0) return;
    
    setIsSubmitting(true);
    const records = students.map(s => ({
      studentId: s.id,
      status: s.status
    }));

    const result = await submitAttendance(selectedCourse._id, new Date().toISOString(), records);
    setIsSubmitting(false);

    if (result.success) {
      Toast.show({
        type: 'success',
        text1: 'Attendance Marked!',
        text2: `Successfully saved attendance for ${selectedCourse.name}.`
      });
      // Optionally reset or navigate away
    } else {
      Toast.show({
        type: 'error',
        text1: 'Failed to mark attendance',
        text2: result.error || 'Please try again.'
      });
    }
  };

  const presentCount = students.filter(s => s.status === 'Present').length;
  const absentCount = students.length - presentCount;
  
  const todayDate = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric' });

  // Compute student stats for Attendance List tab
  const getStudentStats = (studentId) => {
    if (!courseAttendanceSummary || courseAttendanceSummary.length === 0) return { attended: 0, total: 0, percent: 0 };
    const total = courseAttendanceSummary.length;
    let attended = 0;
    courseAttendanceSummary.forEach(session => {
      const rec = session.records.find(r =>
        r.studentId?.toString() === studentId?.toString()
      );
      if (rec && (rec.status === 'Present' || rec.status === 'Late')) {
        attended++;
      }
    });
    const percent = total > 0 ? Math.round((attended / total) * 100) : 0;
    return { attended, total, percent };
  };

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.headerSafeArea}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Feather name="arrow-left" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Attendance</Text>
          <View style={styles.placeholder} />
        </View>
      </SafeAreaView>

      <View style={styles.mainCard}>
        {/* Custom Tabs */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'Mark Attendance' && styles.activeTab]}
            onPress={() => setActiveTab('Mark Attendance')}
          >
            <Text style={[styles.tabText, activeTab === 'Mark Attendance' && styles.activeTabText]}>
              Mark Attendance
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.tab, activeTab === 'Attendance List' && styles.activeTab]}
            onPress={() => setActiveTab('Attendance List')}
          >
            <Text style={[styles.tabText, activeTab === 'Attendance List' && styles.activeTabText]}>
              Attendance List
            </Text>
          </TouchableOpacity>
        </View>

        {isLoading && !selectedCourse ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            <Text style={styles.dateHeader}>Today, {todayDate}</Text>

            {selectedCourse && (
              <View style={styles.classDetailsCard}>
                <Text style={styles.className}>{selectedCourse.name}</Text>
                <Text style={styles.classTime}>{selectedCourse.code}</Text>
                <Text style={styles.classRoom}>{selectedCourse.credits} Credits</Text>
              </View>
            )}

            {activeTab === 'Mark Attendance' ? (
              <>
                <Text style={styles.listTitle}>Class List</Text>
                {students.length === 0 ? (
                  <Text style={{textAlign: 'center', color: COLORS.textSecondary, marginTop: 20}}>No students enrolled in this course.</Text>
                ) : (
                  <View style={styles.studentsList}>
                    {students.map(student => (
                      <View key={student.id} style={styles.studentRow}>
                        <View style={styles.studentInfo}>
                          <View style={styles.avatar}>
                            <Text style={styles.avatarText}>{student.name?.[0] || 'S'}</Text>
                          </View>
                          <View>
                            <Text style={styles.studentName}>{student.name}</Text>
                            <Text style={styles.studentRoll}>{student.rollNo}</Text>
                          </View>
                        </View>

                        <TouchableOpacity 
                          style={[
                            styles.statusBtn, 
                            student.status === 'Present' ? styles.statusBtnPresent : styles.statusBtnAbsent
                          ]}
                          onPress={() => toggleStatus(student.id)}
                        >
                          {student.status === 'Present' ? (
                            <Feather name="check" size={14} color="#fff" style={styles.statusIcon} />
                          ) : null}
                          <Text style={styles.statusBtnText}>{student.status}</Text>
                          <Feather name="chevron-down" size={14} color="#fff" style={styles.statusChevron} />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                )}
              </>
            ) : (
              <>
                <Text style={styles.listTitle}>Overall Attendance</Text>
                {students.length === 0 ? (
                  <Text style={{textAlign: 'center', color: COLORS.textSecondary, marginTop: 20}}>No students enrolled in this course.</Text>
                ) : (
                  <View style={styles.studentsList}>
                    {students.map(student => {
                      const stats = getStudentStats(student.id);
                      const isShort = stats.percent < 65;
                      return (
                        <View key={student.id} style={styles.studentRow}>
                          <View style={styles.studentInfo}>
                            <View style={styles.avatar}>
                              <Text style={styles.avatarText}>{student.name?.[0] || 'S'}</Text>
                            </View>
                            <View>
                              <Text style={styles.studentName}>{student.name}</Text>
                              <Text style={styles.studentRoll}>{student.rollNo}</Text>
                            </View>
                          </View>

                          <View style={{alignItems: 'flex-end'}}>
                            <Text style={[styles.percentText, isShort && styles.percentTextShort]}>
                              {stats.percent}%
                            </Text>
                            <Text style={styles.studentRoll}>{stats.attended} / {stats.total} Classes</Text>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                )}
              </>
            )}
          </ScrollView>
        )}
      </View>

      {/* Bottom Action Bar */}
      {activeTab === 'Mark Attendance' && (
        <View style={styles.bottomBar}>
          <View style={styles.statsContainer}>
            <Text style={styles.statsText}>
              {presentCount} Present · <Text style={styles.statsAbsent}>{absentCount}</Text>
            </Text>
            <View style={styles.statsBarBg}>
              <View style={[styles.statsBarFill, { flex: presentCount || 1 }]} />
              <View style={[styles.statsBarAbsentFill, { flex: absentCount || 0 }]} />
            </View>
          </View>
          
          <TouchableOpacity 
            style={[styles.completeBtn, isSubmitting && { opacity: 0.7 }]} 
            onPress={handleComplete}
            disabled={isSubmitting || students.length === 0}
          >
            {isSubmitting ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Text style={styles.completeBtnText}>Mark as Complete</Text>
            )}
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.primary },
  headerSafeArea: {
    backgroundColor: COLORS.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: Platform.OS === 'android' ? 30 : 0,
  },
  backBtn: { padding: 8, marginLeft: -8 },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  placeholder: { width: 40 },
  mainCard: {
    flex: 1,
    backgroundColor: '#fff',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingTop: 16,
    paddingHorizontal: 20,
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginBottom: 20,
  },
  tab: {
    flex: 1,
    paddingVertical: 16,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 3,
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: 15,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  activeTabText: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  scrollContent: {
    paddingBottom: 100, // Space for bottom bar
  },
  dateHeader: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 16,
  },
  classDetailsCard: {
    backgroundColor: '#F8F9FA',
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  className: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  classTime: {
    fontSize: 14,
    color: COLORS.textSecondary,
    marginBottom: 4,
  },
  classRoom: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  listTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 16,
  },
  studentsList: {
    gap: 16,
  },
  studentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  studentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E2E8F0',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 2,
  },
  studentRoll: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  statusBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    minWidth: 100,
    justifyContent: 'center',
  },
  statusBtnPresent: {
    backgroundColor: COLORS.success,
  },
  statusBtnAbsent: {
    backgroundColor: COLORS.error,
  },
  statusBtnText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  statusIcon: {
    marginRight: 6,
  },
  statusChevron: {
    marginLeft: 6,
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    paddingBottom: Platform.OS === 'ios' ? 34 : 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    ...SHADOWS.medium,
  },
  statsContainer: {
    flex: 1,
    marginRight: 16,
  },
  statsText: {
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  statsAbsent: {
    color: COLORS.error,
  },
  statsBarBg: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: 3,
    flexDirection: 'row',
    overflow: 'hidden',
    width: '100%',
  },
  statsBarFill: {
    backgroundColor: COLORS.success,
    height: '100%',
  },
  statsBarAbsentFill: {
    backgroundColor: '#FCA5A5',
    height: '100%',
  },
  completeBtn: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 24,
  },
  completeBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 15,
  },
  percentText: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.success,
    marginBottom: 2,
  },
  percentTextShort: {
    color: COLORS.error,
  }
});

export default MarkAttendanceScreen;

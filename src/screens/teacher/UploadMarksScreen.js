import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  StatusBar, SafeAreaView, ActivityIndicator, Alert, Platform
} from 'react-native';
import { FontAwesome5, Ionicons } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../utils/constants';
import api from '../../services/api';

const UploadMarksScreen = () => {
  const [courses, setCourses] = useState([]);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [students, setStudents] = useState([]);
  const [marks, setMarks] = useState({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeStudent, setActiveStudent] = useState(null);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await api.get('/attendance/courses');
      setCourses(res.data.data || []);
    } catch (e) {
      Alert.alert('Error', 'Failed to load courses.');
    } finally {
      setLoading(false);
    }
  };

  const selectCourse = async (course) => {
    setSelectedCourse(course);
    setStudents(course.studentIds || []);
    setActiveStudent(null);

    // Fetch existing marks for this course
    try {
      const res = await api.get(`/marks/course/${course._id}`);
      const existing = {};
      (res.data.data || []).forEach(m => {
        existing[m.studentId._id || m.studentId] = {
          mid: m.mid?.toString() || '',
          sessional: m.sessional?.toString() || '',
          final: m.final?.toString() || '',
        };
      });
      setMarks(existing);
    } catch (e) {
      setMarks({});
    }
  };

  const updateMark = (studentId, field, value) => {
    setMarks(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [field]: value,
      }
    }));
  };

  const saveMarks = async (studentId) => {
    const studentMarks = marks[studentId] || {};
    const mid = parseFloat(studentMarks.mid);
    const sessional = parseFloat(studentMarks.sessional);
    const final = parseFloat(studentMarks.final);

    if (studentMarks.mid && (isNaN(mid) || mid < 0 || mid > 25)) {
      Alert.alert('Invalid Marks', 'Mid marks must be between 0 and 25.'); return;
    }
    if (studentMarks.sessional && (isNaN(sessional) || sessional < 0 || sessional > 25)) {
      Alert.alert('Invalid Marks', 'Sessional marks must be between 0 and 25.'); return;
    }
    if (studentMarks.final && (isNaN(final) || final < 0 || final > 50)) {
      Alert.alert('Invalid Marks', 'Final marks must be between 0 and 50.'); return;
    }

    setSaving(true);
    try {
      await api.post('/marks', {
        studentId,
        courseId: selectedCourse._id,
        ...(studentMarks.mid !== '' && { mid }),
        ...(studentMarks.sessional !== '' && { sessional }),
        ...(studentMarks.final !== '' && { final }),
      });
      Alert.alert('Saved ✅', 'Marks uploaded successfully!');
      setActiveStudent(null);
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to save marks.');
    } finally {
      setSaving(false);
    }
  };

  const getTotal = (studentId) => {
    const m = marks[studentId] || {};
    const mid = parseFloat(m.mid) || 0;
    const sessional = parseFloat(m.sessional) || 0;
    const final = parseFloat(m.final) || 0;
    return mid + sessional + final;
  };

  const getGrade = (total) => {
    if (total >= 90) return { grade: 'A+', color: '#10B981' };
    if (total >= 80) return { grade: 'A', color: '#10B981' };
    if (total >= 70) return { grade: 'B', color: '#3B82F6' };
    if (total >= 60) return { grade: 'C', color: '#F59E0B' };
    if (total >= 50) return { grade: 'D', color: '#F97316' };
    return { grade: 'F', color: '#DC2626' };
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#DC2626" />

      {/* Header */}
      <View style={styles.headerBg}>
        <SafeAreaView>
          <View style={styles.headerRow}>
            <View style={styles.logoBox}>
              <FontAwesome5 name="chart-bar" size={18} color="#DC2626" />
            </View>
            <Text style={styles.headerTitle}>Upload Marks</Text>
          </View>
          <Text style={styles.headerSub}>
            {selectedCourse ? selectedCourse.name : 'Select a course to begin'}
          </Text>
        </SafeAreaView>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 60 }} />
      ) : !selectedCourse ? (
        /* Course Selection */
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.sectionTitle}>Select Course</Text>
          {courses.length === 0 ? (
            <Text style={styles.emptyText}>No courses assigned to you.</Text>
          ) : (
            courses.map(course => (
              <TouchableOpacity
                key={course._id}
                style={styles.courseCard}
                onPress={() => selectCourse(course)}
              >
                <View style={styles.courseIconBox}>
                  <FontAwesome5 name="book" size={18} color="#DC2626" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.courseName}>{course.name}</Text>
                  <Text style={styles.courseCode}>{course.code} • {(course.studentIds || []).length} Students</Text>
                </View>
                <FontAwesome5 name="chevron-right" size={14} color="#94A3B8" />
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      ) : (
        /* Students Marks Entry */
        <View style={{ flex: 1 }}>
          <View style={styles.courseInfoBar}>
            <TouchableOpacity onPress={() => setSelectedCourse(null)} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={20} color="#DC2626" />
              <Text style={styles.backBtnText}>Change Course</Text>
            </TouchableOpacity>
            <View style={styles.marksGuide}>
              <Text style={styles.marksGuideText}>Mid/25 + Ses/25 + Final/50 = 100</Text>
            </View>
          </View>

          <ScrollView contentContainerStyle={styles.content}>
            {students.length === 0 ? (
              <Text style={styles.emptyText}>No students enrolled in this course.</Text>
            ) : (
              students.map(student => {
                const total = getTotal(student._id);
                const { grade, color } = getGrade(total);
                const isExpanded = activeStudent === student._id;

                return (
                  <View key={student._id} style={styles.studentCard}>
                    <TouchableOpacity
                      style={styles.studentHeader}
                      onPress={() => setActiveStudent(isExpanded ? null : student._id)}
                    >
                      <View style={styles.studentAvatar}>
                        <Text style={styles.studentAvatarText}>{student.name[0]}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.studentName}>{student.name}</Text>
                        <Text style={styles.studentRoll}>{student.rollNo || 'N/A'}</Text>
                      </View>
                      <View style={[styles.gradeBadge, { backgroundColor: color + '20' }]}>
                        <Text style={[styles.gradeText, { color }]}>{grade}</Text>
                      </View>
                      <Text style={[styles.totalText, { color }]}>{total}/100</Text>
                      <Ionicons
                        name={isExpanded ? 'chevron-up' : 'chevron-down'}
                        size={18}
                        color="#94A3B8"
                        style={{ marginLeft: 8 }}
                      />
                    </TouchableOpacity>

                    {isExpanded && (
                      <View style={styles.marksInputArea}>
                        <View style={styles.marksRow}>
                          {/* Mid */}
                          <View style={styles.marksField}>
                            <Text style={styles.marksFieldLabel}>Mid Exam</Text>
                            <Text style={styles.marksFieldMax}>Max: 25</Text>
                            <TextInput
                              style={styles.marksInput}
                              value={marks[student._id]?.mid || ''}
                              onChangeText={(v) => updateMark(student._id, 'mid', v)}
                              keyboardType="numeric"
                              placeholder="0"
                              placeholderTextColor="#CBD5E1"
                              maxLength={2}
                            />
                          </View>
                          {/* Sessional */}
                          <View style={styles.marksField}>
                            <Text style={styles.marksFieldLabel}>Sessional</Text>
                            <Text style={styles.marksFieldMax}>Max: 25</Text>
                            <TextInput
                              style={styles.marksInput}
                              value={marks[student._id]?.sessional || ''}
                              onChangeText={(v) => updateMark(student._id, 'sessional', v)}
                              keyboardType="numeric"
                              placeholder="0"
                              placeholderTextColor="#CBD5E1"
                              maxLength={2}
                            />
                          </View>
                          {/* Final */}
                          <View style={styles.marksField}>
                            <Text style={styles.marksFieldLabel}>Final Exam</Text>
                            <Text style={styles.marksFieldMax}>Max: 50</Text>
                            <TextInput
                              style={styles.marksInput}
                              value={marks[student._id]?.final || ''}
                              onChangeText={(v) => updateMark(student._id, 'final', v)}
                              keyboardType="numeric"
                              placeholder="0"
                              placeholderTextColor="#CBD5E1"
                              maxLength={2}
                            />
                          </View>
                        </View>

                        <TouchableOpacity
                          style={styles.saveBtn}
                          onPress={() => saveMarks(student._id)}
                          disabled={saving}
                        >
                          {saving ? (
                            <ActivityIndicator color="#fff" size="small" />
                          ) : (
                            <>
                              <FontAwesome5 name="save" size={14} color="#fff" />
                              <Text style={styles.saveBtnText}>Save Marks</Text>
                            </>
                          )}
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                );
              })
            )}
            <View style={{ height: 80 }} />
          </ScrollView>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  headerBg: {
    backgroundColor: '#DC2626',
    paddingTop: Platform.OS === 'android' ? 40 : 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    ...SHADOWS.medium,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  logoBox: {
    width: 32, height: 32, backgroundColor: '#fff', borderRadius: 8,
    alignItems: 'center', justifyContent: 'center', marginRight: 10,
  },
  headerTitle: { fontSize: 20, color: '#fff', fontWeight: '800' },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.7)', marginTop: 2 },

  content: { padding: 16 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: '#1E293B', marginBottom: 16 },
  emptyText: { textAlign: 'center', color: '#94A3B8', marginTop: 40, fontSize: 15 },

  courseCard: {
    flexDirection: 'row', alignItems: 'center', gap: 14,
    backgroundColor: '#fff', borderRadius: 16, padding: 16,
    marginBottom: 12, ...SHADOWS.light,
  },
  courseIconBox: {
    width: 48, height: 48, borderRadius: 14, backgroundColor: '#FEF2F2',
    alignItems: 'center', justifyContent: 'center',
  },
  courseName: { fontSize: 15, fontWeight: '700', color: '#1E293B' },
  courseCode: { fontSize: 12, color: '#64748B', marginTop: 2 },

  courseInfoBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 10, backgroundColor: '#fff',
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  backBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  backBtnText: { color: '#DC2626', fontWeight: '600', fontSize: 14 },
  marksGuide: { backgroundColor: '#F1F5F9', borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 },
  marksGuideText: { fontSize: 11, color: '#475569', fontWeight: '600' },

  studentCard: {
    backgroundColor: '#fff', borderRadius: 16, marginBottom: 12, ...SHADOWS.light, overflow: 'hidden',
  },
  studentHeader: {
    flexDirection: 'row', alignItems: 'center', padding: 14, gap: 10,
  },
  studentAvatar: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#FEF2F2',
    alignItems: 'center', justifyContent: 'center',
  },
  studentAvatarText: { color: '#DC2626', fontWeight: '800', fontSize: 16 },
  studentName: { fontSize: 14, fontWeight: '700', color: '#1E293B' },
  studentRoll: { fontSize: 12, color: '#64748B' },
  gradeBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  gradeText: { fontWeight: '800', fontSize: 13 },
  totalText: { fontWeight: '700', fontSize: 14, marginLeft: 4 },

  marksInputArea: {
    borderTopWidth: 1, borderTopColor: '#F1F5F9',
    padding: 14, backgroundColor: '#FAFAFA',
  },
  marksRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  marksField: { flex: 1, alignItems: 'center' },
  marksFieldLabel: { fontSize: 11, fontWeight: '700', color: '#475569', marginBottom: 2 },
  marksFieldMax: { fontSize: 10, color: '#94A3B8', marginBottom: 6 },
  marksInput: {
    width: '100%', height: 52, borderRadius: 12, backgroundColor: '#fff',
    borderWidth: 1.5, borderColor: '#E2E8F0',
    textAlign: 'center', fontSize: 22, fontWeight: '800', color: '#1E293B',
  },
  saveBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, backgroundColor: '#DC2626', borderRadius: 12, paddingVertical: 12,
  },
  saveBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});

export default UploadMarksScreen;

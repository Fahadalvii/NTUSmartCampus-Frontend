import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform, StatusBar, SafeAreaView, ActivityIndicator } from 'react-native';
import { Feather, FontAwesome5, Ionicons } from '@expo/vector-icons';
import useAuthStore from '../../store/authStore';
import useAcademicStore from '../../store/academicStore';

const AcademicsScreen = ({ navigation }) => {
  const { user } = useAuthStore();
  const { enrolledCourses, studentMarks, isLoadingCourses, isLoadingMarks, fetchMyCourses, fetchStudentMarks } = useAcademicStore();
  const [activeTab, setActiveTab] = useState('courses'); // 'courses' or 'marks'

  useEffect(() => {
    fetchMyCourses();
    if (user?._id) {
      fetchStudentMarks(user._id);
    }
  }, [user]);

  const renderCourses = () => {
    if (isLoadingCourses) return <ActivityIndicator size="large" color="#DC2626" style={{ marginTop: 50 }} />;
    if (!enrolledCourses || enrolledCourses.length === 0) {
      return (
        <View style={styles.emptyState}>
          <FontAwesome5 name="book-open" size={48} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>No Courses Found</Text>
          <Text style={styles.emptySub}>You are not currently enrolled in any active courses.</Text>
        </View>
      );
    }

    return enrolledCourses.map((course) => (
      <View key={course._id} style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.iconBox}>
            <FontAwesome5 name="graduation-cap" size={20} color="#DC2626" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.courseCode}>{course.code}</Text>
            <Text style={styles.courseName}>{course.name}</Text>
          </View>
          <View style={styles.creditBadge}>
            <Text style={styles.creditText}>{course.creditHours} CR</Text>
          </View>
        </View>
        <View style={styles.divider} />
        <View style={styles.cardFooter}>
          <Feather name="user" size={14} color="#64748B" />
          <Text style={styles.footerText}>Teacher: {course.teacherId?.name || 'Unassigned'}</Text>
        </View>
      </View>
    ));
  };

  const renderMarks = () => {
    if (isLoadingMarks) return <ActivityIndicator size="large" color="#DC2626" style={{ marginTop: 50 }} />;
    if (!studentMarks || studentMarks.length === 0) {
      return (
        <View style={styles.emptyState}>
          <FontAwesome5 name="clipboard-list" size={48} color="#CBD5E1" />
          <Text style={styles.emptyTitle}>No Marks Available</Text>
          <Text style={styles.emptySub}>Your teachers have not uploaded any marks for you yet.</Text>
        </View>
      );
    }

    return studentMarks.map((mark) => (
      <View key={mark._id} style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={[styles.iconBox, { backgroundColor: '#F0FDF4' }]}>
            <FontAwesome5 name="check-circle" size={20} color="#16A34A" />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.courseCode}>{mark.courseId?.code || 'N/A'}</Text>
            <Text style={styles.courseName}>{mark.courseId?.name || 'Unknown Course'}</Text>
          </View>
          <View style={[styles.creditBadge, { backgroundColor: '#FEF2F2' }]}>
             <Text style={[styles.creditText, { color: '#DC2626' }]}>Total: {mark.total !== null ? mark.total : '-'}</Text>
          </View>
        </View>
        
        <View style={styles.marksGrid}>
          <View style={styles.markItem}>
            <Text style={styles.markLabel}>Mid</Text>
            <Text style={styles.markValue}>{mark.mid !== null ? mark.mid : '-'}<Text style={styles.markTotal}> / 25</Text></Text>
          </View>
          <View style={styles.markItem}>
            <Text style={styles.markLabel}>Sessional</Text>
            <Text style={styles.markValue}>{mark.sessional !== null ? mark.sessional : '-'}<Text style={styles.markTotal}> / 25</Text></Text>
          </View>
          <View style={styles.markItem}>
            <Text style={styles.markLabel}>Final</Text>
            <Text style={styles.markValue}>{mark.final !== null ? mark.final : '-'}<Text style={styles.markTotal}> / 50</Text></Text>
          </View>
        </View>
      </View>
    ));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#DC2626" />
      
      {/* Header */}
      <View style={styles.headerBackground}>
        <SafeAreaView>
          <View style={styles.headerContent}>
            <View style={styles.headerTitleRow}>
              <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12 }}>
                <Ionicons name="arrow-back" size={24} color="#fff" />
              </TouchableOpacity>
              <Text style={styles.headerTitle}>Academics</Text>
            </View>
          </View>

          {/* Custom Tabs */}
          <View style={styles.tabContainer}>
            <TouchableOpacity 
              style={[styles.tabBtn, activeTab === 'courses' && styles.tabBtnActive]}
              onPress={() => setActiveTab('courses')}
            >
              <Text style={[styles.tabText, activeTab === 'courses' && styles.tabTextActive]}>My Courses</Text>
            </TouchableOpacity>
            <TouchableOpacity 
              style={[styles.tabBtn, activeTab === 'marks' && styles.tabBtnActive]}
              onPress={() => setActiveTab('marks')}
            >
              <Text style={[styles.tabText, activeTab === 'marks' && styles.tabTextActive]}>My Marks</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>

      <ScrollView style={styles.body} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
        {activeTab === 'courses' ? renderCourses() : renderMarks()}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  headerBackground: {
    backgroundColor: '#DC2626',
    paddingTop: Platform.OS === 'android' ? 40 : 50,
    paddingBottom: 0,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    ...Platform.select({
      android: { elevation: 8 },
      ios: { shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
    }),
  },
  headerContent: { paddingHorizontal: 20, marginBottom: 16 },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center' },
  headerTitle: { fontSize: 20, color: '#fff', fontWeight: '800' },
  tabContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 20,
  },
  tabBtn: {
    paddingVertical: 12,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabBtnActive: {
    borderBottomColor: '#fff',
  },
  tabText: {
    fontSize: 15,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.7)',
  },
  tabTextActive: {
    color: '#fff',
  },
  body: {
    flex: 1,
    padding: 20,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    ...Platform.select({
      android: { elevation: 3 },
      ios: { shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } },
    }),
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBox: {
    width: 44, height: 44, borderRadius: 12, backgroundColor: '#FEF2F2',
    alignItems: 'center', justifyContent: 'center',
  },
  courseCode: { fontSize: 13, color: '#DC2626', fontWeight: '700', marginBottom: 2 },
  courseName: { fontSize: 16, color: '#1E293B', fontWeight: '700' },
  creditBadge: {
    backgroundColor: '#F1F5F9',
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: 8,
  },
  creditText: { fontSize: 12, fontWeight: '700', color: '#64748B' },
  divider: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 12 },
  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  footerText: { fontSize: 13, color: '#64748B', fontWeight: '500' },
  marksGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    backgroundColor: '#F8FAFC',
    borderRadius: 12,
    padding: 12,
  },
  markItem: {
    flex: 1,
    alignItems: 'center',
  },
  markLabel: {
    fontSize: 12,
    color: '#64748B',
    fontWeight: '600',
    marginBottom: 4,
  },
  markValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1E293B',
  },
  markTotal: {
    fontSize: 12,
    color: '#94A3B8',
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 80,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#475569',
    marginTop: 16,
    marginBottom: 8,
  },
  emptySub: {
    fontSize: 14,
    color: '#94A3B8',
    textAlign: 'center',
    paddingHorizontal: 40,
  }
});

export default AcademicsScreen;

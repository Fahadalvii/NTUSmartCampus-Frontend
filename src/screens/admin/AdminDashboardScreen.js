import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, StatusBar, RefreshControl, Dimensions, TouchableOpacity } from 'react-native';
import { LineChart } from 'react-native-chart-kit';
import Svg, { Circle } from 'react-native-svg';
import useAdminStore from '../../store/adminStore';
import useAuthStore from '../../store/authStore';

const screenWidth = Dimensions.get('window').width;

const CircularProgress = ({ value, total, color, label }) => {
  const size = 110;
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const progress = (value / total) * circumference;

  return (
    <View style={styles.circularProgressContainer}>
      <Svg width={size} height={size}>
        <Circle stroke="#F1F5F9" cx={size / 2} cy={size / 2} r={radius} strokeWidth={strokeWidth} fill="none" />
        <Circle
          stroke={color}
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${progress} ${circumference}`}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={styles.circularTextContainer}>
        <Text style={[styles.circularValue, { color }]}>{value}</Text>
      </View>
      <View style={styles.legendRow}>
        <View style={[styles.legendDot, { backgroundColor: color }]} />
        <Text style={styles.legendLabel}>{label}</Text>
      </View>
    </View>
  );
};

const AdminDashboardScreen = ({ navigation }) => {
  const { dashboardStats, isLoading, fetchDashboardData } = useAdminStore();
  const { user } = useAuthStore();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const chartData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{ data: [500, 1000, 1300, 1250, 1200, 1500, 1100] }]
  };

  const pending = dashboardStats?.complaints?.pending || 0;
  const resolved = dashboardStats?.complaints?.resolved || 0;
  const totalIssues = dashboardStats?.complaints?.total || 1; // avoid divide by zero

  const usersStat = dashboardStats?.users || { total: 0, students: 0, teachers: 0, healthStaff: 0 };
  const attStat = dashboardStats?.attendance || { rate: 0, present: 0, absent: 0, total: 0 };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#DC2626" />
      
      {/* Red Header Background */}
      <View style={styles.headerBackground}>
        <View style={styles.headerContent}>
          <View style={styles.headerTitleRow}>
            <Text style={styles.headerIcon}>💬</Text>
            <Text style={styles.headerTitle}>Admin Dashboard</Text>
          </View>
          <TouchableOpacity style={styles.avatarContainer} onPress={() => navigation.navigate('Settings')}>
            <Text style={styles.avatarText}>{(user?.name || 'A')[0].toUpperCase()}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={fetchDashboardData} tintColor="#DC2626" />}
      >
        <Text style={styles.pageTitle}>Admin Dashboard</Text>

        {/* User Statistics Section */}
        <Text style={styles.sectionTitle}>User Statistics</Text>
        <View style={styles.statsRow}>
          <View style={[styles.statBox, { backgroundColor: '#4A90E2' }]}>
            <Text style={styles.statIcon}>👥</Text>
            <Text style={styles.statValue}>{usersStat.total}</Text>
            <Text style={styles.statLabel}>Total Users</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: '#48BB78' }]}>
            <Text style={styles.statIcon}>🎓</Text>
            <Text style={styles.statValue}>{usersStat.students}</Text>
            <Text style={styles.statLabel}>Students</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: '#F6AD55' }]}>
            <Text style={styles.statIcon}>👨‍🏫</Text>
            <Text style={styles.statValue}>{usersStat.teachers}</Text>
            <Text style={styles.statLabel}>Teachers</Text>
          </View>
          <View style={[styles.statBox, { backgroundColor: '#4FD1C5' }]}>
            <Text style={styles.statIcon}>🏥</Text>
            <Text style={styles.statValue}>{usersStat.healthStaff}</Text>
            <Text style={styles.statLabel}>Health Staff</Text>
          </View>
        </View>
        
        <TouchableOpacity style={styles.outlineButton} onPress={() => navigation.navigate('Users')}>
          <Text style={styles.outlineButtonText}>View All Users</Text>
        </TouchableOpacity>

        {/* Issues Overview Section */}
        <Text style={styles.sectionTitle}>Issues Overview</Text>
        <View style={styles.cardContainer}>
          <View style={styles.issuesRow}>
            <CircularProgress value={pending} total={totalIssues} color="#F6AD55" label="Pending Issues" />
            <CircularProgress value={resolved} total={totalIssues} color="#48BB78" label="Resolved Issues" />
          </View>
          <TouchableOpacity style={[styles.outlineButton, { marginTop: 20 }]} onPress={() => navigation.navigate('Issues')}>
            <Text style={styles.outlineButtonText}>View Issues</Text>
          </TouchableOpacity>
        </View>

        {/* Attendance Analytics Section */}
        <Text style={styles.sectionTitle}>Attendance Analytics</Text>
        <View style={styles.cardContainer}>
          <Text style={styles.chartTitle}>Attendance This Week</Text>
          <LineChart
            data={chartData}
            width={screenWidth - 60}
            height={160}
            withDots={true}
            withInnerLines={true}
            withOuterLines={false}
            withVerticalLines={false}
            withHorizontalLabels={true}
            chartConfig={{
              backgroundColor: '#fff',
              backgroundGradientFrom: '#fff',
              backgroundGradientTo: '#fff',
              decimalPlaces: 0,
              color: (opacity = 1) => `rgba(220, 38, 38, ${opacity})`,
              labelColor: (opacity = 1) => `rgba(100, 116, 139, ${opacity})`,
              style: { borderRadius: 16 },
              propsForDots: { r: '4', strokeWidth: '2', stroke: '#DC2626' }
            }}
            style={styles.chartStyle}
          />
          
          <View style={styles.attendancePillsRow}>
            <View style={[styles.pill, { backgroundColor: '#4A90E2' }]}>
              <Text style={styles.pillValue}>{attStat.rate}%</Text>
              <Text style={styles.pillLabel}>Attendance Rate</Text>
            </View>
            <View style={[styles.pill, { backgroundColor: '#48BB78' }]}>
              <Text style={styles.pillValue}>{attStat.present}</Text>
              <Text style={styles.pillLabel}>Present Users</Text>
            </View>
            <View style={[styles.pill, { backgroundColor: '#F56565' }]}>
              <Text style={styles.pillValue}>{attStat.absent}</Text>
              <Text style={styles.pillLabel}>Absent Users</Text>
            </View>
            <View style={[styles.pill, { backgroundColor: '#F6AD55' }]}>
              <Text style={styles.pillValue}>{attStat.total}</Text>
              <Text style={styles.pillLabel}>Total Check-Ins</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  headerBackground: {
    backgroundColor: '#DC2626',
    paddingTop: 50,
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
  headerIcon: { fontSize: 24, marginRight: 8 },
  headerTitle: { fontSize: 20, color: '#fff', fontWeight: '600' },
  avatarContainer: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: '#DC2626', fontSize: 20, fontWeight: 'bold' },
  scrollContent: {
    paddingHorizontal: 16,
    paddingBottom: 40,
    marginTop: -30,
  },
  pageTitle: {
    fontSize: 22,
    fontWeight: '600',
    color: '#333',
    marginBottom: 20,
    marginLeft: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#475569',
    marginBottom: 12,
    marginLeft: 8,
    marginTop: 10,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  statBox: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 4,
    marginHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  statIcon: { fontSize: 20, marginBottom: 8 },
  statValue: { fontSize: 16, fontWeight: '700', color: '#fff', marginBottom: 4 },
  statLabel: { fontSize: 11, color: 'rgba(255,255,255,0.9)', textAlign: 'center' },
  outlineButton: {
    borderWidth: 1.5,
    borderColor: '#DC2626',
    borderRadius: 24,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  outlineButtonText: { color: '#DC2626', fontSize: 16, fontWeight: '600' },
  cardContainer: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
    marginBottom: 16,
  },
  issuesRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  circularProgressContainer: { alignItems: 'center', justifyContent: 'center' },
  circularTextContainer: { position: 'absolute', top: 38 },
  circularValue: { fontSize: 28, fontWeight: '700' },
  legendRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  legendDot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  legendLabel: { fontSize: 12, color: '#64748B', fontWeight: '500' },
  chartTitle: { fontSize: 15, fontWeight: '600', color: '#64748B', marginBottom: 10 },
  chartStyle: { marginVertical: 8, borderRadius: 16 },
  attendancePillsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 },
  pill: { flex: 1, borderRadius: 8, paddingVertical: 12, marginHorizontal: 3, alignItems: 'center' },
  pillValue: { fontSize: 14, fontWeight: '700', color: '#fff', marginBottom: 4 },
  pillLabel: { fontSize: 9, color: 'rgba(255,255,255,0.9)', textAlign: 'center' },
});

export default AdminDashboardScreen;


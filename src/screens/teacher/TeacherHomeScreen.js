import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar } from 'react-native';
import { COLORS, SHADOWS } from '../../utils/constants';
import useAuthStore from '../../store/authStore';

const TeacherHomeScreen = ({ navigation }) => {
  const { user } = useAuthStore();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>{greeting} 👋</Text>
            <Text style={styles.userName}>{user?.name || 'Teacher'}</Text>
            <Text style={styles.userRole}>{user?.department || 'Faculty'}</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{(user?.name || 'T')[0].toUpperCase()}</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        {[
          { emoji: '✅', title: 'Mark Attendance', desc: 'Mark class attendance for your courses', nav: 'Attendance', color: COLORS.success },
          { emoji: '📢', title: 'Post Notice', desc: 'Share announcements with students', nav: 'Notices', color: COLORS.accent },
          { emoji: '📅', title: 'Appointments', desc: 'Manage student appointment requests', nav: 'Appointments', color: COLORS.primary },
          { emoji: '🗺️', title: 'Campus Map', desc: 'Navigate the university campus & blueprints', nav: 'CampusMap', color: '#3B82F6' },
        ].map(item => (
          <TouchableOpacity
            key={item.title}
            style={styles.actionCard}
            onPress={() => navigation.navigate(item.nav)}
            activeOpacity={0.85}
          >
            <View style={[styles.actionIcon, { backgroundColor: item.color + '20' }]}>
              <Text style={{ fontSize: 30 }}>{item.emoji}</Text>
            </View>
            <View style={styles.actionInfo}>
              <Text style={styles.actionTitle}>{item.title}</Text>
              <Text style={styles.actionDesc}>{item.desc}</Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        ))}
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary, paddingTop: 52, paddingBottom: 24,
    paddingHorizontal: 20, borderBottomLeftRadius: 28, borderBottomRightRadius: 28,
  },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  greeting: { fontSize: 13, color: 'rgba(255,255,255,0.65)', fontWeight: '500' },
  userName: { fontSize: 22, fontWeight: '800', color: '#fff', marginTop: 2 },
  userRole: { fontSize: 12, color: COLORS.accent, marginTop: 2, fontWeight: '600' },
  avatar: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: COLORS.accent, alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 20, fontWeight: '800', color: '#fff' },
  content: { padding: 16 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 14, marginTop: 4 },
  actionCard: {
    backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12,
    flexDirection: 'row', alignItems: 'center', gap: 14, ...SHADOWS.light,
  },
  actionIcon: { width: 60, height: 60, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  actionInfo: { flex: 1 },
  actionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 2 },
  actionDesc: { fontSize: 12, color: COLORS.textSecondary },
  arrow: { fontSize: 24, color: COLORS.textSecondary },
});

export default TeacherHomeScreen;

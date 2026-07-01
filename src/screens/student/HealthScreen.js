import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, StatusBar, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../utils/constants';

const HealthScreen = ({ navigation }) => {
  const services = [
    {
      emoji: '📅',
      title: 'Book Appointment',
      desc: 'Schedule a visit to the health center',
      color: COLORS.primary,
      onPress: () => navigation.navigate('BookAppointment'),
    },
    {
      emoji: '📄',
      title: 'Upload Medical Report',
      desc: 'Get AI-powered analysis of your reports',
      color: '#8B5CF6',
      onPress: () => navigation.navigate('UploadReport'),
    },
    {
      emoji: '📋',
      title: 'My Appointments',
      desc: 'View your past and upcoming appointments',
      color: COLORS.accent,
      onPress: () => navigation.navigate('BookAppointment'),
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerEmoji}>🏥</Text>
        <Text style={styles.headerTitle}>Health Center</Text>
        <Text style={styles.headerSub}>NTU Health & Wellness Services</Text>
      </View>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {services.map(item => (
          <TouchableOpacity key={item.title} style={styles.serviceCard} onPress={item.onPress} activeOpacity={0.85}>
            <View style={[styles.serviceIcon, { backgroundColor: item.color + '20' }]}>
              <Text style={{ fontSize: 28 }}>{item.emoji}</Text>
            </View>
            <View style={styles.serviceInfo}>
              <Text style={styles.serviceTitle}>{item.title}</Text>
              <Text style={styles.serviceDesc}>{item.desc}</Text>
            </View>
            <Feather name="chevron-right" size={20} color={COLORS.textSecondary} />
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
    backgroundColor: COLORS.primary,
    paddingTop: Platform.OS === 'android' ? 48 : 56,
    paddingBottom: 28,
    paddingHorizontal: 20,
    alignItems: 'center',
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
  },
  backBtn: {
    position: 'absolute',
    top: Platform.OS === 'android' ? 44 : 52,
    left: 16,
    padding: 8,
  },
  headerEmoji: { fontSize: 48, marginBottom: 8 },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff', marginBottom: 4 },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.6)' },
  content: { padding: 16 },
  serviceCard: {
    backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12,
    flexDirection: 'row', alignItems: 'center', gap: 14, ...SHADOWS.light,
  },
  serviceIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  serviceInfo: { flex: 1 },
  serviceTitle: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary, marginBottom: 2 },
  serviceDesc: { fontSize: 12, color: COLORS.textSecondary },
});

export default HealthScreen;

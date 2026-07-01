import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, StatusBar, RefreshControl } from 'react-native';
import { COLORS, SHADOWS } from '../../utils/constants';
import api from '../../services/api';
import Loader from '../../components/common/Loader';

const PrayerRow = ({ name, time, isNext }) => (
  <View style={[styles.prayerRow, isNext && styles.prayerRowActive]}>
    <View style={[styles.prayerDot, isNext && styles.prayerDotActive]} />
    <Text style={[styles.prayerName, isNext && styles.prayerNameActive]}>{name}</Text>
    <Text style={[styles.prayerTime, isNext && styles.prayerTimeActive]}>{time}</Text>
  </View>
);

const PrayerTimesScreen = () => {
  const [prayerData, setPrayerData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => { loadPrayerTimes(); }, []);

  const loadPrayerTimes = async () => {
    try {
      // NTU Mianwali coordinates
      const res = await api.get('/prayer-times?lat=32.1027&lng=71.7438');
      setPrayerData(res.data.data);
    } catch (e) {} finally { setLoading(false); }
  };

  const onRefresh = async () => { setRefreshing(true); await loadPrayerTimes(); setRefreshing(false); };

  if (loading) return <Loader fullScreen text="Getting prayer times..." />;

  const prayers = prayerData?.prayers || {};
  const prayerList = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerEmoji}>🕌</Text>
          <Text style={styles.headerTitle}>Prayer Times</Text>
          <Text style={styles.headerLocation}>Namal Technology University, Mianwali</Text>
          <Text style={styles.headerDate}>{new Date().toLocaleDateString('en-PK', { dateStyle: 'long' })}</Text>

          {prayerData?.nextPrayer && (
            <View style={styles.nextPrayerCard}>
              <Text style={styles.nextLabel}>Next Prayer</Text>
              <Text style={styles.nextName}>{prayers[prayerData.nextPrayer]?.name}</Text>
              <Text style={styles.nextTime}>{prayerData.nextPrayerTime}</Text>
              {prayerData.minutesToNext !== null && (
                <Text style={styles.countdown}>in {prayerData.minutesToNext} minutes</Text>
              )}
            </View>
          )}
        </View>

        {/* Prayer list */}
        <View style={styles.card}>
          {prayerList.map(key => (
            <PrayerRow
              key={key}
              name={prayers[key]?.name || key}
              time={prayers[key]?.time || '—'}
              isNext={prayerData?.nextPrayer === key}
            />
          ))}
        </View>

        {/* Compass Note */}
        <View style={styles.compassCard}>
          <Text style={styles.compassEmoji}>🧭</Text>
          <Text style={styles.compassText}>
            Qibla direction: approximately 281° West-Northwest from Mianwali
          </Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary, paddingTop: 52, paddingBottom: 28,
    paddingHorizontal: 20, alignItems: 'center',
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
  },
  headerEmoji: { fontSize: 48, marginBottom: 8 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: '#fff', marginBottom: 4 },
  headerLocation: { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginBottom: 2 },
  headerDate: { fontSize: 13, color: COLORS.accent, fontWeight: '600', marginBottom: 16 },
  nextPrayerCard: {
    backgroundColor: 'rgba(255,255,255,0.15)', borderRadius: 16, padding: 16,
    alignItems: 'center', width: '100%',
  },
  nextLabel: { fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: '600', letterSpacing: 1 },
  nextName: { fontSize: 26, fontWeight: '900', color: '#fff', marginTop: 4 },
  nextTime: { fontSize: 18, color: COLORS.accent, fontWeight: '700' },
  countdown: { fontSize: 12, color: 'rgba(255,255,255,0.55)', marginTop: 4 },
  card: {
    backgroundColor: COLORS.card, borderRadius: 20, margin: 16,
    paddingVertical: 8, ...SHADOWS.light,
  },
  prayerRow: {
    flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20,
    paddingVertical: 14, gap: 14, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  prayerRowActive: { backgroundColor: COLORS.primary + '10' },
  prayerDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.border },
  prayerDotActive: { backgroundColor: COLORS.accent, width: 10, height: 10, borderRadius: 5 },
  prayerName: { flex: 1, fontSize: 16, fontWeight: '600', color: COLORS.textSecondary },
  prayerNameActive: { color: COLORS.primary, fontWeight: '800' },
  prayerTime: { fontSize: 15, fontWeight: '700', color: COLORS.textPrimary },
  prayerTimeActive: { color: COLORS.primary },
  compassCard: {
    backgroundColor: COLORS.card, borderRadius: 16, margin: 16, marginTop: 0,
    padding: 16, flexDirection: 'row', gap: 12, alignItems: 'center', ...SHADOWS.light,
  },
  compassEmoji: { fontSize: 28 },
  compassText: { flex: 1, fontSize: 13, color: COLORS.textSecondary, lineHeight: 18 },
});

export default PrayerTimesScreen;

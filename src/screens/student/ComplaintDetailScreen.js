import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, Image,
  TouchableOpacity, StatusBar, Alert
} from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../../utils/constants';
import Badge from '../../components/common/Badge';
import Loader from '../../components/common/Loader';
import complaintService from '../../services/complaintService';
import useAuthStore from '../../store/authStore';

const TimelineItem = ({ status, date, note, isLast }) => (
  <View style={styles.timelineItem}>
    <View style={styles.timelineLeft}>
      <View style={[styles.timelineDot, { backgroundColor: COLORS.primary }]} />
      {!isLast && <View style={styles.timelineLine} />}
    </View>
    <View style={styles.timelineContent}>
      <Badge status={status} />
      {date && <Text style={styles.timelineDate}>{new Date(date).toLocaleDateString('en-PK', { dateStyle: 'medium' })}</Text>}
      {note && <Text style={styles.timelineNote}>{note}</Text>}
    </View>
  </View>
);

const ComplaintDetailScreen = ({ route, navigation }) => {
  const { complaintId } = route.params;
  const { user } = useAuthStore();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadComplaint();
  }, [complaintId]);

  const loadComplaint = async () => {
    try {
      const data = await complaintService.getComplaintById(complaintId);
      setComplaint(data);
    } catch (e) {
      Alert.alert('Error', 'Could not load complaint details.');
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loader fullScreen text="Loading complaint..." />;
  if (!complaint) return null;

  const priorityColors = { Low: COLORS.success, Medium: COLORS.warning, High: '#F97316', Critical: COLORS.error };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      {/* Header */}
      <View style={[styles.header, { borderBottomColor: priorityColors[complaint.priority] }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>{complaint.title}</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Image */}
        {complaint.imageUrl && (
          <Image source={{ uri: complaint.imageUrl }} style={styles.image} resizeMode="cover" />
        )}

        <View style={styles.body}>
          {/* Status + Priority Row */}
          <View style={styles.badgeRow}>
            <Badge status={complaint.status} />
            <Badge status={complaint.priority} />
            <Badge status={complaint.category} />
          </View>

          {/* Info Card */}
          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>{complaint.title}</Text>
            <Text style={styles.infoDesc}>{complaint.description}</Text>

            <View style={styles.infoGrid}>
              <InfoRow label="Category" value={complaint.category} emoji="📂" />
              <InfoRow label="Priority" value={complaint.priority} emoji="⚡" />
              <InfoRow label="Location" value={complaint.location?.buildingName || 'Not specified'} emoji="📍" />
              <InfoRow label="Dept." value={complaint.assignedDepartment || complaint.suggestedDepartment || '—'} emoji="🏢" />
              <InfoRow label="Submitted" value={new Date(complaint.createdAt).toLocaleDateString('en-PK', { dateStyle: 'medium' })} emoji="📅" />
            </View>
          </View>

          {/* Admin Notes */}
          {complaint.adminNotes && (
            <View style={styles.adminNotesCard}>
              <Text style={styles.adminNotesTitle}>📋 Admin Notes</Text>
              <Text style={styles.adminNotesText}>{complaint.adminNotes}</Text>
            </View>
          )}

          {/* AI Analysis */}
          {complaint.aiAnalysis && (
            <View style={styles.aiCard}>
              <Text style={styles.aiCardTitle}>✨ AI Analysis</Text>
              <Text style={styles.aiCardText}>
                Suggested Dept: {complaint.aiAnalysis.suggestedDepartment || 'N/A'}
              </Text>
            </View>
          )}

          {/* Timeline */}
          <Text style={styles.timelineTitle}>Status Timeline</Text>
          <View style={styles.timelineCard}>
            <TimelineItem status="Pending" date={complaint.createdAt} />
            {complaint.status !== 'Pending' && (
              <TimelineItem status={complaint.status} date={complaint.updatedAt} note={complaint.adminNotes} isLast />
            )}
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

const InfoRow = ({ label, value, emoji }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoEmoji}>{emoji}</Text>
    <Text style={styles.infoLabel}>{label}</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary, paddingTop: 52, paddingBottom: 16,
    paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', borderBottomWidth: 3,
  },
  backBtn: { width: 36 },
  backText: { fontSize: 22, color: '#fff', fontWeight: '700' },
  headerTitle: { flex: 1, fontSize: 16, fontWeight: '800', color: '#fff', textAlign: 'center' },
  image: { width: '100%', height: 220 },
  body: { padding: 16 },
  badgeRow: { flexDirection: 'row', gap: 8, marginBottom: 14, flexWrap: 'wrap' },
  infoCard: {
    backgroundColor: COLORS.card, borderRadius: 16, padding: 16, marginBottom: 12, ...SHADOWS.light,
  },
  infoTitle: { fontSize: 18, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 6 },
  infoDesc: { fontSize: 14, color: COLORS.textSecondary, lineHeight: 20, marginBottom: 14 },
  infoGrid: { gap: 8 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  infoEmoji: { fontSize: 16, width: 24 },
  infoLabel: { fontSize: 13, color: COLORS.textSecondary, width: 70 },
  infoValue: { flex: 1, fontSize: 13, fontWeight: '600', color: COLORS.textPrimary },
  adminNotesCard: {
    backgroundColor: COLORS.primary + '10', borderRadius: 12, padding: 14, marginBottom: 12,
    borderLeftWidth: 4, borderLeftColor: COLORS.primary,
  },
  adminNotesTitle: { fontWeight: '700', color: COLORS.primary, marginBottom: 6, fontSize: 13 },
  adminNotesText: { color: COLORS.textSecondary, fontSize: 13, lineHeight: 18 },
  aiCard: {
    backgroundColor: COLORS.accent + '15', borderRadius: 12, padding: 14, marginBottom: 12,
  },
  aiCardTitle: { fontWeight: '700', color: COLORS.accent, marginBottom: 4, fontSize: 13 },
  aiCardText: { color: COLORS.textSecondary, fontSize: 13 },
  timelineTitle: { fontSize: 16, fontWeight: '800', color: COLORS.textPrimary, marginBottom: 12 },
  timelineCard: { backgroundColor: COLORS.card, borderRadius: 16, padding: 16, ...SHADOWS.light },
  timelineItem: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  timelineLeft: { alignItems: 'center', width: 20 },
  timelineDot: { width: 12, height: 12, borderRadius: 6, marginTop: 4 },
  timelineLine: { flex: 1, width: 2, backgroundColor: COLORS.border, marginVertical: 4 },
  timelineContent: { flex: 1, paddingBottom: 12 },
  timelineDate: { fontSize: 11, color: COLORS.textSecondary, marginTop: 4 },
  timelineNote: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4, fontStyle: 'italic' },
});

export default ComplaintDetailScreen;

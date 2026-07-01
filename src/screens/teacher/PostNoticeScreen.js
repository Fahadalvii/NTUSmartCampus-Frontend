import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, StatusBar, Alert,
  TouchableOpacity, Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Feather } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../utils/constants';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import useNoticeStore from '../../store/noticeStore';

const CATEGORIES = ['Academic', 'Event', 'Emergency', 'General'];

const PostNoticeScreen = ({ navigation }) => {
  const [form, setForm] = useState({ title: '', body: '', category: 'General' });
  const [eventDate, setEventDate] = useState(null);       // Date object or null
  const [showPicker, setShowPicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const { postNotice } = useNoticeStore();
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const onDateChange = (event, selectedDate) => {
    // On Android the picker closes after selection; on iOS it stays open
    if (Platform.OS === 'android') setShowPicker(false);
    if (event.type === 'dismissed') { setShowPicker(false); return; }
    if (selectedDate) setEventDate(selectedDate);
  };

  const formatDate = (date) => {
    if (!date) return null;
    return date.toISOString().split('T')[0]; // YYYY-MM-DD
  };

  const displayDate = (date) => {
    if (!date) return 'Tap to select a date';
    return date.toLocaleDateString('en-PK', { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
  };

  const handlePost = async () => {
    if (!form.title.trim() || !form.body.trim()) {
      Alert.alert('Missing Fields', 'Title and body are required.');
      return;
    }
    setLoading(true);
    try {
      // Send as a plain JSON object — backend's express.json() middleware handles this
      const payload = {
        title: form.title.trim(),
        body: form.body.trim(),
        category: form.category,
        ...(eventDate ? { eventDate: formatDate(eventDate) } : {}),
      };

      const result = await postNotice(payload);
      if (result.success) {
        Alert.alert('Posted! 🎉', 'Your notice has been posted and all students notified.', [
          {
            text: 'OK',
            onPress: () => {
              setForm({ title: '', body: '', category: 'General' });
              setEventDate(null);
            },
          },
        ]);
      } else {
        Alert.alert('Error', result.error || 'Failed to post notice.');
      }
    } catch (e) {
      Alert.alert('Error', e.response?.data?.message || 'Failed to post notice.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Post Notice</Text>
        <Text style={styles.headerSub}>Notify all students instantly</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.card}>

          {/* Category Chips */}
          <Text style={styles.fieldLabel}>Category</Text>
          <View style={styles.chipRow}>
            {CATEGORIES.map(cat => (
              <TouchableOpacity
                key={cat}
                style={[styles.catChip, form.category === cat && styles.catChipActive]}
                onPress={() => set('category', cat)}
              >
                <Text style={[styles.catChipText, form.category === cat && styles.catChipTextActive]}>
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Title */}
          <Input
            label="Title *"
            value={form.title}
            onChangeText={v => set('title', v)}
            placeholder="Notice title..."
          />

          {/* Body */}
          <Input
            label="Body *"
            value={form.body}
            onChangeText={v => set('body', v)}
            placeholder="Write the full notice here..."
            multiline
            numberOfLines={6}
            inputStyle={{ height: 120, textAlignVertical: 'top', paddingTop: 8 }}
          />

          {/* Event Date — Calendar Picker */}
          <Text style={styles.fieldLabel}>Event Date (optional)</Text>
          <TouchableOpacity
            style={styles.datePickerBtn}
            onPress={() => setShowPicker(true)}
            activeOpacity={0.8}
          >
            <Feather name="calendar" size={18} color={eventDate ? COLORS.primary : '#94A3B8'} style={{ marginRight: 10 }} />
            <Text style={[styles.datePickerText, eventDate && styles.datePickerTextSelected]}>
              {displayDate(eventDate)}
            </Text>
            {eventDate && (
              <TouchableOpacity
                style={styles.clearDateBtn}
                onPress={() => setEventDate(null)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Feather name="x" size={14} color="#94A3B8" />
              </TouchableOpacity>
            )}
          </TouchableOpacity>

          {/* DateTimePicker — shown as modal/dropdown */}
          {showPicker && (
            <DateTimePicker
              value={eventDate || today}
              mode="date"
              display={Platform.OS === 'ios' ? 'inline' : 'default'}
              minimumDate={today}
              onChange={onDateChange}
              accentColor={COLORS.primary}
            />
          )}

          {/* iOS: confirm button since inline picker stays open */}
          {showPicker && Platform.OS === 'ios' && (
            <TouchableOpacity style={styles.iosConfirmBtn} onPress={() => setShowPicker(false)}>
              <Text style={styles.iosConfirmText}>Confirm Date</Text>
            </TouchableOpacity>
          )}

          <Button
            title="📢 Post Notice & Notify All Students"
            onPress={handlePost}
            loading={loading}
            style={{ marginTop: 16 }}
          />
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary, paddingTop: 52, paddingBottom: 20,
    paddingHorizontal: 20, borderBottomLeftRadius: 24, borderBottomRightRadius: 24,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: '#fff' },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.6)', marginTop: 2 },
  content: { padding: 16 },
  card: { backgroundColor: COLORS.card, borderRadius: 16, padding: 16, ...SHADOWS.light },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textPrimary, marginBottom: 8, marginTop: 4 },
  chipRow: { flexDirection: 'row', gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  catChip: {
    paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20,
    backgroundColor: '#F1F5F9', borderWidth: 1, borderColor: '#E2E8F0',
  },
  catChipActive: { backgroundColor: '#DC2626', borderColor: '#DC2626' },
  catChipText: { fontSize: 13, fontWeight: '600', color: '#475569' },
  catChipTextActive: { color: '#fff' },

  datePickerBtn: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#F8FAFC', borderWidth: 1, borderColor: '#E2E8F0',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 14,
    marginBottom: 16,
  },
  datePickerText: { flex: 1, fontSize: 14, color: '#94A3B8', fontWeight: '500' },
  datePickerTextSelected: { color: COLORS.textPrimary, fontWeight: '600' },
  clearDateBtn: {
    padding: 4, backgroundColor: '#F1F5F9', borderRadius: 10,
  },

  iosConfirmBtn: {
    backgroundColor: COLORS.primary, borderRadius: 10,
    paddingVertical: 12, alignItems: 'center', marginBottom: 8,
  },
  iosConfirmText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});

export default PostNoticeScreen;

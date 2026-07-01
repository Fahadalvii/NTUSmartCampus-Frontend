import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, TextInput, Alert } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SIZES, SHADOWS } from '../../utils/constants';
import appointmentService from '../../services/appointmentService';
import useAuthStore from '../../store/authStore';
import Button from '../../components/common/Button';
import Loader from '../../components/common/Loader';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

const SetOfficeHoursScreen = ({ navigation }) => {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // State for office hours: { day: { active, startTime, endTime, roomNo, slotDuration } }
  const [hoursConfig, setHoursConfig] = useState({});

  useEffect(() => {
    loadHours();
  }, []);

  const loadHours = async () => {
    try {
      const data = await appointmentService.getOfficeHours(user._id);
      
      const config = {};
      DAYS.forEach(day => {
        const existing = data.find(h => h.day === day);
        if (existing) {
          config[day] = {
            active: true,
            startTime: existing.startTime,
            endTime: existing.endTime,
            roomNo: existing.roomNo || '',
            slotDuration: existing.slotDuration?.toString() || '30'
          };
        } else {
          config[day] = { active: false, startTime: '09:00', endTime: '12:00', roomNo: '', slotDuration: '30' };
        }
      });
      setHoursConfig(config);
    } catch (error) {
      Alert.alert('Error', 'Failed to load office hours');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = [];
      DAYS.forEach(day => {
        const conf = hoursConfig[day];
        if (conf.active) {
          payload.push({
            day,
            startTime: conf.startTime,
            endTime: conf.endTime,
            roomNo: conf.roomNo,
            slotDuration: parseInt(conf.slotDuration) || 30
          });
        }
      });

      await appointmentService.setOfficeHours(payload);
      Alert.alert('Success', 'Office hours updated successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch (error) {
      Alert.alert('Error', 'Failed to save office hours');
    } finally {
      setSaving(false);
    }
  };

  const toggleDay = (day) => {
    setHoursConfig(prev => ({
      ...prev,
      [day]: { ...prev[day], active: !prev[day].active }
    }));
  };

  const updateField = (day, field, value) => {
    setHoursConfig(prev => ({
      ...prev,
      [day]: { ...prev[day], [field]: value }
    }));
  };

  if (loading) return <Loader fullScreen text="Loading your schedule..." />;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Office Hours</Text>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.infoText}>
          Set your weekly availability. Students will only be able to book appointments during these times.
        </Text>

        {DAYS.map(day => {
          const conf = hoursConfig[day];
          if (!conf) return null;

          return (
            <View key={day} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.dayText}>{day}</Text>
                <Switch
                  value={conf.active}
                  onValueChange={() => toggleDay(day)}
                  trackColor={{ false: '#e2e8f0', true: COLORS.primary + '80' }}
                  thumbColor={conf.active ? COLORS.primary : '#94a3b8'}
                />
              </View>

              {conf.active && (
                <View style={styles.activeContainer}>
                  <View style={styles.row}>
                    <View style={styles.inputGroup}>
                      <Text style={styles.label}>Start (HH:MM)</Text>
                      <TextInput
                        style={styles.input}
                        value={conf.startTime}
                        onChangeText={(val) => updateField(day, 'startTime', val)}
                        placeholder="09:00"
                      />
                    </View>
                    <View style={styles.inputGroup}>
                      <Text style={styles.label}>End (HH:MM)</Text>
                      <TextInput
                        style={styles.input}
                        value={conf.endTime}
                        onChangeText={(val) => updateField(day, 'endTime', val)}
                        placeholder="14:00"
                      />
                    </View>
                  </View>

                  <View style={styles.row}>
                    <View style={styles.inputGroup}>
                      <Text style={styles.label}>Room / Office</Text>
                      <TextInput
                        style={styles.input}
                        value={conf.roomNo}
                        onChangeText={(val) => updateField(day, 'roomNo', val)}
                        placeholder="e.g. CS-101"
                      />
                    </View>
                    <View style={styles.inputGroup}>
                      <Text style={styles.label}>Slot (mins)</Text>
                      <TextInput
                        style={styles.input}
                        value={conf.slotDuration}
                        onChangeText={(val) => updateField(day, 'slotDuration', val)}
                        placeholder="30"
                        keyboardType="numeric"
                      />
                    </View>
                  </View>
                </View>
              )}
            </View>
          );
        })}

        <Button
          title="Save Office Hours"
          onPress={handleSave}
          loading={saving}
          style={styles.saveBtn}
        />
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  header: {
    backgroundColor: COLORS.primary,
    paddingTop: 50,
    paddingBottom: 20,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  backBtn: { marginRight: 15 },
  headerTitle: { fontSize: 20, fontWeight: '800', color: '#fff' },
  scroll: { padding: 16, paddingBottom: 50 },
  infoText: { fontSize: 14, color: COLORS.textSecondary, marginBottom: 20, lineHeight: 20 },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    ...SHADOWS.light,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  dayText: { fontSize: 16, fontWeight: '700', color: COLORS.textPrimary },
  activeContainer: {
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9'
  },
  row: { flexDirection: 'row', gap: 12, marginBottom: 12 },
  inputGroup: { flex: 1 },
  label: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 6, fontWeight: '600' },
  input: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
    fontSize: 14,
    color: COLORS.textPrimary,
  },
  saveBtn: { marginTop: 20, marginBottom: 40 }
});

export default SetOfficeHoursScreen;

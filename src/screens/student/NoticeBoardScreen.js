import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, SafeAreaView, Platform, ActivityIndicator } from 'react-native';
import { Feather, FontAwesome5 } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { COLORS, SHADOWS } from '../../utils/constants';
import useNoticeStore from '../../store/noticeStore';

const FILTERS = ['All', 'Notices', 'Events', 'Alerts'];

// Fallback icon mapping
const getIconForType = (category) => {
  switch (category) {
    case 'Emergency': return { name: 'bullhorn', color: COLORS.error };
    case 'Event': return { name: 'calendar-alt', color: '#E11D48' };
    default: return { name: 'info-circle', color: '#64748B' };
  }
};

const NoticeBoardScreen = () => {
  const [activeFilter, setActiveFilter] = useState('All');
  const { notices, isLoading, fetchNotices, markAllRead } = useNoticeStore();

  // Refresh notices AND clear unread badge every time student opens this screen
  useFocusEffect(
    useCallback(() => {
      fetchNotices(1, 20, {}, true);
      markAllRead();
    }, [])
  );

  const filteredNotices = notices.filter(n => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Alerts' && n.category === 'Emergency') return true;
    if (activeFilter === 'Events' && n.category === 'Event') return true;
    if (activeFilter === 'Notices' && (n.category === 'Academic' || n.category === 'General')) return true;
    return false;
  });

  return (
    <View style={styles.container}>
      <SafeAreaView style={styles.headerSafeArea}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Notices</Text>
        </View>
      </SafeAreaView>

      <View style={styles.content}>
        {/* Filters */}
        <View style={styles.filterContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
            {FILTERS.map(filter => (
              <TouchableOpacity
                key={filter}
                style={[styles.filterPill, activeFilter === filter && styles.filterPillActive]}
                onPress={() => setActiveFilter(filter)}
              >
                <Text style={[styles.filterText, activeFilter === filter && styles.filterTextActive]}>
                  {filter}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {/* Notices List */}
        {isLoading && notices.length === 0 ? (
          <ActivityIndicator size="large" color={COLORS.primary} style={{ marginTop: 40 }} />
        ) : (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContainer}>
            {filteredNotices.length === 0 ? (
              <Text style={{textAlign: 'center', marginTop: 40, color: COLORS.textSecondary}}>No notices found.</Text>
            ) : null}
            
            {filteredNotices.map((notice) => {
              const iconData = getIconForType(notice.category);
              const dateObj = new Date(notice.createdAt);
              const month = dateObj.toLocaleString('default', { month: 'short' });
              const day = dateObj.getDate();
              
              return (
                <TouchableOpacity key={notice._id} style={styles.card} activeOpacity={0.7}>
                  <View style={styles.cardHeader}>
                    <View style={styles.titleRow}>
                      <FontAwesome5 name={iconData.name} size={22} color={iconData.color} style={styles.icon} />
                      <View style={styles.titleContent}>
                        <Text style={styles.title}>{notice.title}</Text>
                      </View>
                      {notice.priority === 'High' && (
                        <View style={styles.priorityBadge}>
                          <Text style={styles.priorityText}>PRIORITY</Text>
                        </View>
                      )}
                    </View>
                  </View>
                  
                  <Text style={styles.desc} numberOfLines={2}>{notice.body}</Text>
                  
                  <View style={styles.dateRow}>
                    {notice.priority === 'High' && <Text style={styles.leftDate}>{month} <Text style={styles.dateNumber}>{day}</Text></Text>}
                    <View style={{flex: 1}} />
                    <View style={styles.dateBadge}>
                      <Text style={styles.dateBadgeText}>{month} {day}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
            <View style={{height: 40}} />
          </ScrollView>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  headerSafeArea: {
    backgroundColor: COLORS.primary,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingBottom: 20,
    ...SHADOWS.medium,
  },
  header: {
    paddingHorizontal: 24,
    marginTop: Platform.OS === 'android' ? 40 : 10,
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#fff',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    marginTop: 20,
  },
  filterContainer: {
    marginBottom: 20,
  },
  filterScroll: {
    paddingVertical: 4,
    gap: 12,
  },
  filterPill: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterPillActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    ...SHADOWS.medium,
  },
  filterText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  filterTextActive: {
    color: '#fff',
  },
  listContainer: {
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    ...SHADOWS.light,
  },
  cardHeader: {
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  icon: {
    width: 32,
  },
  titleContent: {
    flex: 1,
    paddingRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  priorityBadge: {
    backgroundColor: '#F59E0B',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '800',
  },
  desc: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
    paddingLeft: 32,
    marginBottom: 12,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 32,
  },
  leftDate: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  dateNumber: {
    color: COLORS.primary,
    fontWeight: '700',
  },
  dateBadge: {
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 16,
  },
  dateBadgeText: {
    color: COLORS.primary,
    fontSize: 13,
    fontWeight: '700',
  }
});

export default NoticeBoardScreen;

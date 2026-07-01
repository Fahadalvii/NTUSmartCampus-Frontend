import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { COLORS, SIZES } from '../../utils/constants';

const Badge = ({ status, style, textStyle }) => {
  const getBadgeStyle = () => {
    switch (status) {
      case 'Pending': return { bg: COLORS.warning + '20', text: COLORS.warning };
      case 'Assigned': return { bg: '#3B82F620', text: '#3B82F6' }; // Blue
      case 'In Progress': return { bg: '#F9731620', text: '#F97316' }; // Orange
      case 'Resolved': return { bg: COLORS.success + '20', text: COLORS.success };
      case 'Completed': return { bg: COLORS.success + '20', text: COLORS.success };
      case 'Confirmed': return { bg: COLORS.success + '20', text: COLORS.success };
      case 'Rejected': return { bg: COLORS.error + '20', text: COLORS.error };
      case 'Cancelled': return { bg: COLORS.error + '20', text: COLORS.error };
      
      case 'Present': return { bg: COLORS.success + '20', text: COLORS.success };
      case 'Absent': return { bg: COLORS.error + '20', text: COLORS.error };
      case 'Late': return { bg: COLORS.warning + '20', text: COLORS.warning };
      
      case 'Low': return { bg: COLORS.success + '20', text: COLORS.success };
      case 'Medium': return { bg: COLORS.warning + '20', text: COLORS.warning };
      case 'High': return { bg: '#F9731620', text: '#F97316' };
      case 'Critical': return { bg: COLORS.error + '20', text: COLORS.error };

      default: return { bg: COLORS.border, text: COLORS.textSecondary };
    }
  };

  const colors = getBadgeStyle();

  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }, style]}>
      <Text style={[styles.text, { color: colors.text }, textStyle]}>
        {status}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: SIZES.sm,
    paddingVertical: SIZES.base / 2,
    borderRadius: SIZES.pillRadius,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: SIZES.sm,
    fontWeight: '600',
  },
});

export default Badge;

import React from 'react';
import { View, StyleSheet } from 'react-native';
import { COLORS, SIZES, SHADOWS } from '../../utils/constants';

const Card = ({ children, style, noPadding = false }) => {
  return (
    <View style={[
      styles.card,
      !noPadding && styles.padding,
      style
    ]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: SIZES.radius,
    ...SHADOWS.light,
    marginBottom: SIZES.md,
  },
  padding: {
    padding: SIZES.md,
  }
});

export default Card;

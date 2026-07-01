import React from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { COLORS, SIZES } from '../../utils/constants';

const Loader = ({ fullScreen = false, text = 'Loading...' }) => {
  if (fullScreen) {
    return (
      <View style={styles.fullScreen}>
        <View style={styles.box}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          {text && <Text style={styles.text}>{text}</Text>}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.inline}>
      <ActivityIndicator size="small" color={COLORS.primary} />
      {text && <Text style={styles.inlineText}>{text}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  fullScreen: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: COLORS.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
  },
  box: {
    backgroundColor: COLORS.card,
    padding: SIZES.xl,
    borderRadius: SIZES.radius,
    alignItems: 'center',
    ...COLORS.shadowLight,
  },
  text: {
    marginTop: SIZES.md,
    fontSize: SIZES.md,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  inline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SIZES.md,
  },
  inlineText: {
    marginLeft: SIZES.sm,
    fontSize: SIZES.font,
    color: COLORS.textSecondary,
  },
});

export default Loader;

import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, SIZES, SHADOWS } from '../../utils/constants';

const Button = ({ title, onPress, variant = 'primary', style, textStyle, loading, disabled }) => {
  const isPrimary = variant === 'primary';
  const isDanger = variant === 'danger';
  const isSecondary = variant === 'secondary';

  const isDisabled = loading || disabled;

  // Render text and loading spinner
  const content = (
    <View style={styles.contentRow}>
      {loading && <ActivityIndicator color={isPrimary || isDanger ? '#fff' : COLORS.primary} style={styles.loader} />}
      <Text style={[
        styles.text,
        isPrimary && styles.textPrimary,
        isSecondary && styles.textSecondary,
        isDanger && styles.textDanger,
        textStyle
      ]}>
        {title}
      </Text>
    </View>
  );

  // If primary, wrap in LinearGradient
  if (isPrimary && !isDisabled) {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.8}
        style={[styles.buttonWrapper, style, SHADOWS.medium]}
      >
        <LinearGradient
          colors={COLORS.primaryGradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientButton}
        >
          {content}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  // Fallback for danger/secondary or disabled primary
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.8}
      style={[
        styles.button,
        isPrimary && styles.primaryDisabled, // Solid color if disabled
        isSecondary && styles.secondary,
        isDanger && styles.danger,
        isDisabled && styles.disabled,
        style
      ]}
    >
      {content}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  buttonWrapper: {
    width: '100%',
    borderRadius: SIZES.pillRadius,
    marginVertical: 8,
  },
  gradientButton: {
    paddingVertical: 16,
    borderRadius: SIZES.pillRadius,
    alignItems: 'center',
    justifyContent: 'center',
  },
  button: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: SIZES.pillRadius,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 8,
  },
  primaryDisabled: {
    backgroundColor: COLORS.primary,
  },
  secondary: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  danger: {
    backgroundColor: COLORS.error,
  },
  disabled: {
    opacity: 0.6,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  textPrimary: {
    color: '#fff',
  },
  textSecondary: {
    color: COLORS.textSecondary,
  },
  textDanger: {
    color: '#fff',
  },
  loader: {
    marginRight: 8,
  },
});

export default Button;

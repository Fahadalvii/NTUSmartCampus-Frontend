import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, Animated, StatusBar, Dimensions, Image
} from 'react-native';
import { COLORS, SIZES } from '../../utils/constants';

const { width, height } = Dimensions.get('window');

const SplashScreen = () => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.7)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 800, useNativeDriver: true }),
      Animated.spring(scaleAnim, { toValue: 1, tension: 50, friction: 7, useNativeDriver: true }),
    ]).start(() => {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.06, duration: 900, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 900, useNativeDriver: true }),
        ])
      ).start();
    });
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      {/* Background gradient effect */}
      <View style={styles.bgTop} />
      <View style={styles.bgBottom} />

      <Animated.View style={[styles.logoContainer, {
        opacity: fadeAnim,
        transform: [{ scale: scaleAnim }]
      }]}>
        {/* Logo circle */}
        <Animated.View style={[styles.logoCircle, { transform: [{ scale: pulseAnim }], overflow: 'hidden', backgroundColor: '#fff' }]}>
          <Image source={require('../../../assets/ntu_logo.jpg')} style={{ width: 110, height: 110 }} resizeMode="contain" />
        </Animated.View>

        <Text style={styles.appName}>NTU Smart Campus</Text>
        <Text style={styles.university}>National Textile University</Text>

        {/* Tagline */}
        <View style={styles.taglineRow}>
          <View style={styles.taglineLine} />
          <Text style={styles.tagline}>Powered by FHZ</Text>
          <View style={styles.taglineLine} />
        </View>
      </Animated.View>

      <Animated.View style={[styles.footer, { opacity: fadeAnim }]}>
        <View style={styles.dotsRow}>
          {[0, 1, 2].map(i => (
            <View key={i} style={[styles.dot, i === 1 && styles.dotActive]} />
          ))}
        </View>
        <Text style={styles.footerText}>Loading...</Text>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bgTop: {
    position: 'absolute', top: -100, right: -80,
    width: 300, height: 300, borderRadius: 150,
    backgroundColor: 'rgba(244,166,29,0.15)',
  },
  bgBottom: {
    position: 'absolute', bottom: -80, left: -60,
    width: 250, height: 250, borderRadius: 125,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  logoContainer: { alignItems: 'center', paddingHorizontal: 40 },
  logoCircle: {
    width: 110, height: 110, borderRadius: 55,
    backgroundColor: COLORS.accent,
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 24,
    shadowColor: COLORS.accent,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.5, shadowRadius: 20, elevation: 12,
  },
  logoEmoji: { fontSize: 54 },
  appName: {
    fontSize: 28, fontWeight: '800', color: '#fff',
    letterSpacing: 0.5, marginBottom: 6, textAlign: 'center',
  },
  university: {
    fontSize: 13, color: 'rgba(255,255,255,0.7)',
    letterSpacing: 1, marginBottom: 24, textAlign: 'center',
  },
  taglineRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  taglineLine: { flex: 1, height: 1, backgroundColor: 'rgba(255,255,255,0.2)' },
  tagline: { color: COLORS.accent, fontWeight: '700', fontSize: 12, letterSpacing: 1 },
  footer: { position: 'absolute', bottom: 60, alignItems: 'center' },
  dotsRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: 'rgba(255,255,255,0.3)' },
  dotActive: { backgroundColor: COLORS.accent, width: 24, borderRadius: 4 },
  footerText: { color: 'rgba(255,255,255,0.5)', fontSize: 12 },
});

export default SplashScreen;

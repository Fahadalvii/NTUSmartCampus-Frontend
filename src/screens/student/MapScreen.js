import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Platform, SafeAreaView } from 'react-native';
import { Feather, FontAwesome5 } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../utils/constants';

let MapView, Marker;
try {
  const Maps = require('react-native-maps');
  MapView = Maps.default;
  Marker = Maps.Marker;
} catch (e) {
  // Fallback for web without react-native-web-maps configured perfectly
  MapView = null;
  Marker = null;
}

const LOCATIONS = [
  { id: '1', title: 'Administrative Office', lat: 31.545, lng: 74.340, icon: 'info' },
  { id: '2', title: 'LT 1', lat: 31.546, lng: 74.343, icon: 'chalkboard-teacher' },
  { id: '3', title: 'Physic Lab', lat: 31.544, lng: 74.342, icon: 'microscope' },
  { id: '4', title: 'Canteen B', lat: 31.543, lng: 74.340, icon: 'coffee' },
  { id: '5', title: 'Health Centre', lat: 31.542, lng: 74.342, icon: 'heartbeat' },
];

const MapScreen = () => {
  const [search, setSearch] = useState('');

  // Fallback view if Maps is not supported on Web without proper setup
  if (!MapView || Platform.OS === 'web') {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <SafeAreaView style={styles.headerSafeArea}>
          <View style={styles.header}>
            <View style={styles.headerTop}>
              <View style={styles.iconBtn}>
                <Feather name="map" size={24} color="#fff" />
              </View>
              <Text style={styles.headerTitle}>NTU Smart Campus</Text>
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarText}>F</Text>
              </View>
            </View>
            <View style={styles.searchContainer}>
              <Feather name="search" size={20} color={COLORS.textSecondary} style={styles.searchIcon} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search Labs, Offices..."
                placeholderTextColor={COLORS.textSecondary}
                value={search}
                onChangeText={setSearch}
              />
            </View>
          </View>
        </SafeAreaView>
        
        <View style={styles.webFallbackContainer}>
          <FontAwesome5 name="map-marked-alt" size={48} color={COLORS.primary} style={{marginBottom: 16}} />
          <Text style={styles.webFallbackText}>Interactive Map is not available on this web preview.</Text>
          <Text style={styles.webFallbackSub}>Please test on a physical iOS or Android device via Expo Go.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: 31.544,
          longitude: 74.341,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        {LOCATIONS.map((loc) => (
          <Marker
            key={loc.id}
            coordinate={{ latitude: loc.lat, longitude: loc.lng }}
          >
            <View style={styles.markerContainer}>
              <View style={styles.markerBubble}>
                <FontAwesome5 name={loc.icon} size={14} color="#fff" />
              </View>
              <View style={styles.markerTriangle} />
              <View style={styles.markerLabelContainer}>
                <Text style={styles.markerLabel}>{loc.title}</Text>
              </View>
            </View>
          </Marker>
        ))}
      </MapView>

      <SafeAreaView style={styles.headerOverlay}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.iconBtn}>
              <Feather name="message-square" size={24} color="#fff" />
            </View>
            <Text style={styles.headerTitle}>NTU Smart Campus</Text>
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>F</Text>
            </View>
          </View>
          
          <View style={styles.searchContainer}>
            <Feather name="search" size={20} color={COLORS.textSecondary} style={styles.searchIcon} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search Labs, Offices..."
              placeholderTextColor={COLORS.textSecondary}
              value={search}
              onChangeText={setSearch}
            />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#E5E9F0' },
  map: {
    ...StyleSheet.absoluteFillObject,
  },
  headerOverlay: {
    position: 'absolute',
    top: 0,
    width: '100%',
    backgroundColor: COLORS.primary,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingBottom: 20,
    ...SHADOWS.medium,
  },
  headerSafeArea: {
    width: '100%',
    backgroundColor: COLORS.primary,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
    paddingBottom: 20,
    ...SHADOWS.medium,
    position: 'absolute',
    top: 0,
    zIndex: 10,
  },
  header: {
    paddingHorizontal: 20,
    marginTop: Platform.OS === 'android' ? 40 : 10,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  iconBtn: { padding: 4 },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  avatarPlaceholder: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: '800',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    height: 50,
    ...SHADOWS.light,
  },
  searchIcon: {
    marginRight: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  markerContainer: {
    alignItems: 'center',
  },
  markerBubble: {
    backgroundColor: COLORS.primary,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.medium,
  },
  markerTriangle: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderBottomWidth: 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: COLORS.primary,
    transform: [{ rotate: '180deg' }],
    marginTop: -2,
  },
  markerLabelContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    marginTop: 4,
    ...SHADOWS.light,
  },
  markerLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  webFallbackContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  webFallbackText: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  webFallbackSub: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  }
});

export default MapScreen;

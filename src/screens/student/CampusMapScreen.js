import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput, ScrollView,
  Platform, StatusBar, SafeAreaView, Linking, ActivityIndicator, Alert, Animated, BackHandler, Keyboard
} from 'react-native';
import { FontAwesome5, Ionicons, Feather, MaterialIcons } from '@expo/vector-icons';
import useMapStore from '../../store/mapStore';
import useAuthStore from '../../store/authStore';
import { COLORS } from '../../utils/constants';

// Lazy load react-native-maps
let MapView, Marker, Polyline, Polygon, UrlTile, PROVIDER_GOOGLE;
try {
  const Maps = require('react-native-maps');
  MapView = Maps.default;
  Marker = Maps.Marker;
  Polyline = Maps.Polyline;
  Polygon = Maps.Polygon;
  UrlTile = Maps.UrlTile;
  PROVIDER_GOOGLE = Maps.PROVIDER_GOOGLE;
} catch (e) {
  MapView = null;
  Marker = null;
  Polyline = null;
  Polygon = null;
}

// Lazy load expo-location
let Location;
try {
  Location = require('expo-location');
} catch (e) {
  Location = null;
}

// ─── Authoritative NTU Campus Boundary ─────────────────────────────────────────
const NTU_BOUNDARY_COORDS = [
  { longitude: 73.1503292178459, latitude: 31.46143499572264 },
  { longitude: 73.14992875920402, latitude: 31.46193432344211 },
  { longitude: 73.15202767842527, latitude: 31.46417407764054 },
  { longitude: 73.14962005555813, latitude: 31.46608535646771 },
  { longitude: 73.14738011575638, latitude: 31.46384492495791 },
  { longitude: 73.1460649678517, latitude: 31.46482083889987 },
  { longitude: 73.14500097248998, latitude: 31.46375267203568 },
  { longitude: 73.14737944530368, latitude: 31.46160396120687 },
  { longitude: 73.14642266124316, latitude: 31.46064379913452 },
  { longitude: 73.1503292178459, latitude: 31.46143499572264 }
];

// ─── Computed Map Bounding Box for NTU Campus ─────────────────────────────────
const NTU_BOUNDS = {
  // Slightly padded bounding box based on the authoritative polygon
  northEast: { latitude: 31.4680, longitude: 73.1540 },
  southWest: { latitude: 31.4580, longitude: 73.1430 }
};

// ─── NTU Campus Center ────────────────────────────────────────────────────────
const NTU_CENTER = { latitude: 31.463364, longitude: 73.148514 };

// How close (in meters) to a building to trigger "You have arrived" message
const ARRIVAL_THRESHOLD_METERS = 8;

const BUILDING_ICON_COLORS = {
  Academic: '#DC2626',
  Administrative: '#2563EB',
  Facility: '#059669',
};

function distanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const CampusMapScreen = ({ navigation }) => {
  const { user } = useAuthStore();
  const { buildings, fetchBuildings, searchRooms, searchResults, clearSearch } = useMapStore();

  const mapRef = useRef(null);
  const [userLocation, setUserLocation] = useState(null);
  const [locationPermission, setLocationPermission] = useState(null);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [navigatingTo, setNavigatingTo] = useState(null); // building being navigated to
  const [arrivedAt, setArrivedAt] = useState(null); // arrived at this building
  const [targetRoomForIndoor, setTargetRoomForIndoor] = useState(null); // remembered room for auto-switch
  const [availableRoutes, setAvailableRoutes] = useState([]); // array of alternative routes
  const [selectedRouteIndex, setSelectedRouteIndex] = useState(0); // active route index
  const [search, setSearch] = useState('');
  const [locationLoading, setLocationLoading] = useState(true);
  const sheetAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    fetchBuildings();
    requestLocationAndWatch();
  }, []);

  // Hardware back button handler
  useEffect(() => {
    const onBackPress = () => {
      if (search.length > 0) {
        setSearch('');
        clearSearch();
        return true;
      }
      if (selectedBuilding || arrivedAt) {
        setSelectedBuilding(null);
        setArrivedAt(null);
        return true;
      }
      if (navigatingTo) {
        setNavigatingTo(null);
        return true;
      }
      return false;
    };
    const backHandler = BackHandler.addEventListener('hardwareBackPress', onBackPress);
    return () => backHandler.remove();
  }, [search, selectedBuilding, arrivedAt, navigatingTo]);

  const requestLocationAndWatch = async () => {
    if (!Location) {
      setLocationLoading(false);
      return;
    }
    setLocationLoading(true);
    const { status } = await Location.requestForegroundPermissionsAsync();
    setLocationPermission(status);

    if (status !== 'granted') {
      setLocationLoading(false);
      Alert.alert(
        'Location Permission Required',
        'Please enable location access so the map can show your position and calculate distances to buildings.',
        [{ text: 'OK' }]
      );
      return;
    }

    // Get initial position and center map
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High });
    const loc = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
    setUserLocation(loc);
    setLocationLoading(false);

    if (mapRef.current) {
      mapRef.current.animateToRegion({
        ...loc,
        latitudeDelta: 0.008,
        longitudeDelta: 0.008,
      }, 1000);
    }

    // Watch position for arrival detection
    Location.watchPositionAsync(
      { accuracy: Location.Accuracy.High, timeInterval: 5000, distanceInterval: 10 },
      (position) => {
        const newLoc = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };
        setUserLocation(newLoc);

        // Check if we arrived at the building we're navigating to
        setNavigatingTo(current => {
          if (current) {
            const dist = distanceMeters(newLoc.latitude, newLoc.longitude, current.lat, current.lng);
            if (dist < ARRIVAL_THRESHOLD_METERS) {
              setArrivedAt(current);
              setNavigatingTo(null);
            }
          }
          return current;
        });
      }
    );
  };

  // Animate bottom sheet in/out
  useEffect(() => {
    Animated.spring(sheetAnim, {
      toValue: selectedBuilding || arrivedAt ? 1 : 0,
      useNativeDriver: true,
      tension: 60,
      friction: 10,
    }).start();
  }, [selectedBuilding, arrivedAt]);

  // Auto-transition to indoor map if we arrive at a building and have a target room
  useEffect(() => {
    if (arrivedAt && targetRoomForIndoor && (arrivedAt.hasIndoorMap || arrivedAt.hasIndoor)) {
      const room = targetRoomForIndoor;
      setTargetRoomForIndoor(null); // clear to prevent loops
      // Wait 1.5 seconds so user sees the "Arrived" green banner before it switches
      setTimeout(() => {
        handleIndoorNavigation(arrivedAt, room);
      }, 1500);
    }
  }, [arrivedAt, targetRoomForIndoor]);

  const handleBuildingTap = (building) => {
    setSelectedBuilding(building);
    setArrivedAt(null);
    // Zoom to building
    if (mapRef.current) {
      mapRef.current.animateToRegion({
        latitude: building.lat,
        longitude: building.lng,
        latitudeDelta: 0.003,
        longitudeDelta: 0.003,
      }, 600);
    }
  };

  const handleOutdoorNavigate = async (building) => {
    Keyboard.dismiss();
    setNavigatingTo(building);
    setSelectedBuilding(null);
    setAvailableRoutes([]);
    setSelectedRouteIndex(0);

    if (!userLocation) return;

    const distToBuilding = distanceMeters(
      userLocation.latitude, userLocation.longitude,
      building.lat, building.lng
    );



    // Otherwise, for on-campus pedestrian routing (fetch alternatives):
    const url = `http://router.project-osrm.org/route/v1/foot/${userLocation.longitude},${userLocation.latitude};${building.lng},${building.lat}?overview=full&geometries=geojson&alternatives=true`;
    
    try {
      const response = await fetch(url);
      const data = await response.json();
      if (data.routes && data.routes.length > 0) {
        const allRoutes = data.routes.map(r => r.geometry.coordinates.map(coord => ({
          latitude: coord[1],
          longitude: coord[0]
        })));
        setAvailableRoutes(allRoutes);
      } else {
        setAvailableRoutes([[
          userLocation,
          { latitude: building.lat, longitude: building.lng }
        ]]);
      }
    } catch (e) {
      console.warn('Routing error:', e);
      setAvailableRoutes([[
        userLocation,
        { latitude: building.lat, longitude: building.lng }
      ]]);
    }
  };

  const handleIndoorNavigation = (building, explicitTargetRoom = null) => {
    const roomToTarget = explicitTargetRoom || targetRoomForIndoor;
    setTargetRoomForIndoor(null);
    setSelectedBuilding(null);
    setArrivedAt(null);
    navigation.navigate('IndoorMap', { buildingId: building.id, targetRoom: roomToTarget });
  };

  const handleSearch = (text) => {
    setSearch(text);
    searchRooms(text);
  };

  const handleSearchResultPress = (result) => {
    Keyboard.dismiss();
    setSearch('');
    clearSearch();
    if (result.resultType === 'room') {
      const b = buildings.find(b => b.id === 'cs-block'); 
      if (b) {
        setTargetRoomForIndoor(result.id);
        handleBuildingTap(b);
      }
    } else {
      const b = buildings.find(b => b.id === result.id) || result;
      handleBuildingTap(b);
    }
  };

  const recenterMap = () => {
    if (!mapRef.current) return;
    const target = userLocation || NTU_CENTER;
    mapRef.current.animateToRegion({
      ...target,
      latitudeDelta: 0.008,
      longitudeDelta: 0.008,
    }, 800);
  };

  const firstName = user?.name ? user.name.split(' ')[0] : 'S';
  const activeSheet = arrivedAt || selectedBuilding;

  // ─── Web Fallback ─────────────────────────────────────────────────────────
  if (!MapView || Platform.OS === 'web') {
    return (
      <View style={[styles.container, { backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center' }]}>
        <StatusBar barStyle="light-content" backgroundColor="#DC2626" />
        <View style={styles.headerBackground}>
          <SafeAreaView>
            <View style={styles.headerContent}>
              <View style={styles.headerTitleRow}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 12 }}>
                  <Ionicons name="arrow-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Campus Map</Text>
              </View>
            </View>
          </SafeAreaView>
        </View>
        <FontAwesome5 name="map-marked-alt" size={64} color="#DC2626" style={{ marginBottom: 20 }} />
        <Text style={styles.webFallbackText}>Google Map not available in web preview.</Text>
        <Text style={styles.webFallbackSub}>Please use the Expo Go app on your phone to view the interactive map and navigate to buildings.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="transparent" translucent />

      {/* ─── OPENSTREETMAP ──────────────────────────────────────────────── */}
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFillObject}
        mapType="none"
        showsUserLocation={true}
        showsMyLocationButton={false}
        showsCompass={true}
        showsBuildings={false}
        showsTraffic={false}
        minZoomLevel={15}
        initialRegion={{
          latitude: NTU_CENTER.latitude,
          longitude: NTU_CENTER.longitude,
          latitudeDelta: 0.012,
          longitudeDelta: 0.012,
        }}
        onMapReady={() => {
          if (mapRef.current) {
            mapRef.current.setMapBoundaries(NTU_BOUNDS.northEast, NTU_BOUNDS.southWest);
            // Always ensure the map stays on the university initially, even if the user is testing from home
            mapRef.current.animateToRegion({
              latitude: NTU_CENTER.latitude,
              longitude: NTU_CENTER.longitude,
              latitudeDelta: 0.008,
              longitudeDelta: 0.008,
            }, 500);
          }
        }}
      >
        {/* OpenStreetMap Tile Layer (via CartoDB Voyager to bypass OSM strict usage policy) */}
        <UrlTile 
          urlTemplate="https://basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png"
          maximumZ={19}
          flipY={false}
        />

        {/* Authoritative Campus Boundary Overlay */}
        <Polygon
          coordinates={NTU_BOUNDARY_COORDS}
          strokeColor="#DC2626" // NTU Red
          fillColor="rgba(220, 38, 38, 0.1)" // Light red tint
          strokeWidth={3}
        />

        {/* Building Markers */}
        {buildings.map((b) => (
          <Marker
            key={b.id}
            coordinate={{ latitude: b.lat, longitude: b.lng }}
            onPress={() => handleBuildingTap(b)}
            tracksViewChanges={false}
          >
            <View style={[
              styles.markerPin,
              selectedBuilding?.id === b.id && styles.markerPinSelected,
              navigatingTo?.id === b.id && styles.markerPinNavigating,
            ]}>
              <FontAwesome5
                name={b.icon || 'building'}
                size={14}
                color="#fff"
              />
            </View>
            <View style={[
              styles.markerTail,
              { borderTopColor: navigatingTo?.id === b.id ? '#059669' : (selectedBuilding?.id === b.id ? '#991B1B' : '#DC2626') }
            ]} />
            <View style={styles.markerLabel}>
              <Text style={styles.markerLabelText} numberOfLines={1}>
                {b.name}
              </Text>
            </View>
          </Marker>
        ))}

        {/* Polylines for multiple routes */}
        {navigatingTo && userLocation && availableRoutes.length > 0 && availableRoutes.map((routeCoords, index) => {
          const isActive = index === selectedRouteIndex;
          // Render inactive routes first, active route last by adjusting zIndex
          return (
            <Polyline
              key={`route-${index}`}
              coordinates={routeCoords}
              strokeColor={isActive ? "#059669" : "rgba(100, 116, 139, 0.6)"}
              strokeWidth={isActive ? 5 : 4}
              zIndex={isActive ? 100 : 10}
              tappable={true}
              onPress={() => setSelectedRouteIndex(index)}
            />
          );
        })}
        
        {/* Draw a solid connecting line from the end of the active route exactly to the building center */}
        {navigatingTo && userLocation && availableRoutes.length > 0 && availableRoutes[selectedRouteIndex] && (
          <Polyline
            coordinates={[
              availableRoutes[selectedRouteIndex][availableRoutes[selectedRouteIndex].length - 1],
              { latitude: navigatingTo.lat, longitude: navigatingTo.lng }
            ]}
            strokeColor="#3B82F6" // Blue to indicate final direct connection
            strokeWidth={3}
            zIndex={90}
          />
        )}
      </MapView>

      {/* ─── HEADER OVERLAY ─────────────────────────────────────────────── */}
      <View style={styles.headerOverlay}>
        <SafeAreaView>
          <View style={styles.headerContent}>
            <TouchableOpacity onPress={() => {
              if (search.length > 0) {
                setSearch('');
                clearSearch();
              } else if (selectedBuilding || arrivedAt) {
                setSelectedBuilding(null);
                setArrivedAt(null);
              } else if (navigatingTo) {
                setNavigatingTo(null);
              } else {
                navigation.goBack();
              }
            }} style={styles.backBtn}>
              <Ionicons name="arrow-back" size={22} color="#fff" />
            </TouchableOpacity>

            <View style={styles.searchBar}>
              <Feather name="search" size={18} color="#94A3B8" style={{ marginRight: 8 }} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search buildings, labs, offices..."
                placeholderTextColor="#94A3B8"
                value={search}
                onChangeText={handleSearch}
              />
              {search.length > 0 && (
                <TouchableOpacity onPress={() => { setSearch(''); clearSearch(); }}>
                  <Ionicons name="close-circle" size={18} color="#94A3B8" />
                </TouchableOpacity>
              )}
            </View>

            <TouchableOpacity onPress={() => navigation.navigate('Profile')} style={styles.avatarBtn}>
              <Text style={styles.avatarText}>{firstName[0]}</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>

      {/* ─── SEARCH RESULTS ─────────────────────────────────────────────── */}
      {searchResults.length > 0 && search.length > 0 && (
        <View style={styles.searchResultsDropdown}>
          <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: 240 }}>
            {searchResults.map((result, i) => (
              <TouchableOpacity
                key={result.id + i}
                style={styles.searchResultRow}
                onPress={() => handleSearchResultPress(result)}
              >
                <View style={styles.searchResultIcon}>
                  <FontAwesome5
                    name={result.resultType === 'room' ? 'door-open' : 'building'}
                    size={13}
                    color="#DC2626"
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.searchResultName}>{result.name}</Text>
                  <Text style={styles.searchResultSub}>
                    {result.resultType === 'room' ? `${result.buildingName} • ${result.floor}` : result.type}
                  </Text>
                </View>
                <Feather name="chevron-right" size={15} color="#CBD5E1" />
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      )}

      {/* ─── NAVIGATING BANNER ──────────────────────────────────────────── */}
      {navigatingTo && (
        <View style={styles.navigatingBanner}>
          <View style={styles.navigatingDot} />
          <Text style={styles.navigatingText}>
            Navigating to <Text style={{ fontWeight: '800' }}>{navigatingTo.name}</Text>
          </Text>
          <TouchableOpacity onPress={() => setNavigatingTo(null)}>
            <Ionicons name="close" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      )}

      {/* ─── ARRIVED BANNER ─────────────────────────────────────────────── */}
      {arrivedAt && !activeSheet && (
        <View style={[styles.navigatingBanner, { backgroundColor: '#059669' }]}>
          <FontAwesome5 name="check-circle" size={16} color="#fff" />
          <Text style={[styles.navigatingText, { flex: 1 }]}>
            You've arrived at <Text style={{ fontWeight: '800' }}>{arrivedAt.name}</Text>!
          </Text>
          {arrivedAt.hasIndoorMap && (
            <TouchableOpacity
              style={styles.bannerIndoorBtn}
              onPress={() => handleIndoorNavigation(arrivedAt)}
            >
              <Text style={styles.bannerIndoorBtnText}>Indoor Map</Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {/* ─── FLOATING BUTTONS (right side) ──────────────────────────────── */}
      <View style={[styles.floatingBtns, { bottom: activeSheet ? 340 : (navigatingTo ? 110 : 40) }]}>
        {/* Re-center */}
        <TouchableOpacity style={styles.floatBtn} onPress={recenterMap}>
          <MaterialIcons name="my-location" size={22} color="#DC2626" />
        </TouchableOpacity>
        {/* Location status indicator */}
        {locationLoading && (
          <View style={[styles.floatBtn, { backgroundColor: '#FEF2F2' }]}>
            <ActivityIndicator size="small" color="#DC2626" />
          </View>
        )}
      </View>

      {/* ─── BUILDING INFO BOTTOM SHEET ─────────────────────────────────── */}
      <Animated.View
        style={[
          styles.bottomSheet,
          {
            transform: [{
              translateY: sheetAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [320, 0],
              })
            }]
          }
        ]}
      >
        {activeSheet && (
          <>
            <View style={styles.sheetHandle} />

            {/* Arrival chip */}
            {arrivedAt && (
              <View style={styles.arrivedChip}>
                <FontAwesome5 name="check-circle" size={13} color="#059669" />
                <Text style={styles.arrivedChipText}>You have arrived!</Text>
              </View>
            )}

            {/* Building info */}
            <View style={styles.sheetHeader}>
              <View style={[styles.sheetIconBox, { backgroundColor: (BUILDING_ICON_COLORS[activeSheet.type] || '#DC2626') + '20' }]}>
                <FontAwesome5 name={activeSheet.icon || 'building'} size={20} color={BUILDING_ICON_COLORS[activeSheet.type] || '#DC2626'} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.sheetTitle}>{activeSheet.name}</Text>
                <Text style={styles.sheetMeta}>{activeSheet.type} • {activeSheet.floors || 1} floor(s)</Text>
              </View>
              <TouchableOpacity onPress={() => { setSelectedBuilding(null); setArrivedAt(null); }}>
                <Ionicons name="close" size={22} color="#94A3B8" />
              </TouchableOpacity>
            </View>

            {activeSheet.description && (
              <Text style={styles.sheetDesc}>{activeSheet.description}</Text>
            )}

            {/* Distance info */}
            {userLocation && (
              <View style={styles.distanceRow}>
                <FontAwesome5 name="walking" size={13} color="#64748B" />
                <Text style={styles.distanceText}>
                  {Math.round(distanceMeters(
                    userLocation.latitude, userLocation.longitude,
                    activeSheet.lat, activeSheet.lng
                  ))} m from your location
                </Text>
              </View>
            )}

            <View style={styles.sheetActions}>
              {/* Outdoor Navigation Button */}
              <TouchableOpacity
                style={styles.outdoorBtn}
                onPress={() => handleOutdoorNavigate(activeSheet)}
              >
                <FontAwesome5 name="directions" size={16} color="#fff" />
                <Text style={styles.outdoorBtnText}>Start Navigation</Text>
              </TouchableOpacity>

              {/* Indoor Map Button */}
              {activeSheet.hasIndoorMap || activeSheet.hasIndoor ? (
                <TouchableOpacity
                  style={styles.indoorBtn}
                  onPress={() => handleIndoorNavigation(activeSheet)}
                >
                  <FontAwesome5 name="map" size={16} color="#DC2626" />
                  <Text style={styles.indoorBtnText}>View Indoor Map & Navigate</Text>
                </TouchableOpacity>
              ) : (
                <View style={styles.indoorBtnDisabled}>
                  <FontAwesome5 name="map" size={16} color="#94A3B8" />
                  <Text style={styles.indoorBtnDisabledText}>Indoor Map Not Available</Text>
                </View>
              )}
            </View>
          </>
        )}
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F0F4F8' },

  // Header
  headerOverlay: {
    position: 'absolute', top: 0, left: 0, right: 0,
    backgroundColor: '#DC2626',
    paddingTop: Platform.OS === 'android' ? 36 : 44,
    paddingBottom: 16,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
    ...Platform.select({
      android: { elevation: 12 },
      ios: { shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
    }),
  },
  headerContent: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, gap: 10,
  },
  backBtn: {
    width: 38, height: 38, borderRadius: 19,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  searchBar: {
    flex: 1, flexDirection: 'row', alignItems: 'center',
    backgroundColor: '#fff', borderRadius: 12,
    paddingHorizontal: 12, height: 42,
  },
  searchInput: { flex: 1, fontSize: 14, color: '#334155' },
  avatarBtn: {
    width: 38, height: 38, borderRadius: 19, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#DC2626', fontWeight: '800', fontSize: 16 },

  // Search results
  searchResultsDropdown: {
    position: 'absolute',
    top: Platform.OS === 'android' ? 108 : 116,
    left: 14, right: 14,
    backgroundColor: '#fff', borderRadius: 14, overflow: 'hidden',
    ...Platform.select({
      android: { elevation: 10 },
      ios: { shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
    }),
    zIndex: 999,
  },
  searchResultRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 14, paddingVertical: 13,
    borderBottomWidth: 1, borderBottomColor: '#F1F5F9',
  },
  searchResultIcon: {
    width: 34, height: 34, borderRadius: 9, backgroundColor: '#FEF2F2',
    alignItems: 'center', justifyContent: 'center', marginRight: 10,
  },
  searchResultName: { fontSize: 14, fontWeight: '600', color: '#334155' },
  searchResultSub: { fontSize: 11, color: '#94A3B8', marginTop: 1 },

  // Markers
  markerPin: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: '#DC2626',
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 2, borderColor: '#fff',
    ...Platform.select({
      android: { elevation: 5 },
      ios: { shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
    }),
  },
  markerPinSelected: {
    backgroundColor: '#991B1B', transform: [{ scale: 1.2 }],
  },
  markerPinNavigating: {
    backgroundColor: '#059669',
  },
  markerTail: {
    width: 0, height: 0, alignSelf: 'center',
    borderLeftWidth: 5, borderRightWidth: 5, borderTopWidth: 8,
    borderLeftColor: 'transparent', borderRightColor: 'transparent',
    borderTopColor: '#DC2626',
    marginTop: -1,
  },
  markerLabel: {
    backgroundColor: '#fff', paddingHorizontal: 7, paddingVertical: 3,
    borderRadius: 6, marginTop: 3, maxWidth: 100,
    borderWidth: 1, borderColor: '#E2E8F0',
    ...Platform.select({
      android: { elevation: 2 },
      ios: { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } },
    }),
  },
  markerLabelText: { fontSize: 10, fontWeight: '700', color: '#334155' },

  // Navigating banner
  navigatingBanner: {
    position: 'absolute',
    bottom: 40,
    left: 16, right: 16,
    backgroundColor: '#1E293B',
    borderRadius: 14, paddingHorizontal: 16, paddingVertical: 12,
    flexDirection: 'row', alignItems: 'center', gap: 10,
    ...Platform.select({
      android: { elevation: 8 },
      ios: { shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } },
    }),
  },
  navigatingDot: {
    width: 10, height: 10, borderRadius: 5, backgroundColor: '#4ADE80',
  },
  navigatingText: { flex: 1, color: '#fff', fontSize: 13, fontWeight: '600' },
  bannerIndoorBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 8,
    paddingHorizontal: 10, paddingVertical: 5,
  },
  bannerIndoorBtnText: { color: '#fff', fontSize: 12, fontWeight: '700' },

  // Floating buttons
  floatingBtns: {
    position: 'absolute', right: 16,
    gap: 10,
  },
  floatBtn: {
    width: 46, height: 46, borderRadius: 23, backgroundColor: '#fff',
    alignItems: 'center', justifyContent: 'center',
    ...Platform.select({
      android: { elevation: 6 },
      ios: { shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 6, shadowOffset: { width: 0, height: 3 } },
    }),
  },

  // Bottom Sheet
  bottomSheet: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24, borderTopRightRadius: 24,
    paddingHorizontal: 22, paddingBottom: Platform.OS === 'ios' ? 40 : 26, paddingTop: 12,
    minHeight: 260,
    ...Platform.select({
      android: { elevation: 20 },
      ios: { shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 20, shadowOffset: { width: 0, height: -4 } },
    }),
  },
  sheetHandle: {
    width: 42, height: 4, borderRadius: 2, backgroundColor: '#E2E8F0',
    alignSelf: 'center', marginBottom: 16,
  },
  arrivedChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#F0FDF4', borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 6,
    alignSelf: 'flex-start', marginBottom: 12,
  },
  arrivedChipText: { color: '#059669', fontWeight: '700', fontSize: 13 },
  sheetHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 14 },
  sheetIconBox: {
    width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center',
  },
  sheetTitle: { fontSize: 17, fontWeight: '800', color: '#1E293B' },
  sheetMeta: { fontSize: 12, color: '#64748B', marginTop: 2 },
  sheetDesc: { fontSize: 13, color: '#475569', lineHeight: 19, marginBottom: 10 },
  distanceRow: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: '#F8FAFC', borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 7, marginBottom: 14,
    alignSelf: 'flex-start',
  },
  distanceText: { fontSize: 13, color: '#475569', fontWeight: '600' },

  sheetActions: { gap: 10 },
  outdoorBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: '#DC2626', borderRadius: 16, paddingVertical: 14,
  },
  outdoorBtnText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  indoorBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: '#FEF2F2', borderRadius: 16, paddingVertical: 14,
    borderWidth: 1, borderColor: '#FECACA',
  },
  indoorBtnText: { color: '#DC2626', fontSize: 15, fontWeight: '700' },
  indoorBtnDisabled: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
    backgroundColor: '#F1F5F9', borderRadius: 16, paddingVertical: 14,
  },
  indoorBtnDisabledText: { color: '#94A3B8', fontSize: 14, fontWeight: '600' },

  // Web fallback
  headerBackground: {
    position: 'absolute', top: 0, left: 0, right: 0,
    backgroundColor: '#DC2626',
    paddingTop: Platform.OS === 'android' ? 40 : 50,
    paddingBottom: 16,
  },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
  headerTitle: { fontSize: 18, color: '#fff', fontWeight: '700', marginLeft: 12 },
  webFallbackText: {
    fontSize: 17, fontWeight: '700', color: '#334155', textAlign: 'center', marginBottom: 8, paddingHorizontal: 40,
  },
  webFallbackSub: {
    fontSize: 14, color: '#64748B', textAlign: 'center', lineHeight: 21, paddingHorizontal: 40,
  },
});

export default CampusMapScreen;

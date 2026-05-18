import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Callout, Marker } from 'react-native-maps';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../../theme';
import EmptyState from '../feedback/EmptyState';
import { formatSignalementDate, getMapMarkers, getSignalementAddress } from '../../utils/signalement';

const DEFAULT_REGION = {
  latitude: 49.8941,
  longitude: 2.2958,
  latitudeDelta: 0.12,
  longitudeDelta: 0.12,
};

function getRegion(markers, fallbackRegion) {
  if (!markers.length) {
    return fallbackRegion || DEFAULT_REGION;
  }

  const latitudes = markers.map((marker) => marker.latitude);
  const longitudes = markers.map((marker) => marker.longitude);
  const latitude = latitudes.reduce((sum, value) => sum + value, 0) / latitudes.length;
  const longitude = longitudes.reduce((sum, value) => sum + value, 0) / longitudes.length;
  const latitudeDelta = Math.max(0.025, Math.max(...latitudes) - Math.min(...latitudes) + 0.04);
  const longitudeDelta = Math.max(0.025, Math.max(...longitudes) - Math.min(...longitudes) + 0.04);

  return { latitude, longitude, latitudeDelta, longitudeDelta };
}

export default function SignalementsMap({ signalements, userLocation }) {
  const markers = useMemo(() => getMapMarkers(signalements), [signalements]);
  const initialRegion = useMemo(() => getRegion(markers, userLocation), [markers, userLocation]);
  const mapKey = useMemo(
    () => markers.map((marker) => `${marker._id}:${marker.latitude}:${marker.longitude}`).join('|'),
    [markers]
  );

  if (!markers.length) {
    return (
      <EmptyState
        icon="map-outline"
        title="Carte indisponible"
        subtitle="Les signalements récupérés ne contiennent pas encore de coordonnées GPS exploitables."
      />
    );
  }

  return (
    <View style={styles.wrapper}>
      <MapView
        key={mapKey || 'empty-map'}
        style={styles.map}
        initialRegion={initialRegion}
        showsUserLocation={Boolean(userLocation)}
      >
        {markers.map((marker) => (
          <Marker
            key={marker._id}
            coordinate={{ latitude: marker.latitude, longitude: marker.longitude }}
            pinColor={marker.status.mapColor}
          >
            <Callout>
              <View style={styles.callout}>
                <Text style={styles.calloutTitle}>{marker.typeEncombrant || 'Signalement'}</Text>
                <Text style={styles.calloutText}>{getSignalementAddress(marker)}</Text>
                <Text style={styles.calloutText}>{marker.status.label}</Text>
                <Text style={styles.calloutText}>{formatSignalementDate(marker.createdAt)}</Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>
      <View style={styles.legend}>
        <Ionicons name="navigate" size={14} color={COLORS.primary} />
        <Text style={styles.legendText}>{markers.length} point(s) localisé(s)</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    borderRadius: RADIUS.lg,
    overflow: 'hidden',
    backgroundColor: COLORS.surface,
    ...SHADOWS.card,
  },
  map: {
    width: '100%',
    height: 280,
  },
  callout: {
    width: 180,
    gap: 4,
    paddingVertical: 2,
  },
  calloutTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  calloutText: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  legend: {
    position: 'absolute',
    top: SPACING.md,
    left: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: RADIUS.round,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.92)',
  },
  legendText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.text,
  },
});

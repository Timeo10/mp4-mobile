import { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import * as Location from 'expo-location';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../src/components/layout/AppHeader';
import LoadingScreen from '../../src/components/feedback/LoadingScreen';
import EmptyState from '../../src/components/feedback/EmptyState';
import SignalementsMap from '../../src/components/map/SignalementsMap';
import { fetchSignalementsAdmin } from '../../src/api/signalement';
import { getStatusConfig, STATUS_OPTIONS } from '../../src/constants/status';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../../src/theme';
import { formatSignalementDate, getMapMarkers, getSignalementAddress } from '../../src/utils/signalement';

export default function CarteScreen() {
  const [signalements, setSignalements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatut, setFilterStatut] = useState('signale');
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadLocation() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          return;
        }

        const position = await Location.getCurrentPositionAsync({});
        if (!active) {
          return;
        }

        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          latitudeDelta: 0.09,
          longitudeDelta: 0.09,
        });
      } catch (error) {
        console.error('Impossible de récupérer la position de l’utilisateur', error);
      }
    }

    loadLocation();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchData() {
      try {
        setLoading(true);
        const data = await fetchSignalementsAdmin({
          statut: filterStatut,
          limit: 50,
        });

        if (active) {
          setSignalements(data?.signalements || []);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchData();

    return () => {
      active = false;
    };
  }, [filterStatut]);

  const mappedSignalements = useMemo(() => getMapMarkers(signalements), [signalements]);

  if (loading) {
    return <LoadingScreen label="Chargement de la carte..." />;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <AppHeader
        title="Carte des signalements"
        subtitle="Vue terrain consolidée pour suivre les points signalés et leur statut."
        right={
          <View style={styles.headerBadge}>
            <Ionicons name="locate-outline" size={16} color={COLORS.white} />
            <Text style={styles.headerBadgeText}>{mappedSignalements.length}</Text>
          </View>
        }
      />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.filterScroll}
        contentContainerStyle={styles.filterRow}
      >
        {STATUS_OPTIONS.map((statusKey) => {
          const config = getStatusConfig(statusKey);
          const active = filterStatut === statusKey;
          return (
            <TouchableOpacity
              key={statusKey}
              style={[styles.chip, active && { backgroundColor: config.color, borderColor: config.color }]}
              onPress={() => setFilterStatut(statusKey)}
            >
              <Ionicons
                name={config.icon}
                size={14}
                color={active ? COLORS.white : config.color}
              />
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{config.label}</Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={styles.mapBlock}>
        <SignalementsMap signalements={signalements} userLocation={userLocation} />
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Signalements visibles</Text>
        <Text style={styles.sectionMeta}>
          {signalements.length} élément(s), dont {mappedSignalements.length} positionné(s)
        </Text>
      </View>

      <View style={styles.list}>
        {signalements.length === 0 ? (
          <EmptyState
            compact
            icon="layers-outline"
            title="Aucun signalement pour ce filtre"
            subtitle="Changez de statut pour afficher un autre lot sur la carte."
          />
        ) : (
          signalements.map((signalement) => {
            const status = getStatusConfig(signalement.statut);
            const hasCoordinates = Boolean(mappedSignalements.find((item) => item._id === signalement._id));

            return (
              <View key={signalement._id} style={styles.card}>
                <View style={[styles.iconWrap, { backgroundColor: status.bg }]}>
                  <Ionicons
                    name={hasCoordinates ? 'pin-outline' : 'warning-outline'}
                    size={18}
                    color={hasCoordinates ? status.color : COLORS.warning}
                  />
                </View>
                <View style={styles.cardBody}>
                  <View style={styles.cardTop}>
                    <Text style={styles.cardTitle}>{signalement.typeEncombrant}</Text>
                    <View style={[styles.statusBadge, { backgroundColor: status.bg }]}>
                      <Text style={[styles.statusBadgeText, { color: status.color }]}>{status.label}</Text>
                    </View>
                  </View>
                  <Text style={styles.cardSubtitle}>{getSignalementAddress(signalement)}</Text>
                  <Text style={styles.cardMeta}>{formatSignalementDate(signalement.createdAt)}</Text>
                  {!hasCoordinates ? (
                    <Text style={styles.warningText}>Coordonnées GPS absentes pour ce signalement.</Text>
                  ) : null}
                </View>
              </View>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingBottom: SPACING.xxl,
  },
  headerBadge: {
    minWidth: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: RADIUS.round,
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  headerBadgeText: {
    color: COLORS.white,
    fontWeight: '800',
  },
  filterScroll: {
    marginTop: SPACING.md,
  },
  filterRow: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderRadius: RADIUS.round,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 9,
    backgroundColor: COLORS.surface,
  },
  chipText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
  },
  chipTextActive: {
    color: COLORS.white,
  },
  mapBlock: {
    padding: SPACING.md,
  },
  sectionHeader: {
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.sm,
    gap: 2,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.text,
  },
  sectionMeta: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  list: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  card: {
    flexDirection: 'row',
    gap: SPACING.md,
    padding: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    ...SHADOWS.soft,
  },
  iconWrap: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    gap: 4,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  cardTitle: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  statusBadge: {
    borderRadius: RADIUS.round,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  cardSubtitle: {
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  cardMeta: {
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  warningText: {
    fontSize: 12,
    color: COLORS.warning,
    fontWeight: '600',
  },
});

import { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ActivityIndicator, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../src/utils/constants';
import { fetchSignalementsAdmin } from '../../src/api/signalement';

// Note: install expo-location and react-native-maps for full map support
// npx expo install react-native-maps expo-location
// This screen shows a placeholder + list view when map is not available

const STATUS_CONFIG = {
  signale:  { label: 'Signalé',  color: '#F59E0B', bg: '#FEF3C7', icon: 'flag' },
  en_cours: { label: 'En cours', color: '#3B82F6', bg: '#DBEAFE', icon: 'time' },
  collecte: { label: 'Collecté', color: '#10B981', bg: '#D1FAE5', icon: 'checkmark-circle' },
  valide:   { label: 'Validé',   color: '#8B5CF6', bg: '#EDE9FE', icon: 'star' },
  refuse:   { label: 'Refusé',   color: '#EF4444', bg: '#FEE2E2', icon: 'close-circle' },
};

export default function CarteScreen() {
  const [signalements, setSignalements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatut, setFilterStatut] = useState('signale');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await fetchSignalementsAdmin({
          statut: filterStatut,
          limit: 50,
        });
  
        setSignalements(data?.signalements || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
  
    fetchData();
  }, [filterStatut]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Ionicons name="map" size={24} color={COLORS.white} />
        <Text style={styles.headerTitle}>Carte des signalements</Text>
      </View>

      {/* Filtres statut */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterRow}>
        {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
          <TouchableOpacity
            key={key}
            style={[styles.chip, filterStatut === key && { backgroundColor: cfg.color, borderColor: cfg.color }]}
            onPress={() => setFilterStatut(key)}
          >
            <Ionicons name={cfg.icon} size={13} color={filterStatut === key ? COLORS.white : cfg.color} />
            <Text style={[styles.chipText, filterStatut === key && { color: COLORS.white }]}>{cfg.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Placeholder carte */}
      <View style={styles.mapPlaceholder}>
        <Ionicons name="map-outline" size={60} color={COLORS.border} />
        <Text style={styles.mapPlaceholderText}>Carte interactive</Text>
        <Text style={styles.mapPlaceholderSub}>
          Intégrez react-native-maps{'\n'}pour afficher la carte GPS
        </Text>
        <View style={[styles.countBadge, { backgroundColor: STATUS_CONFIG[filterStatut]?.bg }]}>
          <Ionicons name={STATUS_CONFIG[filterStatut]?.icon} size={16} color={STATUS_CONFIG[filterStatut]?.color} />
          <Text style={[styles.countText, { color: STATUS_CONFIG[filterStatut]?.color }]}>
            {signalements.length} signalement(s)
          </Text>
        </View>
      </View>

      {/* Liste */}
      {loading ? (
        <ActivityIndicator style={{ margin: 20 }} color={COLORS.primary} />
      ) : (
        <ScrollView style={styles.listContainer}>
          {signalements.map((s) => {
            const cfg = STATUS_CONFIG[s.statut];
            return (
              <View key={s._id} style={styles.listItem}>
                <View style={[styles.dot, { backgroundColor: cfg?.color }]} />
                <View style={{ flex: 1 }}>
                  <Text style={styles.listType}>{s.typeEncombrant}</Text>
                  <Text style={styles.listAddr} numberOfLines={1}>{s.adresse}, {s.ville}</Text>
                </View>
                <Text style={styles.listDate}>{new Date(s.createdAt).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' })}</Text>
              </View>
            );
          })}
          {signalements.length === 0 && (
            <View style={styles.empty}>
              <Text style={styles.emptyText}>Aucun signalement pour ce statut</Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  header: {
    backgroundColor: COLORS.primary, flexDirection: 'row',
    alignItems: 'center', gap: 10,
    paddingHorizontal: 20, paddingTop: 60, paddingBottom: 20,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: COLORS.white },
  filterScroll: { backgroundColor: COLORS.white, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  filterRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 10 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20,
    borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.white,
  },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  mapPlaceholder: {
    height: 200, backgroundColor: '#EFF6FF',
    justifyContent: 'center', alignItems: 'center', gap: 6, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  mapPlaceholderText: { fontSize: 16, fontWeight: '700', color: COLORS.textSecondary },
  mapPlaceholderSub: { fontSize: 12, color: COLORS.textSecondary, textAlign: 'center' },
  countBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderRadius: 20, paddingHorizontal: 14, paddingVertical: 6, marginTop: 6,
  },
  countText: { fontWeight: '700', fontSize: 13 },
  listContainer: { flex: 1, padding: 12 },
  listItem: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: COLORS.white, borderRadius: 10, padding: 12, marginBottom: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  listType: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  listAddr: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  listDate: { fontSize: 11, color: COLORS.textSecondary },
  empty: { alignItems: 'center', padding: 30 },
  emptyText: { color: COLORS.textSecondary },
});
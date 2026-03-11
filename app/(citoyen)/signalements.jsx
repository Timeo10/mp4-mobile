import { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  TouchableOpacity, RefreshControl, ActivityIndicator, TextInput
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../src/utils/constants';
import { fetchSignalements } from '../../src/api/signalement';

const STATUS_CONFIG = {
  signale:  { label: 'Signalé',   color: '#F59E0B', bg: '#FEF3C7', icon: 'flag-outline' },
  en_cours: { label: 'En cours',  color: '#3B82F6', bg: '#DBEAFE', icon: 'time-outline' },
  collecte: { label: 'Collecté',  color: '#10B981', bg: '#D1FAE5', icon: 'checkmark-circle-outline' },
  valide:   { label: 'Validé',    color: '#8B5CF6', bg: '#EDE9FE', icon: 'star-outline' },
  refuse:   { label: 'Refusé',    color: '#EF4444', bg: '#FEE2E2', icon: 'close-circle-outline' },
};

const STATUTS = ['Tous', 'signale', 'en_cours', 'collecte', 'valide', 'refuse'];

export default function SignalementsScreen() {
  const [signalements, setSignalements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterStatut, setFilterStatut] = useState('Tous');

  const fetchData = async (p = 1) => {
    try {
      const params = {};
      if (filterStatut !== 'Tous') params.statut = filterStatut;
  
      const data = await fetchSignalements(p, params);
  
      if (p === 1) setSignalements(data.signalements || []);
      else setSignalements((prev) => [...prev, ...(data.signalements || [])]);
  
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { setPage(1); fetchData(1); }, [filterStatut]);

  const loadMore = () => {
    if (page < totalPages) {
      const next = page + 1;
      setPage(next);
      fetchData(next);
    }
  };

  const renderItem = ({ item }) => {
    const cfg = STATUS_CONFIG[item.statut] || STATUS_CONFIG.signale;
    return (
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push({ pathname: '/(citoyen)/detail', params: { id: item._id } })}
      >
        <View style={[styles.iconBox, { backgroundColor: cfg.bg }]}>
          <Ionicons name={cfg.icon} size={22} color={cfg.color} />
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.cardTop}>
            <Text style={styles.typeText}>{item.typeEncombrant}</Text>
            <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
              <Text style={[styles.badgeText, { color: cfg.color }]}>{cfg.label}</Text>
            </View>
          </View>
          <Text style={styles.addrText} numberOfLines={1}>{item.adresse}, {item.ville}</Text>
          <Text style={styles.dateText}>{new Date(item.createdAt).toLocaleDateString('fr-FR')}</Text>
          {item.pointsAttribues > 0 && (
            <View style={styles.pointsRow}>
              <Ionicons name="star" size={12} color="#F59E0B" />
              <Text style={styles.pointsLabel}>+{item.pointsAttribues} pts</Text>
            </View>
          )}
        </View>
        <Ionicons name="chevron-forward" size={18} color={COLORS.border} />
      </TouchableOpacity>
    );
  };

  if (loading) return (
    <View style={styles.centered}><ActivityIndicator size="large" color={COLORS.primary} /></View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Mes Signalements</Text>
      </View>

      {/* Filters */}
      <View style={styles.filterRow}>
        {STATUTS.map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.filterChip, filterStatut === s && styles.filterChipActive]}
            onPress={() => setFilterStatut(s)}
          >
            <Text style={[styles.filterText, filterStatut === s && styles.filterTextActive]}>
              {s === 'Tous' ? 'Tous' : STATUS_CONFIG[s]?.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={signalements}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); setPage(1); fetchData(1); }} tintColor={COLORS.primary} />}
        onEndReached={loadMore}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-outline" size={48} color={COLORS.border} />
            <Text style={styles.emptyText}>Aucun signalement trouvé</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    backgroundColor: COLORS.primary, paddingHorizontal: 20,
    paddingTop: 60, paddingBottom: 20,
  },
  headerTitle: { fontSize: 24, fontWeight: '800', color: COLORS.white },
  filterRow: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 8,
    paddingHorizontal: 16, paddingVertical: 12, backgroundColor: COLORS.white,
    borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  filterChip: {
    paddingHorizontal: 12, paddingVertical: 6,
    borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  filterTextActive: { color: COLORS.white },
  list: { padding: 16, gap: 10 },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.white, borderRadius: 14, padding: 14,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  iconBox: { width: 46, height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 },
  typeText: { fontSize: 14, fontWeight: '600', color: COLORS.text, flex: 1 },
  badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  addrText: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 2 },
  dateText: { fontSize: 11, color: COLORS.textSecondary },
  pointsRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 3 },
  pointsLabel: { fontSize: 11, color: '#F59E0B', fontWeight: '700' },
  empty: { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyText: { color: COLORS.textSecondary, fontSize: 15 },
});
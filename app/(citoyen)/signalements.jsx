import { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  TouchableOpacity, RefreshControl, ActivityIndicator
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../src/components/layout/AppHeader';
import EmptyState from '../../src/components/feedback/EmptyState';
import { getStatusConfig } from '../../src/constants/status';
import { COLORS, SHADOWS } from '../../src/theme';
import { fetchSignalements } from '../../src/api/signalement';
import { formatSignalementDate } from '../../src/utils/signalement';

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
    const cfg = getStatusConfig(item.statut);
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
          <Text style={styles.dateText}>{formatSignalementDate(item.createdAt)}</Text>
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
      <AppHeader
        title="Mes signalements"
        subtitle="Suivez l'avancement de vos demandes et ouvrez le détail de chaque dossier."
      />

      {/* Filters */}
      <View style={styles.filterRow}>
        {STATUTS.map((s) => (
          <TouchableOpacity
            key={s}
            style={[styles.filterChip, filterStatut === s && styles.filterChipActive]}
            onPress={() => setFilterStatut(s)}
          >
            <Text style={[styles.filterText, filterStatut === s && styles.filterTextActive]}>
              {s === 'Tous' ? 'Tous' : getStatusConfig(s)?.label}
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
            <EmptyState
              icon="document-outline"
              title="Aucun signalement trouvé"
              subtitle="Créez un premier signalement ou ajustez votre filtre."
            />
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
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
    ...SHADOWS.soft,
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
  empty: { paddingTop: 60 },
});

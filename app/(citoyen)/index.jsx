import { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, RefreshControl, ActivityIndicator
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import useAppStore from '../../src/store/useAppStore';
import AppHeader from '../../src/components/layout/AppHeader';
import { getStatusConfig } from '../../src/constants/status';
import { COLORS, SHADOWS } from '../../src/theme';
import { fetchSignalements } from '../../src/api/signalement';
import { formatSignalementDate } from '../../src/utils/signalement';

export default function AccueilCitoyenScreen() {
  const { user } = useAppStore();
  const [signalements, setSignalements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const data = await fetchSignalements(1, { limit: 5 });
      setSignalements(data.signalements || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const onRefresh = () => { setRefreshing(true); fetchData(); };
  const nextMilestone = Math.ceil(((user?.points || 0) + 1) / 50) * 50;
  const progressToNextMilestone = nextMilestone
    ? Math.min(100, Math.round(((user?.points || 0) / nextMilestone) * 100))
    : 0;

  if (loading) return (
    <View style={styles.centered}>
      <ActivityIndicator size="large" color={COLORS.primary} />
    </View>
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />}
    >
      <AppHeader
        title={`Bonjour, ${user?.prenom || 'citoyen'}`}
        subtitle="Ensemble, gardons notre ville propre et les collectes mieux localisées."
        right={
          <View style={styles.pointsBadge}>
            <Ionicons name="star" size={16} color="#F59E0B" />
            <Text style={styles.pointsText}>{user?.points || 0} pts</Text>
          </View>
        }
      />

      {/* Quick stats */}
      <View style={styles.statsRow}>
        {[
          { label: 'Signalés', value: signalements.filter(s => s.statut === 'signale').length, icon: 'flag', color: '#F59E0B' },
          { label: 'En cours', value: signalements.filter(s => s.statut === 'en_cours').length, icon: 'time', color: '#3B82F6' },
          { label: 'Collectés', value: signalements.filter(s => s.statut === 'collecte').length, icon: 'checkmark-circle', color: '#10B981' },
        ].map((stat) => (
          <View key={stat.label} style={styles.statCard}>
            <Ionicons name={stat.icon} size={22} color={stat.color} />
            <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
            <Text style={styles.statLabel}>{stat.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Progression citoyenne</Text>
          <Text style={styles.progressMeta}>{user?.points || 0} / {nextMilestone} pts</Text>
        </View>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: `${progressToNextMilestone}%` }]} />
        </View>
        <Text style={styles.progressText}>
          Encore {Math.max(0, nextMilestone - (user?.points || 0))} point(s) pour atteindre le prochain palier.
        </Text>
      </View>

      {/* CTA */}
      <TouchableOpacity style={styles.ctaBtn} onPress={() => router.push('/(citoyen)/nouveau')}>
        <Ionicons name="add-circle-outline" size={22} color={COLORS.white} />
        <Text style={styles.ctaBtnText}>Signaler un encombrant</Text>
      </TouchableOpacity>

      {/* Recent signalements */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Mes derniers signalements</Text>
          <TouchableOpacity onPress={() => router.push('/(citoyen)/signalements')}>
            <Text style={styles.seeAll}>Voir tout</Text>
          </TouchableOpacity>
        </View>

        {signalements.length === 0 ? (
          <View style={styles.emptyBox}>
            <Ionicons name="document-outline" size={40} color={COLORS.border} />
            <Text style={styles.emptyText}>Aucun signalement pour l'instant</Text>
          </View>
        ) : (
          signalements.slice(0, 5).map((s) => {
            const cfg = getStatusConfig(s.statut);
            return (
              <TouchableOpacity
                key={s._id}
                style={styles.signalCard}
                onPress={() => router.push({ pathname: '/(citoyen)/detail', params: { id: s._id } })}
              >
                <View style={[styles.signalIcon, { backgroundColor: cfg.bg }]}>
                  <Ionicons name={cfg.icon} size={20} color={cfg.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.signalType}>{s.typeEncombrant}</Text>
                  <Text style={styles.signalAddr} numberOfLines={1}>{s.adresse}</Text>
                  <Text style={styles.signalDate}>{formatSignalementDate(s.createdAt)}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
                  <Text style={[styles.statusText, { color: cfg.color }]}>{cfg.label}</Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  pointsBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  pointsText: { color: COLORS.white, fontWeight: '700', fontSize: 14 },
  statsRow: { flexDirection: 'row', gap: 10, padding: 16, marginTop: -1 },
  statCard: {
    flex: 1, backgroundColor: COLORS.white, borderRadius: 14, padding: 14,
    alignItems: 'center', gap: 4,
    ...SHADOWS.soft,
  },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '600' },
  progressCard: {
    marginHorizontal: 16,
    marginTop: 2,
    marginBottom: 8,
    padding: 16,
    borderRadius: 16,
    backgroundColor: COLORS.white,
    ...SHADOWS.soft,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  progressTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.text,
  },
  progressMeta: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
  },
  progressTrack: {
    height: 10,
    borderRadius: 999,
    backgroundColor: COLORS.border,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor: COLORS.primary,
  },
  progressText: {
    marginTop: 10,
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  ctaBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: COLORS.primary, margin: 16, marginTop: 4,
    borderRadius: 14, padding: 16, justifyContent: 'center',
    shadowColor: COLORS.primary, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  ctaBtnText: { color: COLORS.white, fontSize: 16, fontWeight: '700' },
  section: { padding: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  seeAll: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  emptyBox: { alignItems: 'center', padding: 32, gap: 8 },
  emptyText: { color: COLORS.textSecondary, fontSize: 14 },
  signalCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.white, borderRadius: 14, padding: 14, marginBottom: 10,
    ...SHADOWS.soft,
  },
  signalIcon: { width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  signalType: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  signalAddr: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  signalDate: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  statusBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  statusText: { fontSize: 11, fontWeight: '700' },
});

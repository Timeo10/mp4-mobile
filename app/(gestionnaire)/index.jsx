// Gestionnaire dashboard = Agent dashboard + extra capabilities
// Re-uses agent dashboard logic but with gestionnaire branding
import { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, RefreshControl, ActivityIndicator
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import useAppStore from '../../src/store/useAppStore';
import { COLORS } from '../../src/utils/constants';
import { fetchDashboard } from '../../src/api/dashboard';
import { fetchSignalementsAdmin } from '../../src/api/signalement';

const STATS_CONFIG = [
  { key: 'signales',  label: 'À traiter',  icon: 'flag',             color: '#F59E0B', bg: '#FEF3C7' },
  { key: 'enCours',  label: 'En cours',   icon: 'time',             color: '#3B82F6', bg: '#DBEAFE' },
  { key: 'collectes',label: 'Collectés',  icon: 'checkmark-circle', color: '#10B981', bg: '#D1FAE5' },
  { key: 'total',    label: 'Total',      icon: 'layers',           color: '#6B7280', bg: '#F3F4F6' },
];

export default function DashboardGestionnaireScreen() {
  const { user } = useAppStore();
  const [stats, setStats] = useState({ signales: 0, enCours: 0, collectes: 0, total: 0 });
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [dashData, signalData] = await Promise.all([
        fetchDashboard(),
        fetchSignalementsAdmin({ limit: 5 }),
      ]);
  
      setStats(dashData?.statsRapides || {});
      setRecent(signalData?.signalements || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  if (loading) return (
    <View style={styles.centered}><ActivityIndicator size="large" color={COLORS.primary} /></View>
  );

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={COLORS.primary} />}
    >
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Bonjour, {user?.prenom} 👋</Text>
          <Text style={styles.headerSub}>Tableau de bord gestionnaire</Text>
        </View>
        <View style={styles.roleBadge}>
          <Ionicons name="star-outline" size={16} color="#8B5CF6" />
          <Text style={[styles.roleText, { color: '#8B5CF6' }]}>Gestionnaire</Text>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsGrid}>
        {STATS_CONFIG.map((s) => (
          <View key={s.key} style={[styles.statCard, { backgroundColor: s.bg }]}>
            <Ionicons name={s.icon} size={26} color={s.color} />
            <Text style={[styles.statVal, { color: s.color }]}>{stats[s.key] || 0}</Text>
            <Text style={[styles.statLbl, { color: s.color }]}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Shortcuts */}
      <View style={styles.shortcuts}>
        <Text style={styles.sectionTitle}>Accès rapides</Text>
        <View style={styles.shortcutGrid}>
          {[
            { label: 'Statistiques', icon: 'bar-chart', route: '/(gestionnaire)/statistiques', color: '#8B5CF6', bg: '#EDE9FE' },
            { label: 'Utilisateurs', icon: 'people', route: '/(gestionnaire)/utilisateurs', color: '#3B82F6', bg: '#DBEAFE' },
            { label: 'Carte', icon: 'map', route: '/(gestionnaire)/carte', color: '#10B981', bg: '#D1FAE5' },
            { label: 'Signalements', icon: 'document-text', route: '/(gestionnaire)/signalements', color: '#F59E0B', bg: '#FEF3C7' },
          ].map((sc) => (
            <TouchableOpacity key={sc.label} style={[styles.shortcutCard, { backgroundColor: sc.bg }]} onPress={() => router.push(sc.route)}>
              <Ionicons name={sc.icon} size={28} color={sc.color} />
              <Text style={[styles.shortcutLabel, { color: sc.color }]}>{sc.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Recent */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Signalements récents</Text>
          <TouchableOpacity onPress={() => router.push('/(gestionnaire)/signalements')}>
            <Text style={styles.seeAll}>Voir tout</Text>
          </TouchableOpacity>
        </View>
        {recent.map((s) => (
          <View key={s._id} style={styles.card}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardType}>{s.typeEncombrant}</Text>
              <Text style={styles.cardAddr} numberOfLines={1}>{s.adresse}</Text>
            </View>
            <Text style={styles.cardDate}>{new Date(s.createdAt).toLocaleDateString('fr-FR')}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    backgroundColor: COLORS.primary, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 60, paddingBottom: 24,
  },
  greeting: { fontSize: 22, fontWeight: '800', color: COLORS.white },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  roleBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: COLORS.white, borderRadius: 20, paddingHorizontal: 12, paddingVertical: 6,
  },
  roleText: { fontWeight: '700', fontSize: 13 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, padding: 16 },
  statCard: { width: '47%', borderRadius: 14, padding: 16, alignItems: 'center', gap: 4 },
  statVal: { fontSize: 26, fontWeight: '800' },
  statLbl: { fontSize: 12, fontWeight: '600' },
  shortcuts: { padding: 16, paddingTop: 4 },
  shortcutGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 10 },
  shortcutCard: { width: '47%', borderRadius: 14, padding: 16, alignItems: 'center', gap: 8 },
  shortcutLabel: { fontSize: 13, fontWeight: '700' },
  section: { padding: 16, paddingTop: 4 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  seeAll: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: COLORS.white, borderRadius: 12, padding: 12, marginBottom: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  cardType: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  cardAddr: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  cardDate: { fontSize: 11, color: COLORS.textSecondary },
});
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
  { key: 'signales', label: 'À traiter', icon: 'flag', color: '#F59E0B', bg: '#FEF3C7' },
  { key: 'enCours', label: 'En cours', icon: 'time', color: '#3B82F6', bg: '#DBEAFE' },
  { key: 'collectes', label: 'Collectés', icon: 'checkmark-circle', color: '#10B981', bg: '#D1FAE5' },
  { key: 'total', label: 'Total', icon: 'layers', color: '#6B7280', bg: '#F3F4F6' },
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

      setStats(dashData?.statsRapides || {
        signales: 0,
        enCours: 0,
        collectes: 0,
        total: 0,
      });

      setRecent(signalData?.signalements || []);
    } catch (err) {
      console.error('Erreur chargement dashboard gestionnaire :', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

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
          <Ionicons name="star-outline" size={16} color={COLORS.primary} />
          <Text style={styles.roleText}>Gestionnaire</Text>
        </View>
      </View>

      <View style={styles.statsGrid}>
        {STATS_CONFIG.map((s) => (
          <View key={s.key} style={[styles.statCard, { backgroundColor: s.bg }]}>
            <Ionicons name={s.icon} size={26} color={s.color} />
            <Text style={[styles.statVal, { color: s.color }]}>{stats[s.key] || 0}</Text>
            <Text style={[styles.statLbl, { color: s.color }]}>{s.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Gestion des usagers</Text>
          <TouchableOpacity onPress={() => router.push('/(gestionnaire)/utilisateurs')}>
            <Text style={styles.seeAll}>Ouvrir</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.userCard} onPress={() => router.push('/(gestionnaire)/utilisateurs')}>
          <View style={styles.userCardIcon}>
            <Ionicons name="people-outline" size={22} color={COLORS.primary} />
          </View>
          <View style={styles.userCardContent}>
            <Text style={styles.userCardTitle}>Voir et créer des utilisateurs</Text>
            <Text style={styles.userCardSubtitle}>
              Accédez à la liste des usagers, agents et gestionnaires, puis ajoutez de nouveaux comptes.
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Signalements récents</Text>
          <TouchableOpacity onPress={() => router.push('/(gestionnaire)/signalements')}>
            <Text style={styles.seeAll}>Voir tout</Text>
          </TouchableOpacity>
        </View>

        {recent.map((s) => (
          <TouchableOpacity
            key={s._id}
            style={styles.card}
            onPress={() => router.push({ pathname: '/(gestionnaire)/signalements', params: { id: s._id } })}
          >
            <View style={styles.cardLeft}>
              <Text style={styles.cardType}>{s.typeEncombrant}</Text>
              <Text style={styles.cardAddr} numberOfLines={1}>{s.adresse}</Text>
              <Text style={styles.cardDate}>{new Date(s.createdAt).toLocaleDateString('fr-FR')}</Text>
            </View>
            <View>
              <Text style={styles.cardCitoyen}>{s.citoyen?.prenom} {s.citoyen?.nom}</Text>
              {s.agent ? (
                <Text style={styles.cardAgent}>
                  <Ionicons name="person" size={11} /> {s.agent?.prenom}
                </Text>
              ) : (
                <Text style={styles.cardNoAgent}>Non assigné</Text>
              )}
            </View>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    backgroundColor: COLORS.primary,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 24,
  },
  greeting: { fontSize: 22, fontWeight: '800', color: COLORS.white },
  headerSub: { fontSize: 13, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.white,
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  roleText: { color: COLORS.primary, fontWeight: '700', fontSize: 13 },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    padding: 16,
  },
  statCard: {
    width: '47%',
    borderRadius: 14,
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  statVal: { fontSize: 26, fontWeight: '800' },
  statLbl: { fontSize: 12, fontWeight: '600' },
  section: { padding: 16, paddingTop: 4 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: COLORS.text },
  seeAll: { fontSize: 13, color: COLORS.primary, fontWeight: '600' },
  userCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  userCardIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#DBEAFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userCardContent: { flex: 1 },
  userCardTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  userCardSubtitle: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2, lineHeight: 17 },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardLeft: { flex: 1 },
  cardType: { fontSize: 14, fontWeight: '700', color: COLORS.text },
  cardAddr: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  cardDate: { fontSize: 11, color: COLORS.textSecondary },
  cardCitoyen: { fontSize: 12, fontWeight: '600', color: COLORS.text, textAlign: 'right' },
  cardAgent: { fontSize: 11, color: '#10B981', fontWeight: '600', textAlign: 'right', marginTop: 2 },
  cardNoAgent: { fontSize: 11, color: '#F59E0B', fontWeight: '600', textAlign: 'right', marginTop: 2 },
});

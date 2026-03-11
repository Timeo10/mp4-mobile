import { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, ActivityIndicator, Alert
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import useAppStore from '../../src/store/useAppStore';
import { COLORS } from '../../src/utils/constants';
import { fetchProfile } from '../../src/api/auth';

const ROLE_LABELS = { citoyen: 'Citoyen', agent: 'Agent', gestionnaire: 'Gestionnaire' };
const ROLE_COLORS = { citoyen: '#10B981', agent: '#3B82F6', gestionnaire: '#8B5CF6' };

export default function ProfilScreen() {
  const { user, logout } = useAppStore();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProfile()
      .then((data) => setProfile(data.user || data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const handleLogout = () => {
    Alert.alert('Déconnexion', 'Êtes-vous sûr de vouloir vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Déconnexion', style: 'destructive', onPress: () => { logout(); router.replace('/(auth)/login'); } }
    ]);
  };

  if (loading) return (
    <View style={styles.centered}><ActivityIndicator size="large" color={COLORS.primary} /></View>
  );

  const u = profile || user;

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.avatarLarge}>
          <Text style={styles.avatarText}>{u?.prenom?.[0]}{u?.nom?.[0]}</Text>
        </View>
        <Text style={styles.name}>{u?.prenom} {u?.nom}</Text>
        <View style={[styles.roleBadge, { backgroundColor: ROLE_COLORS[u?.role] + '30' }]}>
          <Text style={[styles.roleText, { color: ROLE_COLORS[u?.role] }]}>
            {ROLE_LABELS[u?.role] || u?.role}
          </Text>
        </View>
      </View>

      {/* Points (citoyen only) */}
      {u?.role === 'citoyen' && (
        <View style={styles.pointsCard}>
          <View style={styles.pointsItem}>
            <Ionicons name="star" size={24} color="#F59E0B" />
            <Text style={styles.pointsValue}>{u?.points || 0}</Text>
            <Text style={styles.pointsLabel}>Points</Text>
          </View>
          <View style={styles.divider} />
          <View style={styles.pointsItem}>
            <Ionicons name="flag" size={24} color={COLORS.primary} />
            <Text style={styles.pointsValue}>{u?.nombreSignalements || 0}</Text>
            <Text style={styles.pointsLabel}>Signalements</Text>
          </View>
        </View>
      )}

      {/* Infos */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Informations personnelles</Text>

        {[
          { icon: 'mail-outline', label: 'Email', value: u?.email },
          { icon: 'call-outline', label: 'Téléphone', value: u?.telephone || 'Non renseigné' },
          { icon: 'location-outline', label: 'Adresse', value: u?.adresse || 'Non renseignée' },
          { icon: 'calendar-outline', label: 'Membre depuis', value: u?.createdAt ? new Date(u.createdAt).toLocaleDateString('fr-FR') : '-' },
        ].map((item) => (
          <View key={item.label} style={styles.infoRow}>
            <View style={styles.infoIcon}>
              <Ionicons name={item.icon} size={18} color={COLORS.primary} />
            </View>
            <View>
              <Text style={styles.infoLabel}>{item.label}</Text>
              <Text style={styles.infoValue}>{item.value}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Historique points */}
      {u?.role === 'citoyen' && u?.historiquePoints?.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Historique des points</Text>
          {u.historiquePoints.slice(0, 5).map((h, i) => (
            <View key={i} style={styles.histRow}>
              <View style={styles.histIcon}>
                <Ionicons name="star" size={14} color="#F59E0B" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.histDesc}>{h.signalementId?.typeEncombrant || 'Signalement'}</Text>
                <Text style={styles.histDate}>{new Date(h.date).toLocaleDateString('fr-FR')}</Text>
              </View>
              <Text style={styles.histPoints}>+{h.points} pts</Text>
            </View>
          ))}
        </View>
      )}

      {/* Logout */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#EF4444" />
        <Text style={styles.logoutText}>Se déconnecter</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8FAFC' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    backgroundColor: COLORS.primary, alignItems: 'center',
    paddingTop: 60, paddingBottom: 30, gap: 8,
  },
  avatarLarge: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center', borderWidth: 3, borderColor: COLORS.white,
  },
  avatarText: { fontSize: 28, fontWeight: '800', color: COLORS.white },
  name: { fontSize: 22, fontWeight: '800', color: COLORS.white },
  roleBadge: { borderRadius: 20, paddingHorizontal: 14, paddingVertical: 4 },
  roleText: { fontSize: 13, fontWeight: '700' },
  pointsCard: {
    flexDirection: 'row', backgroundColor: COLORS.white, margin: 16,
    borderRadius: 16, padding: 20, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 10, elevation: 4,
  },
  pointsItem: { flex: 1, alignItems: 'center', gap: 4 },
  pointsValue: { fontSize: 24, fontWeight: '800', color: COLORS.text },
  pointsLabel: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '600' },
  divider: { width: 1, height: 50, backgroundColor: COLORS.border },
  section: {
    backgroundColor: COLORS.white, margin: 16, marginTop: 0,
    borderRadius: 16, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 14 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
  infoIcon: {
    width: 38, height: 38, borderRadius: 10,
    backgroundColor: COLORS.primary + '15',
    justifyContent: 'center', alignItems: 'center',
  },
  infoLabel: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '600' },
  infoValue: { fontSize: 14, color: COLORS.text, fontWeight: '500', marginTop: 1 },
  histRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  histIcon: {
    width: 30, height: 30, borderRadius: 8, backgroundColor: '#FEF3C7',
    justifyContent: 'center', alignItems: 'center',
  },
  histDesc: { fontSize: 13, fontWeight: '600', color: COLORS.text },
  histDate: { fontSize: 11, color: COLORS.textSecondary },
  histPoints: { fontSize: 14, fontWeight: '800', color: '#F59E0B' },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, margin: 16, marginTop: 0,
    borderWidth: 1.5, borderColor: '#EF4444', borderRadius: 14,
    padding: 14,
  },
  logoutText: { color: '#EF4444', fontWeight: '700', fontSize: 15 },
});
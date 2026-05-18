import { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  RefreshControl, ActivityIndicator, Alert, ScrollView, Modal, TextInput
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../src/components/layout/AppHeader';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../../src/theme';
import {
    fetchUtilisateurs,
    toggleUtilisateur,
    createAgent,
  } from '../../src/api/utilisateurs';

const ROLE_CONFIG = {
  citoyen:      { label: 'Citoyen',      color: '#10B981', bg: '#D1FAE5', icon: 'person-outline' },
  agent:        { label: 'Agent',        color: '#3B82F6', bg: '#DBEAFE', icon: 'shield-outline' },
  gestionnaire: { label: 'Gestionnaire', color: '#8B5CF6', bg: '#EDE9FE', icon: 'star-outline' },
};

const ROLES = ['all', 'citoyen', 'agent', 'gestionnaire'];

export default function UtilisateursScreen() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterRole, setFilterRole] = useState('all');
  const [createModal, setCreateModal] = useState(false);
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', password: '', role: 'agent', telephone: '' });

  const set = (k) => (v) => setForm(f => ({ ...f, [k]: v }));

  const fetchData = async () => {
    try {
      const data = await fetchUtilisateurs(filterRole);
      setUsers(data.utilisateurs || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchData(); }, [filterRole]);

  const handleToggle = async (userId, currentActif, userName) => {
    Alert.alert(
      currentActif ? 'Désactiver le compte' : 'Activer le compte',
      `Voulez-vous ${currentActif ? 'désactiver' : 'activer'} le compte de ${userName} ?`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          style: currentActif ? 'destructive' : 'default',
          onPress: async () => {
            try {
              await toggleUtilisateur(userId);
              fetchData();
            } catch (err) {
              Alert.alert('Erreur', err.response?.data?.error || 'Erreur');
            }
          }
        }
      ]
    );
  };

  const handleCreate = async () => {
    if (!form.nom || !form.prenom || !form.email || !form.password) {
      Alert.alert('Erreur', 'Tous les champs obligatoires doivent être remplis');
      return;
    }
  
    try {
      await createAgent(form);
      Alert.alert('Succès', 'Utilisateur créé avec succès');
      setCreateModal(false);
      setForm({ nom: '', prenom: '', email: '', password: '', role: 'agent', telephone: '' });
      fetchData();
    } catch (err) {
      Alert.alert('Erreur', err.response?.data?.error || 'Erreur lors de la création');
    }
  };

  const renderItem = ({ item }) => {
    const cfg = ROLE_CONFIG[item.role] || ROLE_CONFIG.citoyen;
    return (
      <View style={[styles.card, !item.actif && styles.cardInactive]}>
        <View style={[styles.avatar, { backgroundColor: cfg.bg }]}>
          <Text style={[styles.avatarText, { color: cfg.color }]}>{item.prenom?.[0]}{item.nom?.[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <View style={styles.cardTop}>
            <Text style={[styles.nameText, !item.actif && styles.inactive]}>
              {item.prenom} {item.nom}
            </Text>
            <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
              <Text style={[styles.badgeText, { color: cfg.color }]}>{cfg.label}</Text>
            </View>
          </View>
          <Text style={styles.emailText}>{item.email}</Text>
          <View style={styles.cardMeta}>
            <Text style={[styles.actifText, { color: item.actif ? '#10B981' : '#EF4444' }]}>
              {item.actif ? '● Actif' : '● Inactif'}
            </Text>
            {item.points > 0 && (
              <Text style={styles.pointsMeta}>⭐ {item.points} pts</Text>
            )}
          </View>
        </View>
        <TouchableOpacity
          style={[styles.toggleBtn, { backgroundColor: item.actif ? '#FEE2E2' : '#D1FAE5' }]}
          onPress={() => handleToggle(item._id, item.actif, `${item.prenom} ${item.nom}`)}
        >
          <Ionicons
            name={item.actif ? 'ban-outline' : 'checkmark-outline'}
            size={18}
            color={item.actif ? '#EF4444' : '#10B981'}
          />
        </TouchableOpacity>
      </View>
    );
  };

  const filteredUsers = users.filter((item) => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return true;
    }

    return [
      item.prenom,
      item.nom,
      item.email,
      item.telephone,
      item.role,
    ]
      .filter(Boolean)
      .some((value) => String(value).toLowerCase().includes(query));
  });

  if (loading) return (
    <View style={styles.centered}><ActivityIndicator size="large" color={COLORS.primary} /></View>
  );

  return (
    <View style={styles.container}>
      <AppHeader
        title="Usagers"
        subtitle="Gérez les citoyens, agents et gestionnaires depuis un seul tableau."
        right={
          <TouchableOpacity style={styles.addBtn} onPress={() => setCreateModal(true)}>
            <Ionicons name="add" size={22} color={COLORS.white} />
          </TouchableOpacity>
        }
      />

      {/* Filters */}
      <View style={styles.filterSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterRow}>
          {ROLES.map((r) => {
            const cfg = ROLE_CONFIG[r];
            return (
              <TouchableOpacity
                key={r}
                style={[styles.chip, filterRole === r && styles.chipActive]}
                onPress={() => setFilterRole(r)}
              >
                <Text style={[styles.chipText, filterRole === r && styles.chipTextActive]}>
                  {r === 'all' ? 'Tous' : cfg?.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un usager, un email, un rôle..."
          placeholderTextColor={COLORS.textSecondary}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
        ) : null}
      </View>

      <FlatList
        data={filteredUsers}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={COLORS.primary} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="people-outline" size={48} color={COLORS.border} />
            <Text style={styles.emptyText}>Aucun utilisateur trouvé</Text>
          </View>
        }
      />

      {/* Create Modal */}
      <Modal visible={createModal} animationType="slide" transparent onRequestClose={() => setCreateModal(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Créer un agent / gestionnaire</Text>
              <TouchableOpacity onPress={() => setCreateModal(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              {[
                { label: 'Prénom *', key: 'prenom', placeholder: 'Jean' },
                { label: 'Nom *', key: 'nom', placeholder: 'Dupont' },
                { label: 'Email *', key: 'email', placeholder: 'jean@mairie.fr', keyboardType: 'email-address' },
                { label: 'Mot de passe *', key: 'password', placeholder: '••••••••', secure: true },
                { label: 'Téléphone', key: 'telephone', placeholder: '06 00 00 00 00', keyboardType: 'phone-pad' },
              ].map((f) => (
                <View key={f.key} style={styles.formGroup}>
                  <Text style={styles.formLabel}>{f.label}</Text>
                  <TextInput
                    style={styles.formInput}
                    placeholder={f.placeholder}
                    value={form[f.key]}
                    onChangeText={set(f.key)}
                    keyboardType={f.keyboardType || 'default'}
                    secureTextEntry={f.secure}
                    autoCapitalize={f.keyboardType === 'email-address' ? 'none' : 'words'}
                  />
                </View>
              ))}

              <Text style={styles.formLabel}>Rôle *</Text>
              <View style={styles.roleSelector}>
                {['agent', 'gestionnaire'].map((r) => {
                  const cfg = ROLE_CONFIG[r];
                  return (
                    <TouchableOpacity
                      key={r}
                      style={[styles.roleOption, form.role === r && { backgroundColor: cfg.bg, borderColor: cfg.color }]}
                      onPress={() => set('role')(r)}
                    >
                      <Ionicons name={cfg.icon} size={18} color={form.role === r ? cfg.color : COLORS.textSecondary} />
                      <Text style={[styles.roleOptionText, form.role === r && { color: cfg.color }]}>{cfg.label}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <TouchableOpacity style={styles.createBtn} onPress={handleCreate}>
                <Text style={styles.createBtnText}>Créer l'utilisateur</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  addBtn: {
    width: 38, height: 38, borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.25)', justifyContent: 'center', alignItems: 'center',
  },
  filterSection: {
    paddingTop: SPACING.md,
    paddingBottom: 6,
  },
  filterScroll: {
    overflow: 'visible',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 6,
    alignItems: 'center',
  },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 4,
    paddingHorizontal: 14,
    height: 48,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.white,
    ...SHADOWS.soft,
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    fontSize: 14,
  },
  chip: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 20, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.white },
  chipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  chipTextActive: { color: COLORS.white },
  list: { padding: 16, gap: 10, paddingBottom: 28 },
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.white, borderRadius: 14, padding: 14,
    ...SHADOWS.soft,
  },
  cardInactive: { opacity: 0.6 },
  avatar: { width: 46, height: 46, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 16, fontWeight: '800' },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 2 },
  nameText: { fontSize: 14, fontWeight: '700', color: COLORS.text, flex: 1 },
  inactive: { color: COLORS.textSecondary },
  badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  emailText: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 3 },
  cardMeta: { flexDirection: 'row', gap: 10 },
  actifText: { fontSize: 11, fontWeight: '600' },
  pointsMeta: { fontSize: 11, color: '#F59E0B', fontWeight: '600' },
  toggleBtn: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  empty: { alignItems: 'center', paddingTop: 60, gap: 12 },
  emptyText: { color: COLORS.textSecondary, fontSize: 15 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    maxHeight: '90%', padding: 20,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 17, fontWeight: '800', color: COLORS.text },
  formGroup: { marginBottom: 12 },
  formLabel: { fontSize: 13, fontWeight: '600', color: COLORS.text, marginBottom: 5 },
  formInput: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 10,
    paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: COLORS.text,
    backgroundColor: '#F9FAFB',
  },
  roleSelector: { flexDirection: 'row', gap: 10, marginBottom: 20 },
  roleOption: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 10, padding: 12,
    backgroundColor: COLORS.white,
  },
  roleOptionText: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  createBtn: {
    backgroundColor: COLORS.primary, borderRadius: 12, padding: 14,
    alignItems: 'center', marginBottom: 20,
  },
  createBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
});

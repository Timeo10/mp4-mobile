import { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet, TouchableOpacity,
  RefreshControl, ActivityIndicator, Modal, TextInput, Alert, ScrollView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../src/components/layout/AppHeader';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../../src/theme';
import {
    fetchSignalementsAdmin,
    changerStatut,
    assignerAgent,
  } from '../../src/api/signalement';

const STATUS_CONFIG = {
  signale:  { label: 'Signalé',   color: '#F59E0B', bg: '#FEF3C7' },
  en_cours: { label: 'En cours',  color: '#3B82F6', bg: '#DBEAFE' },
  collecte: { label: 'Collecté',  color: '#10B981', bg: '#D1FAE5' },
  valide:   { label: 'Validé',    color: '#8B5CF6', bg: '#EDE9FE' },
  refuse:   { label: 'Refusé',    color: '#EF4444', bg: '#FEE2E2' },
};

const STATUTS_LIST = ['signale', 'en_cours', 'collecte', 'valide', 'refuse'];

export default function SignalementsAgentScreen() {
  const [signalements, setSignalements] = useState([]);
  const [agents, setAgents] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterStatut, setFilterStatut] = useState('');
  const [selected, setSelected] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [commentaire, setCommentaire] = useState('');
  const [newStatut, setNewStatut] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const fetchData = async (p = 1) => {
    try {
      const params = { page: p };
      if (filterStatut) params.statut = filterStatut;
  
      const data = await fetchSignalementsAdmin(params);
  
      if (p === 1) setSignalements(data.signalements || []);
      else setSignalements(prev => [...prev, ...(data.signalements || [])]);
  
      setAgents(data.agents || []);
      setTotalPages(data.pagination?.totalPages || 1);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { setPage(1); fetchData(1); }, [filterStatut]);

  const openDetail = (s) => {
    setSelected(s);
    setNewStatut(s.statut);
    setCommentaire('');
    setModalVisible(true);
  };

  const handleChangerStatut = async () => {
    try {
      await changerStatut(selected._id, newStatut, commentaire);
      Alert.alert('Succès', 'Statut mis à jour');
      setModalVisible(false);
      fetchData(1);
    } catch (err) {
      Alert.alert('Erreur', err.response?.data?.error || 'Erreur');
    }
  };

  const handleAssignerAgent = async (agentId) => {
    try {
      await assignerAgent(selected._id, agentId);
      Alert.alert('Succès', 'Agent assigné');
      setModalVisible(false);
      fetchData(1);
    } catch (err) {
      Alert.alert('Erreur', err.response?.data?.error || 'Erreur');
    }
  };

  const renderItem = ({ item }) => {
    const cfg = STATUS_CONFIG[item.statut] || STATUS_CONFIG.signale;
    return (
      <TouchableOpacity style={styles.card} onPress={() => openDetail(item)}>
        <View style={{ flex: 1 }}>
          <View style={styles.cardTop}>
            <Text style={styles.typeText}>{item.typeEncombrant}</Text>
            <View style={[styles.badge, { backgroundColor: cfg.bg }]}>
              <Text style={[styles.badgeText, { color: cfg.color }]}>{cfg.label}</Text>
            </View>
          </View>
          <Text style={styles.addrText} numberOfLines={1}>{item.adresse}</Text>
          <View style={styles.cardMeta}>
            <Text style={styles.metaText}>
              <Ionicons name="person-outline" size={11} /> {item.citoyen?.prenom} {item.citoyen?.nom}
            </Text>
            {item.agent ? (
              <Text style={[styles.metaText, { color: '#10B981' }]}>
                <Ionicons name="shield-outline" size={11} /> {item.agent?.prenom}
              </Text>
            ) : (
              <Text style={[styles.metaText, { color: '#F59E0B' }]}>Non assigné</Text>
            )}
          </View>
        </View>
        <Ionicons name="chevron-forward" size={16} color={COLORS.border} />
      </TouchableOpacity>
    );
  };

  const filteredSignalements = signalements.filter((item) => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return true;
    }

    return [
      item.typeEncombrant,
      item.adresse,
      item.ville,
      item.description,
      item.citoyen?.prenom,
      item.citoyen?.nom,
      item.agent?.prenom,
      item.agent?.nom,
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
        title="Signalements"
        subtitle="Filtrez, assignez et mettez a jour les dossiers depuis cette vue de pilotage."
      />

      {/* Filters */}
      <View style={styles.filterSection}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filterScroll} contentContainerStyle={styles.filterRow}>
          <TouchableOpacity style={[styles.chip, !filterStatut && styles.chipActive]} onPress={() => setFilterStatut('')}>
            <Text style={[styles.chipText, !filterStatut && styles.chipTextActive]}>Tous</Text>
          </TouchableOpacity>
          {STATUTS_LIST.map(s => (
            <TouchableOpacity key={s} style={[styles.chip, filterStatut === s && styles.chipActive]} onPress={() => setFilterStatut(s)}>
              <Text style={[styles.chipText, filterStatut === s && styles.chipTextActive]}>{STATUS_CONFIG[s].label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={COLORS.textSecondary} />
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Rechercher un dossier, une adresse, un citoyen..."
          placeholderTextColor={COLORS.textSecondary}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')}>
            <Ionicons name="close-circle" size={18} color={COLORS.textSecondary} />
          </TouchableOpacity>
        ) : null}
      </View>

      <FlatList
        data={filteredSignalements}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); setPage(1); fetchData(1); }} tintColor={COLORS.primary} />}
        onEndReached={() => { if (page < totalPages) { const next = page + 1; setPage(next); fetchData(next); } }}
        onEndReachedThreshold={0.4}
      />

      {/* Detail Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Gérer le signalement</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Ionicons name="close" size={24} color={COLORS.text} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              {selected && (
                <>
                  <Text style={styles.modalLabel}>Type</Text>
                  <Text style={styles.modalValue}>{selected.typeEncombrant}</Text>

                  <Text style={styles.modalLabel}>Adresse</Text>
                  <Text style={styles.modalValue}>{selected.adresse}, {selected.ville}</Text>

                  <Text style={styles.modalLabel}>Citoyen</Text>
                  <Text style={styles.modalValue}>{selected.citoyen?.prenom} {selected.citoyen?.nom}</Text>

                  <Text style={styles.modalLabel}>Description</Text>
                  <Text style={styles.modalValue}>{selected.description}</Text>

                  {/* Changer statut */}
                  <Text style={styles.modalSection}>Changer le statut</Text>
                  <View style={styles.statutsRow}>
                    {STATUTS_LIST.map(s => {
                      const cfg = STATUS_CONFIG[s];
                      return (
                        <TouchableOpacity
                          key={s}
                          style={[styles.statutChip, { borderColor: cfg.color, backgroundColor: newStatut === s ? cfg.bg : COLORS.white }]}
                          onPress={() => setNewStatut(s)}
                        >
                          <Text style={[styles.statutChipText, { color: cfg.color }]}>{cfg.label}</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>

                  <Text style={styles.modalLabel}>Commentaire (optionnel)</Text>
                  <TextInput
                    style={styles.commentInput}
                    placeholder="Ajouter un commentaire..."
                    value={commentaire}
                    onChangeText={setCommentaire}
                    multiline
                  />

                  <TouchableOpacity style={styles.actionBtn} onPress={handleChangerStatut}>
                    <Text style={styles.actionBtnText}>Mettre à jour le statut</Text>
                  </TouchableOpacity>

                  {/* Assigner agent */}
                  {agents.length > 0 && (
                    <>
                      <Text style={styles.modalSection}>Assigner un agent</Text>
                      {agents.map(a => (
                        <TouchableOpacity key={a._id} style={styles.agentRow} onPress={() => handleAssignerAgent(a._id)}>
                          <View style={styles.agentAvatar}>
                            <Text style={styles.agentAvatarText}>{a.prenom?.[0]}{a.nom?.[0]}</Text>
                          </View>
                          <Text style={styles.agentName}>{a.prenom} {a.nom}</Text>
                          {selected.agent?._id === a._id && (
                            <Ionicons name="checkmark-circle" size={20} color="#10B981" />
                          )}
                        </TouchableOpacity>
                      ))}
                    </>
                  )}
                </>
              )}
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
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: COLORS.white, borderRadius: 14, padding: 14,
    ...SHADOWS.soft,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 },
  typeText: { fontSize: 14, fontWeight: '700', color: COLORS.text, flex: 1 },
  badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  addrText: { fontSize: 12, color: COLORS.textSecondary, marginBottom: 4 },
  cardMeta: { flexDirection: 'row', justifyContent: 'space-between' },
  metaText: { fontSize: 11, color: COLORS.textSecondary },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: {
    backgroundColor: COLORS.white, borderTopLeftRadius: 24, borderTopRightRadius: 24,
    maxHeight: '90%', padding: 20,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: COLORS.text },
  modalLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary, marginTop: 12, marginBottom: 2 },
  modalValue: { fontSize: 14, color: COLORS.text, fontWeight: '500' },
  modalSection: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginTop: 20, marginBottom: 10 },
  statutsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  statutChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 10, borderWidth: 1.5 },
  statutChipText: { fontSize: 12, fontWeight: '700' },
  commentInput: {
    borderWidth: 1.5, borderColor: COLORS.border, borderRadius: 12,
    padding: 12, fontSize: 14, color: COLORS.text, marginTop: 6,
    height: 80, textAlignVertical: 'top',
  },
  actionBtn: {
    backgroundColor: COLORS.primary, borderRadius: 12, padding: 14,
    alignItems: 'center', marginTop: 12,
  },
  actionBtnText: { color: COLORS.white, fontWeight: '700', fontSize: 15 },
  agentRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    padding: 10, borderRadius: 10, backgroundColor: '#F9FAFB', marginBottom: 8,
  },
  agentAvatar: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: COLORS.primary + '20', justifyContent: 'center', alignItems: 'center',
  },
  agentAvatarText: { fontWeight: '700', color: COLORS.primary, fontSize: 13 },
  agentName: { flex: 1, fontSize: 14, fontWeight: '600', color: COLORS.text },
});

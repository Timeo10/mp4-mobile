import { useEffect, useState } from 'react';
import {
  View, Text, FlatList, StyleSheet,
  ActivityIndicator, RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useAppStore from '../../src/store/useAppStore';
import AppHeader from '../../src/components/layout/AppHeader';
import EmptyState from '../../src/components/feedback/EmptyState';
import { COLORS, SHADOWS } from '../../src/theme';
import { fetchClassement } from '../../src/api/utilisateurs';

const MEDALS = ['🥇', '🥈', '🥉'];

export default function ClassementScreen() {
  const { user } = useAppStore();
  const [classement, setClassement] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [myRank, setMyRank] = useState(null);

  const fetchData = async () => {
    try {
      const data = await fetchClassement();
      const classementData = data?.classement || data?.users || data?.utilisateurs || data || [];
      const normalized = Array.isArray(classementData) ? classementData : [];

      setClassement(normalized);

      const rank = normalized.findIndex((u) => u._id === user?._id);
      setMyRank(rank >= 0 ? rank + 1 : null);
    } catch (err) {
      console.error(err);
      setClassement([]);
      setMyRank(null);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const renderItem = ({ item, index }) => {
    const isMe = item._id === user?._id;
    return (
      <View style={[styles.row, isMe && styles.rowMe]}>
        <Text style={styles.rank}>
          {index < 3 ? MEDALS[index] : `#${index + 1}`}
        </Text>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{item.prenom?.[0]}{item.nom?.[0]}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.name, isMe && styles.nameMe]}>{item.prenom} {item.nom}</Text>
          <Text style={styles.sub}>{item.nombreSignalements || 0} signalement(s)</Text>
        </View>
        <View style={styles.pointsBox}>
          <Ionicons name="star" size={14} color="#F59E0B" />
          <Text style={styles.points}>{item.points}</Text>
        </View>
      </View>
    );
  };

  if (loading) return (
    <View style={styles.centered}><ActivityIndicator size="large" color={COLORS.primary} /></View>
  );

  return (
    <View style={styles.container}>
      <AppHeader
        title="Classement"
        subtitle="Suivez les citoyens les plus actifs et votre progression."
        right={
          myRank ? (
            <View style={styles.myRankBadge}>
              <Text style={styles.myRankText}>Rang #{myRank}</Text>
            </View>
          ) : null
        }
      />

      {/* Top 3 podium */}
      {classement.length >= 3 && (
        <View style={styles.podium}>
          {[classement[1], classement[0], classement[2]].map((u, i) => {
            const heights = [80, 110, 60];
            const colors = ['#C0C0C0', '#FFD700', '#CD7F32'];
            const realRank = i === 0 ? 2 : i === 1 ? 1 : 3;
            return (
              <View key={u._id} style={styles.podiumItem}>
                <Text style={styles.podiumEmoji}>{MEDALS[realRank - 1]}</Text>
                <Text style={styles.podiumName} numberOfLines={1}>{u.prenom}</Text>
                <View style={[styles.podiumBar, { height: heights[i], backgroundColor: colors[i] }]}>
                  <Text style={styles.podiumPts}>{u.points}</Text>
                </View>
              </View>
            );
          })}
        </View>
      )}

      <FlatList
        data={classement}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(); }} tintColor={COLORS.primary} />}
        ListEmptyComponent={
          <EmptyState
            icon="trophy-outline"
            title="Aucun classement disponible"
            subtitle="Le backend n'a renvoyé aucun citoyen classé pour le moment."
          />
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  myRankBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20,
    paddingHorizontal: 10, paddingVertical: 4,
  },
  myRankText: { color: COLORS.white, fontWeight: '700', fontSize: 12 },
  podium: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end',
    backgroundColor: COLORS.white, paddingHorizontal: 20, paddingTop: 20, paddingBottom: 16,
    gap: 8, borderBottomWidth: 1, borderBottomColor: COLORS.border,
  },
  podiumItem: { flex: 1, alignItems: 'center', gap: 4 },
  podiumEmoji: { fontSize: 24 },
  podiumName: { fontSize: 12, fontWeight: '700', color: COLORS.text },
  podiumBar: {
    width: '100%', borderRadius: 8, justifyContent: 'flex-end',
    alignItems: 'center', paddingBottom: 6,
  },
  podiumPts: { color: COLORS.white, fontWeight: '800', fontSize: 12 },
  list: { padding: 16, gap: 8 },
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: COLORS.white, borderRadius: 14, padding: 14,
    ...SHADOWS.soft,
  },
  rowMe: { borderWidth: 2, borderColor: COLORS.primary },
  rank: { fontSize: 18, width: 32, textAlign: 'center' },
  avatar: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: COLORS.primary + '20',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { fontWeight: '700', color: COLORS.primary, fontSize: 14 },
  name: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  nameMe: { color: COLORS.primary },
  sub: { fontSize: 11, color: COLORS.textSecondary },
  pointsBox: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  points: { fontSize: 15, fontWeight: '800', color: '#F59E0B' },
});

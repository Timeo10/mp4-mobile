import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../src/components/layout/AppHeader';
import LoadingScreen from '../../src/components/feedback/LoadingScreen';
import EmptyState from '../../src/components/feedback/EmptyState';
import { fetchSignalement } from '../../src/api/signalement';
import { getStatusConfig } from '../../src/constants/status';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../../src/theme';
import { formatSignalementDate, getSignalementAddress, getSignalementCoordinates } from '../../src/utils/signalement';

function InfoBlock({ label, value, icon }) {
  return (
    <View style={styles.infoBlock}>
      <View style={styles.infoIcon}>
        <Ionicons name={icon} size={18} color={COLORS.primary} />
      </View>
      <View style={styles.infoContent}>
        <Text style={styles.infoLabel}>{label}</Text>
        <Text style={styles.infoValue}>{value || '-'}</Text>
      </View>
    </View>
  );
}

export default function DetailSignalementScreen() {
  const { id } = useLocalSearchParams();
  const [signalement, setSignalement] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadSignalement() {
      try {
        const data = await fetchSignalement(id);
        if (!active) {
          return;
        }
        setSignalement(data?.signalement || data);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    if (id) {
      loadSignalement();
    } else {
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <LoadingScreen label="Chargement du signalement..." />;
  }

  if (!signalement) {
    return (
      <View style={styles.emptyScreen}>
        <EmptyState
          icon="alert-circle-outline"
          title="Signalement introuvable"
          subtitle="Le détail demandé n'a pas pu être chargé."
        />
      </View>
    );
  }

  const status = getStatusConfig(signalement.statut);
  const coordinates = getSignalementCoordinates(signalement);
  const statusHistory = [...(signalement.historique || [])].sort(
    (a, b) => new Date(b.date) - new Date(a.date)
  );

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <AppHeader
        title={signalement.typeEncombrant || 'Signalement'}
        subtitle={getSignalementAddress(signalement)}
        right={
          <View style={[styles.badge, { backgroundColor: status.bg }]}>
            <Text style={[styles.badgeText, { color: status.color }]}>{status.label}</Text>
          </View>
        }
      />

      <View style={styles.card}>
        <InfoBlock label="Description" value={signalement.description} icon="document-text-outline" />
        <InfoBlock label="Adresse" value={getSignalementAddress(signalement)} icon="location-outline" />
        <InfoBlock label="Créé le" value={formatSignalementDate(signalement.createdAt)} icon="calendar-outline" />
        <InfoBlock
          label="Points gagnés"
          value={`${signalement.pointsAttribues || 0} point(s)`}
          icon="star-outline"
        />
        <InfoBlock
          label="Position GPS"
          value={coordinates ? `${coordinates.latitude.toFixed(5)}, ${coordinates.longitude.toFixed(5)}` : 'Non renseignée'}
          icon="navigate-outline"
        />
      </View>

      <View style={styles.timelineCard}>
        <Text style={styles.timelineTitle}>Historique du dossier</Text>
        {statusHistory.length ? (
          statusHistory.map((item, index) => (
            <View key={`${item.date}-${index}`} style={styles.timelineRow}>
              <View style={styles.timelineDot} />
              <View style={styles.timelineContent}>
                <Text style={styles.timelineStatus}>{getStatusConfig(item.statut).label}</Text>
                <Text style={styles.timelineDate}>{formatSignalementDate(item.date)}</Text>
                {item.commentaire ? <Text style={styles.timelineComment}>{item.commentaire}</Text> : null}
              </View>
            </View>
          ))
        ) : (
          <Text style={styles.timelineEmpty}>Aucun historique disponible.</Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    paddingBottom: SPACING.xxl,
  },
  emptyScreen: {
    flex: 1,
    justifyContent: 'center',
    padding: SPACING.lg,
    backgroundColor: COLORS.background,
  },
  badge: {
    borderRadius: RADIUS.round,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '800',
  },
  card: {
    marginHorizontal: SPACING.md,
    marginTop: -SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    gap: SPACING.md,
    ...SHADOWS.card,
  },
  timelineCard: {
    marginHorizontal: SPACING.md,
    marginTop: SPACING.md,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.md,
    gap: SPACING.md,
    ...SHADOWS.soft,
  },
  timelineTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.text,
  },
  timelineRow: {
    flexDirection: 'row',
    gap: SPACING.md,
    alignItems: 'flex-start',
  },
  timelineDot: {
    width: 10,
    height: 10,
    marginTop: 6,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  timelineStatus: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.text,
  },
  timelineDate: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  timelineComment: {
    fontSize: 13,
    color: COLORS.text,
    marginTop: 4,
    lineHeight: 18,
  },
  timelineEmpty: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  infoBlock: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: SPACING.md,
  },
  infoIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.surfaceMuted,
  },
  infoContent: {
    flex: 1,
    gap: 4,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 15,
    color: COLORS.text,
    lineHeight: 21,
  },
});

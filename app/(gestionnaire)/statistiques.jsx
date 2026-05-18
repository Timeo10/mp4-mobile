import { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, ActivityIndicator, RefreshControl
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppHeader from '../../src/components/layout/AppHeader';
import { COLORS, SHADOWS } from '../../src/theme';
import { fetchDashboard, fetchChartData } from '../../src/api/dashboard';

const CHART_TYPES = [
  { key: 'volume',     label: 'Volume',    icon: 'bar-chart-outline' },
  { key: 'types',      label: 'Par type',  icon: 'pie-chart-outline' },
  { key: 'agents',     label: 'Agents',    icon: 'people-outline' },
  { key: 'validation', label: 'Validation',icon: 'checkmark-circle-outline' },
];

const COLORS_CHART = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

export default function StatistiquesScreen() {
  const [stats, setStats] = useState(null);
  const [chartData, setChartData] = useState(null);
  const [activeChart, setActiveChart] = useState('types');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = async () => {
    try {
      const [statsData, chartDataRes] = await Promise.all([
        fetchDashboard(),
        fetchChartData(activeChart),
      ]);
  
      setStats(statsData?.statsRapides || null);
      setChartData(chartDataRes || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  useEffect(() => { fetchStats(); }, [activeChart]);

  const fetchChart = async (type) => {
    try {
      const data = await fetchChartData(type);
      setChartData(data || null);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return (
    <View style={styles.centered}><ActivityIndicator size="large" color={COLORS.primary} /></View>
  );

  const total = stats ? Object.values(stats).reduce((a, b) => a + (typeof b === 'number' ? b : 0), 0) : 0;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchStats(); }} tintColor={COLORS.primary} />}
    >
      <AppHeader
        title="Statistiques"
        subtitle="Vue synthétique de l’activité, des volumes et des tendances de traitement."
        right={
          <View style={styles.headerIcon}>
            <Ionicons name="bar-chart" size={20} color={COLORS.white} />
          </View>
        }
      />

      {/* KPI cards */}
      <View style={styles.kpiGrid}>
        {[
          { label: 'Signalés',  value: stats?.signales,  color: '#F59E0B', bg: '#FEF3C7', icon: 'flag' },
          { label: 'En cours',  value: stats?.enCours,   color: '#3B82F6', bg: '#DBEAFE', icon: 'time' },
          { label: 'Collectés', value: stats?.collectes, color: '#10B981', bg: '#D1FAE5', icon: 'checkmark-circle' },
          { label: 'Total',     value: stats?.total,     color: '#6B7280', bg: '#F3F4F6', icon: 'layers' },
        ].map((k) => (
          <View key={k.label} style={[styles.kpiCard, { backgroundColor: k.bg }]}>
            <Ionicons name={k.icon} size={22} color={k.color} />
            <Text style={[styles.kpiVal, { color: k.color }]}>{k.value || 0}</Text>
            <Text style={[styles.kpiLbl, { color: k.color }]}>{k.label}</Text>
          </View>
        ))}
      </View>

      {/* Chart type selector */}
      <View style={styles.chartTabs}>
        {CHART_TYPES.map((t) => (
          <TouchableOpacity
            key={t.key}
            style={[styles.chartTab, activeChart === t.key && styles.chartTabActive]}
            onPress={() => { setActiveChart(t.key); fetchChart(t.key); }}
          >
            <Ionicons name={t.icon} size={16} color={activeChart === t.key ? COLORS.white : COLORS.textSecondary} />
            <Text style={[styles.chartTabText, activeChart === t.key && styles.chartTabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Chart data */}
      <View style={styles.chartCard}>
        <Text style={styles.chartTitle}>{CHART_TYPES.find(t => t.key === activeChart)?.label}</Text>
        {chartData ? (
          Array.isArray(chartData) ? (
            chartData.map((item, index) => {
              const max = Math.max(...chartData.map(d => d.count || d.total || d.value || 1));
              const val = item.count || item.total || item.value || 0;
              const pct = max > 0 ? (val / max) * 100 : 0;
              return (
                <View key={index} style={styles.barRow}>
                  <Text style={styles.barLabel} numberOfLines={1}>
                    {item._id || item.type || item.agent || item.label || `Item ${index + 1}`}
                  </Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: COLORS_CHART[index % COLORS_CHART.length] }]} />
                  </View>
                  <Text style={styles.barVal}>{val}</Text>
                </View>
              );
            })
          ) : (
            <View style={styles.chartPlaceholder}>
              <Text style={styles.placeholderText}>Données disponibles</Text>
              <Text style={styles.placeholderSub}>{JSON.stringify(chartData).substring(0, 100)}...</Text>
            </View>
          )
        ) : (
          <ActivityIndicator color={COLORS.primary} style={{ margin: 20 }} />
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  headerIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, padding: 16 },
  kpiCard: { width: '47%', borderRadius: 14, padding: 16, alignItems: 'center', gap: 4, ...SHADOWS.soft },
  kpiVal: { fontSize: 24, fontWeight: '800' },
  kpiLbl: { fontSize: 12, fontWeight: '600' },
  chartTabs: {
    flexDirection: 'row', flexWrap: 'wrap', gap: 8,
    paddingHorizontal: 16, paddingBottom: 12,
  },
  chartTab: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 12, paddingVertical: 8,
    borderRadius: 10, borderWidth: 1.5, borderColor: COLORS.border, backgroundColor: COLORS.white,
  },
  chartTabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  chartTabText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  chartTabTextActive: { color: COLORS.white },
  chartCard: {
    backgroundColor: COLORS.white, margin: 16, marginTop: 4, borderRadius: 16, padding: 16,
    ...SHADOWS.soft,
  },
  chartTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, marginBottom: 16 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 10 },
  barLabel: { width: 80, fontSize: 11, color: COLORS.textSecondary, fontWeight: '500' },
  barTrack: { flex: 1, height: 8, backgroundColor: '#F3F4F6', borderRadius: 4, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  barVal: { width: 30, fontSize: 12, fontWeight: '700', color: COLORS.text, textAlign: 'right' },
  chartPlaceholder: { alignItems: 'center', padding: 20, gap: 6 },
  placeholderText: { fontSize: 14, fontWeight: '600', color: COLORS.text },
  placeholderSub: { fontSize: 11, color: COLORS.textSecondary, textAlign: 'center' },
});

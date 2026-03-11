import React, { useEffect, useState } from "react";
import { Text, StyleSheet } from "react-native";
import Screen from "../../components/Screen";
import Card from "../../components/Card";
import api from "../../api/client";
import { COLORS } from "../../utils/constants";

export default function DashboardAgentScreen() {
  const [kpi, setKpi] = useState({ total: 0, signale: 0, en_cours: 0, collecte: 0, refuse: 0 });

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/admin/signalements");
        const items = res.data.signalements || [];
        const agg = { total: items.length, signale: 0, en_cours: 0, collecte: 0, refuse: 0 };
        items.forEach((s) => { if (agg[s.statut] !== undefined) agg[s.statut]++; });
        setKpi(agg);
      } catch {}
    })();
  }, []);

  return (
    <Screen>
      <Text style={styles.title}>Dashboard agent</Text>
      <Card>
        <Text style={styles.muted}>Total : {kpi.total}</Text>
        <Text style={styles.muted}>À traiter : {kpi.signale}</Text>
        <Text style={styles.muted}>En cours : {kpi.en_cours}</Text>
        <Text style={styles.muted}>Collectés : {kpi.collecte}</Text>
        <Text style={styles.muted}>Refusés : {kpi.refuse}</Text>
      </Card>
    </Screen>
  );
}
const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "800", marginBottom: 12, color: COLORS.text },
  muted: { color: COLORS.textSecondary, marginTop: 6 },
});

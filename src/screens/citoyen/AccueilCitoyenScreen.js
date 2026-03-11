import React, { useEffect, useState } from "react";
import { Text, StyleSheet } from "react-native";
import Screen from "../../components/Screen";
import Card from "../../components/Card";
import api from "../../api/client";
import useAppStore from "../../store/useAppStore";
import { COLORS } from "../../utils/constants";

export default function AccueilCitoyenScreen() {
  const user = useAppStore((s) => s.user);
  const [stats, setStats] = useState({ total: 0, signale: 0, en_cours: 0, collecte: 0, refuse: 0 });

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/signalements");
        const items = res.data.signalements || [];
        const agg = { total: items.length, signale: 0, en_cours: 0, collecte: 0, refuse: 0 };
        items.forEach((s) => { if (agg[s.statut] !== undefined) agg[s.statut]++; });
        setStats(agg);
      } catch {}
    })();
  }, []);

  return (
    <Screen>
      <Text style={styles.title}>Salut {user?.prenom} 👋</Text>

      <Card style={{ marginBottom: 12 }}>
        <Text style={styles.kpi}>Points : <Text style={styles.bold}>{user?.points ?? 0}</Text></Text>
        <Text style={styles.muted}>Retrouve tes signalements et leur statut.</Text>
      </Card>

      <Card>
        <Text style={styles.bold}>Résumé</Text>
        <Text style={styles.muted}>Total : {stats.total}</Text>
        <Text style={styles.muted}>En attente : {stats.signale}</Text>
        <Text style={styles.muted}>En cours : {stats.en_cours}</Text>
        <Text style={styles.muted}>Collectés : {stats.collecte}</Text>
        <Text style={styles.muted}>Refusés : {stats.refuse}</Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "800", marginBottom: 12, color: COLORS.text },
  kpi: { fontSize: 16, marginBottom: 6 },
  bold: { fontWeight: "800" },
  muted: { color: COLORS.textSecondary, marginTop: 4 },
});

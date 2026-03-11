import React, { useEffect, useState } from "react";
import { Text, StyleSheet } from "react-native";
import Screen from "../../components/Screen";
import Card from "../../components/Card";
import api from "../../api/client";
import { COLORS } from "../../utils/constants";

export default function DetailSignalementScreen({ route }) {
  const { id } = route.params;
  const [sig, setSig] = useState(null);
  const [err, setErr] = useState(null);

  useEffect(() => {
    (async () => {
      setErr(null);
      try {
        const res = await api.get(`/signalements/${id}`);
        setSig(res.data.signalement);
      } catch (e) {
        setErr("Impossible de charger le détail");
      }
    })();
  }, [id]);

  if (err) return <Screen><Text style={styles.error}>{err}</Text></Screen>;
  if (!sig) return <Screen><Text style={styles.muted}>Chargement...</Text></Screen>;

  return (
    <Screen>
      <Text style={styles.title}>Détail</Text>
      <Card style={{ marginBottom: 12 }}>
        <Text style={styles.bold}>{sig.typeEncombrant}</Text>
        <Text style={styles.badge}>Statut : {(sig.statut || "").replace("_", " ")}</Text>
        <Text style={styles.muted}>{sig.adresse}</Text>
      </Card>

      <Card>
        <Text style={styles.bold}>Description</Text>
        <Text style={styles.muted}>{sig.description}</Text>

        <Text style={[styles.bold, { marginTop: 12 }]}>Points</Text>
        <Text style={styles.muted}>{sig.pointsAttribues || 0} pts</Text>

        <Text style={[styles.bold, { marginTop: 12 }]}>Agent</Text>
        <Text style={styles.muted}>
          {sig.agent ? `${sig.agent.prenom} ${sig.agent.nom}` : "Non assigné"}
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "800", marginBottom: 12, color: COLORS.text },
  bold: { fontWeight: "800", color: COLORS.text },
  muted: { color: COLORS.textSecondary, marginTop: 6 },
  badge: { marginTop: 6, fontWeight: "700" },
  error: { color: COLORS.danger, fontWeight: "700" },
});

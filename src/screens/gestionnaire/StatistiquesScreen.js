import React, { useEffect, useState } from "react";
import { Text, StyleSheet } from "react-native";
import Screen from "../../components/Screen";
import Card from "../../components/Card";
import api from "../../api/client";
import { COLORS } from "../../utils/constants";

export default function StatistiquesScreen() {
  const [data, setData] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/api/stats");
        setData(res.data);
      } catch {
        setData({ _fallback: true });
      }
    })();
  }, []);

  return (
    <Screen>
      <Text style={styles.title}>Statistiques</Text>

      {!data ? (
        <Text style={styles.muted}>Chargement...</Text>
      ) : data._fallback ? (
        <Card>
          <Text style={styles.muted}>
            Endpoint /api/stats non dispo. Tu peux réutiliser statisticsService du web et exposer en JSON.
          </Text>
        </Card>
      ) : (
        <Card>
          <Text style={styles.bold}>OK</Text>
          <Text style={styles.muted}>Tu peux afficher charts plus tard.</Text>
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "800", marginBottom: 12, color: COLORS.text },
  bold: { fontWeight: "800", color: COLORS.text },
  muted: { color: COLORS.textSecondary },
});

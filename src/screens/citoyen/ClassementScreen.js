import React, { useEffect, useState } from "react";
import { Text, StyleSheet, FlatList } from "react-native";
import Screen from "../../components/Screen";
import Card from "../../components/Card";
import api from "../../api/client";
import { COLORS } from "../../utils/constants";

export default function ClassementScreen() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/api/stats/classement");
        setItems(res.data.classement || res.data || []);
      } catch {
        setItems([]); // fallback
      }
    })();
  }, []);

  return (
    <Screen>
      <Text style={styles.title}>Classement</Text>

      {items === null ? (
        <Text style={styles.muted}>Chargement...</Text>
      ) : items.length === 0 ? (
        <Card>
          <Text style={styles.muted}>
            Classement indisponible (ajoute un endpoint /api/stats/classement si besoin).
          </Text>
        </Card>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => i._id || i.email}
          renderItem={({ item, index }) => (
            <Card style={{ marginBottom: 10 }}>
              <Text style={styles.bold}>#{index + 1} {item.prenom} {item.nom}</Text>
              <Text style={styles.muted}>{item.points} pts • {item.nombreSignalements} signalements</Text>
            </Card>
          )}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "800", marginBottom: 12, color: COLORS.text },
  bold: { fontWeight: "800", color: COLORS.text },
  muted: { color: COLORS.textSecondary },
});

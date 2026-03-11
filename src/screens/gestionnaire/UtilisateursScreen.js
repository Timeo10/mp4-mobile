import React, { useEffect, useState } from "react";
import { Text, StyleSheet, FlatList } from "react-native";
import Screen from "../../components/Screen";
import Card from "../../components/Card";
import api from "../../api/client";
import { COLORS } from "../../utils/constants";

export default function UtilisateursScreen() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/api/users");
        setItems(res.data.users || res.data || []);
      } catch {
        setItems([]);
      }
    })();
  }, []);

  return (
    <Screen>
      <Text style={styles.title}>Utilisateurs</Text>

      {items === null ? (
        <Text style={styles.muted}>Chargement...</Text>
      ) : items.length === 0 ? (
        <Card>
          <Text style={styles.muted}>
            Endpoint /api/users non dispo. (Option : exposer la liste admin en JSON côté backend)
          </Text>
        </Card>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(u) => u._id}
          renderItem={({ item }) => (
            <Card style={{ marginBottom: 10 }}>
              <Text style={styles.bold}>{item.prenom} {item.nom}</Text>
              <Text style={styles.muted}>{item.email} • {item.role}</Text>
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

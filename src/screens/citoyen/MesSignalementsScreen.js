import React, { useEffect, useState } from "react";
import { FlatList, Pressable, Text, StyleSheet } from "react-native";
import Screen from "../../components/Screen";
import Card from "../../components/Card";
import api from "../../api/client";
import { COLORS } from "../../utils/constants";

export default function MesSignalementsScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [err, setErr] = useState(null);

  const load = async () => {
    setErr(null);
    try {
      const res = await api.get("/signalements");
      setItems(res.data.signalements || []);
    } catch (e) {
      setErr("Impossible de charger");
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <Screen>
      <Text style={styles.title}>Mes signalements</Text>
      {err ? <Text style={styles.error}>{err}</Text> : null}

      <FlatList
        data={items}
        keyExtractor={(i) => i._id}
        ListEmptyComponent={<Text style={styles.muted}>Aucun signalement</Text>}
        renderItem={({ item }) => (
          <Pressable onPress={() => navigation.navigate("DetailSignalement", { id: item._id })}>
            <Card style={{ marginBottom: 10 }}>
              <Text style={styles.bold}>{item.typeEncombrant} • {(item.statut || "").replace("_", " ")}</Text>
              <Text style={styles.muted} numberOfLines={2}>{item.description}</Text>
              <Text style={styles.muted} numberOfLines={1}>{item.adresse}</Text>
            </Card>
          </Pressable>
        )}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "800", marginBottom: 12, color: COLORS.text },
  bold: { fontWeight: "800", marginBottom: 6, color: COLORS.text },
  muted: { color: COLORS.textSecondary },
  error: { color: COLORS.danger, marginBottom: 10, fontWeight: "700" },
});

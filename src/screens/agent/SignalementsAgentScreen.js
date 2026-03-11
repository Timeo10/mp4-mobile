import React, { useEffect, useState } from "react";
import { FlatList, Pressable, Text, StyleSheet } from "react-native";
import Screen from "../../components/Screen";
import Card from "../../components/Card";
import api from "../../api/client";
import { COLORS } from "../../utils/constants";

export default function SignalementsAgentScreen({ navigation }) {
  const [items, setItems] = useState([]);

  const load = async () => {
    const res = await api.get("/admin/signalements");
    setItems(res.data.signalements || []);
  };

  useEffect(() => { load(); }, []);

  return (
    <Screen>
      <Text style={styles.title}>Signalements</Text>
      <FlatList
        data={items}
        keyExtractor={(i) => i._id}
        renderItem={({ item }) => (
          <Pressable onPress={() => navigation.navigate("DetailSignalement", { id: item._id })}>
            <Card style={{ marginBottom: 10 }}>
              <Text style={styles.bold}>{item.typeEncombrant} • {(item.statut||"").replace("_"," ")}</Text>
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
  bold: { fontWeight: "800", color: COLORS.text, marginBottom: 6 },
  muted: { color: COLORS.textSecondary },
});

import React, { useEffect, useState } from "react";
import { Text, StyleSheet, Alert } from "react-native";
import Screen from "../../components/Screen";
import Card from "../../components/Card";
import AppButton from "../../components/AppButton";
import api from "../../api/client";
import { COLORS } from "../../utils/constants";

export default function DetailSignalementAgentScreen({ route }) {
  const { id } = route.params;
  const [sig, setSig] = useState(null);

  const load = async () => {
    const res = await api.get(`/api/signalements/${id}`);
    setSig(res.data.signalement);
  };

  useEffect(() => { load(); }, [id]);

  const setStatut = async (statut) => {
    try {
      await api.patch(`/admin/signalements/${id}/statut`, { statut, commentaire: "" });
      await load();
      Alert.alert("OK", "Statut mis à jour");
    } catch (e) {
      Alert.alert("Erreur", e?.response?.data?.error || "Impossible");
    }
  };

  if (!sig) return <Screen><Text style={styles.muted}>Chargement...</Text></Screen>;

  return (
    <Screen>
      <Text style={styles.title}>Détail (agent)</Text>
      <Card style={{ marginBottom: 12 }}>
        <Text style={styles.bold}>{sig.typeEncombrant}</Text>
        <Text style={styles.muted}>{sig.adresse}</Text>
        <Text style={styles.muted}>{sig.description}</Text>
        <Text style={[styles.bold, { marginTop: 10 }]}>Statut : {(sig.statut||"").replace("_"," ")}</Text>
      </Card>

      <AppButton title="Valider" onPress={() => setStatut("valide")} />
      <Card style={{ height: 10, opacity: 0, borderWidth: 0 }} />
      <AppButton title="Passer en cours" onPress={() => setStatut("en_cours")} variant="secondary" />
      <Card style={{ height: 10, opacity: 0, borderWidth: 0 }} />
      <AppButton title="Collecté" onPress={() => setStatut("collecte")} variant="secondary" />
      <Card style={{ height: 10, opacity: 0, borderWidth: 0 }} />
      <AppButton title="Refuser" onPress={() => setStatut("refuse")} variant="danger" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "800", marginBottom: 12, color: COLORS.text },
  bold: { fontWeight: "800", color: COLORS.text },
  muted: { color: COLORS.textSecondary, marginTop: 6 },
});

import React, { useState } from "react";
import { Text, TextInput, StyleSheet } from "react-native";
import Screen from "../../components/Screen";
import Card from "../../components/Card";
import AppButton from "../../components/AppButton";
import api from "../../api/client";
import { COLORS } from "../../utils/constants";

export default function NouveauSignalementScreen({ navigation }) {
  const [form, setForm] = useState({
    description: "",
    typeEncombrant: "",
    adresse: "",
    ville: "Amiens",
    codePostal: "80000",
  });
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const submit = async () => {
    setErr(null);
    if (!form.description || !form.typeEncombrant || !form.adresse) return setErr("Champs obligatoires manquants");

    setLoading(true);
    try {
      const res = await api.post("/signalements", form);
      const sig = res.data.signalement;
      // retourne sur détail
      navigation.navigate("DetailSignalement", { id: sig._id });
    } catch (e) {
      setErr(e?.response?.data?.error || "Création impossible");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Text style={styles.title}>Nouveau signalement</Text>
      <Card>
        {err ? <Text style={styles.error}>{err}</Text> : null}
        <TextInput style={styles.input} placeholder="Type (ex: Meuble)" value={form.typeEncombrant} onChangeText={(v) => set("typeEncombrant", v)} />
        <TextInput style={[styles.input, { height: 90 }]} multiline placeholder="Description" value={form.description} onChangeText={(v) => set("description", v)} />
        <TextInput style={styles.input} placeholder="Adresse" value={form.adresse} onChangeText={(v) => set("adresse", v)} />
        <TextInput style={styles.input} placeholder="Ville" value={form.ville} onChangeText={(v) => set("ville", v)} />
        <TextInput style={styles.input} placeholder="Code postal" value={form.codePostal} onChangeText={(v) => set("codePostal", v)} />
        <AppButton title={loading ? "..." : "Envoyer"} onPress={submit} disabled={loading} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "800", marginBottom: 12, color: COLORS.text },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 12, marginBottom: 10, backgroundColor: COLORS.white },
  error: { color: COLORS.danger, marginBottom: 10, fontWeight: "700" },
});

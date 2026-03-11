import React, { useState } from "react";
import { Text, TextInput, StyleSheet, ScrollView } from "react-native";
import Screen from "../../components/Screen";
import Card from "../../components/Card";
import AppButton from "../../components/AppButton";
import useAppStore from "../../store/useAppStore";
import { COLORS } from "../../utils/constants";

export default function RegisterScreen({ navigation }) {
  const register = useAppStore((s) => s.register);
  const [form, setForm] = useState({
    nom: "", prenom: "", email: "", telephone: "", adresse: "",
    password: "", password2: "",
  });
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (k, v) => setForm((p) => ({ ...p, [k]: v }));

  const submit = async () => {
    setErr(null);
    if (!form.nom || !form.prenom || !form.email || !form.password) return setErr("Champs obligatoires manquants");
    if (form.password !== form.password2) return setErr("Mots de passe différents");

    setLoading(true);
    try {
      await register(form);
    } catch (e) {
      setErr(e?.response?.data?.error || "Inscription impossible");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 30 }}>
        <Text style={styles.title}>Inscription</Text>
        <Card>
          {err ? <Text style={styles.error}>{err}</Text> : null}
          {["nom","prenom","email","telephone","adresse","password","password2"].map((k) => (
            <TextInput
              key={k}
              style={styles.input}
              placeholder={k}
              autoCapitalize={k === "email" ? "none" : "sentences"}
              secureTextEntry={k.startsWith("password")}
              value={form[k]}
              onChangeText={(v) => set(k, v)}
            />
          ))}
          <AppButton title={loading ? "..." : "Créer mon compte"} onPress={submit} disabled={loading} />
          <Text style={styles.link} onPress={() => navigation.goBack()}>
            Déjà un compte ? Se connecter
          </Text>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: "800", marginBottom: 16, color: COLORS.text },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 12, marginBottom: 10, backgroundColor: COLORS.white },
  link: { marginTop: 12, color: COLORS.primary, textAlign: "center", fontWeight: "600" },
  error: { color: COLORS.danger, marginBottom: 10, fontWeight: "600" },
});

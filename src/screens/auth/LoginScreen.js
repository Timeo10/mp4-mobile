import React, { useState } from "react";
import { Text, TextInput, StyleSheet } from "react-native";
import Screen from "../../components/Screen";
import Card from "../../components/Card";
import AppButton from "../../components/AppButton";
import useAppStore from "../../store/useAppStore";
import { COLORS } from "../../utils/constants";

export default function LoginScreen({ navigation }) {
  const login = useAppStore((s) => s.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    setErr(null);
    setLoading(true);
    try {
      await login(email, password);
    } catch (e) {
      console.log("LOGIN ERROR:", e?.message);
  console.log("STATUS:", e?.response?.status);
  console.log("DATA:", e?.response?.data);
  setErr(e?.response?.data?.error || e?.message || "Connexion impossible");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen style={{ justifyContent: "center" }}>
      <Text style={styles.title}>Connexion</Text>
      <Card>
        {err ? <Text style={styles.error}>{err}</Text> : null}
        <TextInput style={styles.input} placeholder="Email" autoCapitalize="none" value={email} onChangeText={setEmail} />
        <TextInput style={styles.input} placeholder="Mot de passe" secureTextEntry value={password} onChangeText={setPassword} />
        <AppButton title={loading ? "..." : "Se connecter"} onPress={submit} disabled={loading} />
        <Text style={styles.link} onPress={() => navigation.navigate("Register")}>
          Pas de compte ? S’inscrire
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: "800", marginBottom: 16, color: COLORS.text },
  input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 12, marginBottom: 10, backgroundColor: COLORS.white },
  link: { marginTop: 12, color: COLORS.primary, textAlign: "center", fontWeight: "600" },
  error: { color: COLORS.danger, marginBottom: 10, fontWeight: "600" },
});

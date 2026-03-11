import React from "react";
import { Text, StyleSheet } from "react-native";
import Screen from "../../components/Screen";
import Card from "../../components/Card";
import AppButton from "../../components/AppButton";
import useAppStore from "../../store/useAppStore";
import { COLORS } from "../../utils/constants";

export default function ProfilScreen() {
  const { user, logout } = useAppStore();

  return (
    <Screen>
      <Text style={styles.title}>Profil</Text>
      <Card style={{ marginBottom: 12 }}>
        <Text style={styles.row}><Text style={styles.label}>Nom :</Text> {user?.prenom} {user?.nom}</Text>
        <Text style={styles.row}><Text style={styles.label}>Email :</Text> {user?.email}</Text>
        <Text style={styles.row}><Text style={styles.label}>Rôle :</Text> {user?.role}</Text>
        <Text style={styles.row}><Text style={styles.label}>Points :</Text> {user?.points ?? 0}</Text>
      </Card>

      <AppButton title="Déconnexion" onPress={logout} variant="danger" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "800", marginBottom: 12, color: COLORS.text },
  row: { marginBottom: 8 },
  label: { color: COLORS.textSecondary, fontWeight: "700" },
});

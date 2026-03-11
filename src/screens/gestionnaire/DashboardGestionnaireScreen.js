import React from "react";
import { Text, StyleSheet } from "react-native";
import Screen from "../../components/Screen";
import Card from "../../components/Card";
import { COLORS } from "../../utils/constants";

export default function DashboardGestionnaireScreen() {
  return (
    <Screen>
      <Text style={styles.title}>Dashboard gestionnaire</Text>
      <Card>
        <Text style={styles.muted}>
          Ici tu peux afficher KPIs globaux + liens vers Stats / Utilisateurs.
        </Text>
      </Card>
    </Screen>
  );
}
const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "800", marginBottom: 12, color: COLORS.text },
  muted: { color: COLORS.textSecondary },
});

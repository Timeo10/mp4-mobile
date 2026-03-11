import React from "react";
import { Text, StyleSheet } from "react-native";
import Screen from "../../components/Screen";
import Card from "../../components/Card";
import { COLORS } from "../../utils/constants";

export default function CarteScreen() {
  return (
    <Screen>
      <Text style={styles.title}>Carte</Text>
      <Card>
        <Text style={styles.muted}>
          Carte à implémenter (ex: react-native-maps) + markers depuis /api/signalements.
        </Text>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 22, fontWeight: "800", marginBottom: 12, color: COLORS.text },
  muted: { color: COLORS.textSecondary },
});

import React from "react";
import { Pressable, Text, StyleSheet } from "react-native";
import { COLORS } from "../utils/constants";

export default function AppButton({ title, onPress, variant = "primary", disabled }) {
  const bg =
    variant === "danger" ? COLORS.danger :
    variant === "secondary" ? "#e5e7eb" :
    COLORS.primary;

  const color = variant === "secondary" ? COLORS.text : COLORS.white;

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={[styles.btn, { backgroundColor: bg, opacity: disabled ? 0.6 : 1 }]}
    >
      <Text style={[styles.text, { color }]}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  btn: { padding: 14, borderRadius: 12, alignItems: "center" },
  text: { fontWeight: "700" },
});

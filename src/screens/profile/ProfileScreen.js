import React from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import { useAuthStore } from "../../store/authStore";

export default function ProfileScreen() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  return (
    <View style={s.container}>
      <Text style={s.title}>Profil</Text>

      <View style={s.card}>
        <Text><Text style={s.label}>Nom :</Text> {user?.prenom} {user?.nom}</Text>
        <Text><Text style={s.label}>Email :</Text> {user?.email}</Text>
        <Text><Text style={s.label}>Rôle :</Text> {user?.role}</Text>
        <Text><Text style={s.label}>Points :</Text> {user?.points ?? 0}</Text>
      </View>

      <Pressable style={s.btn} onPress={logout}>
        <Text style={s.btnText}>Déconnexion</Text>
      </Pressable>
    </View>
  );
}

const s = StyleSheet.create({
  container:{ flex:1, padding:16 },
  title:{ fontSize:22, fontWeight:"700", marginBottom:12 },
  card:{ borderWidth:1, borderColor:"#e5e7eb", borderRadius:14, padding:12, marginBottom:12 },
  label:{ color:"#6b7280" },
  btn:{ backgroundColor:"#ef4444", padding:14, borderRadius:12, alignItems:"center" },
  btnText:{ color:"white", fontWeight:"700" },
});

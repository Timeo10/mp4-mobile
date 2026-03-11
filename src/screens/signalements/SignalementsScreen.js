import React, { useEffect, useState } from "react";
import { View, Text, FlatList, Pressable, StyleSheet } from "react-native";
import api from "../../api/client";

export default function SignalementsScreen({ navigation }) {
  const [items, setItems] = useState([]);

  const load = async () => {
    const res = await api.get("/api/signalements");
    setItems(res.data.signalements || []);
  };

  useEffect(() => { load(); }, []);

  return (
    <View style={s.container}>
      <View style={s.headerRow}>
        <Text style={s.title}>Mes signalements</Text>
        <Pressable style={s.btn} onPress={() => navigation.navigate("CreateSignalement")}>
          <Text style={s.btnText}>+ Nouveau</Text>
        </Pressable>
      </View>

      <FlatList
        data={items}
        keyExtractor={(i) => i._id}
        ListEmptyComponent={<Text style={s.empty}>Aucun signalement</Text>}
        renderItem={({ item }) => (
          <Pressable style={s.card} onPress={() => navigation.navigate("SignalementDetail", { id: item._id })}>
            <Text style={s.cardTitle}>{item.typeEncombrant} • {(item.statut || "").replace("_", " ")}</Text>
            <Text numberOfLines={2} style={s.muted}>{item.description}</Text>
            <Text numberOfLines={1} style={s.muted}>{item.adresse}</Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container:{ flex:1, padding:12 },
  headerRow:{ flexDirection:"row", justifyContent:"space-between", alignItems:"center", marginBottom:10 },
  title:{ fontSize:22, fontWeight:"700" },
  btn:{ backgroundColor:"#2563eb", paddingHorizontal:12, paddingVertical:10, borderRadius:12 },
  btnText:{ color:"white", fontWeight:"700" },
  card:{ borderWidth:1, borderColor:"#e5e7eb", borderRadius:14, padding:12, marginBottom:10 },
  cardTitle:{ fontWeight:"700", marginBottom:6 },
  muted:{ color:"#6b7280" },
  empty:{ textAlign:"center", color:"#6b7280", marginTop:40 },
});

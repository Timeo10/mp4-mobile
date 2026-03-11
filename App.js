import React, { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import AppNavigator from "./src/navigation/AppNavigator";
import useAppStore from "./src/store/useAppStore";

export default function App() {
  const { booting, bootstrap } = useAppStore();

  useEffect(() => { bootstrap(); }, []);

  if (booting) {
    return (
      <View style={{ flex:1, alignItems:"center", justifyContent:"center" }}>
        <ActivityIndicator />
      </View>
    );
  }

  return <AppNavigator />;
}

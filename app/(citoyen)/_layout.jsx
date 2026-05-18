import { Tabs } from 'expo-router';
import { View, Platform, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import RouteGate from '../../src/components/layout/RouteGate';
import { COLORS } from '../../src/theme';
import { BASE_TAB_SCREEN_OPTIONS } from '../../src/navigation/tabBarOptions';

export default function CitoyenLayout() {
  return (
    <RouteGate allowedRoles={['citoyen']}>
      <Tabs
        screenOptions={BASE_TAB_SCREEN_OPTIONS}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Accueil',
            tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="signalements"
          options={{
            title: 'Signalements',
            tabBarIcon: ({ color, size }) => <Ionicons name="list-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="nouveau"
          options={{
            title: '',
            tabBarLabel: () => null,
            tabBarIcon: () => (
              <View style={styles.plusBtn}>
                <Ionicons name="add" size={28} color={COLORS.white} />
              </View>
            ),
          }}
        />
        <Tabs.Screen
          name="classement"
          options={{
            title: 'Classement',
            tabBarIcon: ({ color, size }) => <Ionicons name="trophy-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="profil"
          options={{
            title: 'Profil',
            tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="detail"
          options={{
            href: null,
          }}
        />
      </Tabs>
    </RouteGate>
  );
}

const styles = StyleSheet.create({
  plusBtn: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: Platform.OS === 'ios' ? 12 : 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 8,
  },
});

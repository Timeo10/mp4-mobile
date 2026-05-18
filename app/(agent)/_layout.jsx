import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import RouteGate from '../../src/components/layout/RouteGate';
import { BASE_TAB_SCREEN_OPTIONS } from '../../src/navigation/tabBarOptions';

export default function AgentLayout() {
  return (
    <RouteGate allowedRoles={['agent']}>
      <Tabs screenOptions={BASE_TAB_SCREEN_OPTIONS}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Accueil',
            tabBarIcon: ({ color, size }) => <Ionicons name="grid-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="signalements"
          options={{
            title: 'Dossiers',
            tabBarIcon: ({ color, size }) => <Ionicons name="document-text-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="carte"
          options={{
            title: 'Carte',
            tabBarIcon: ({ color, size }) => <Ionicons name="map-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="profil"
          options={{
            title: 'Profil',
            tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color} />,
          }}
        />
      </Tabs>
    </RouteGate>
  );
}

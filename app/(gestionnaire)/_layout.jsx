import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import RouteGate from '../../src/components/layout/RouteGate';
import { BASE_TAB_SCREEN_OPTIONS } from '../../src/navigation/tabBarOptions';

export default function GestionnaireLayout() {
  return (
    <RouteGate allowedRoles={['gestionnaire']}>
      <Tabs screenOptions={BASE_TAB_SCREEN_OPTIONS}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Accueil',
            tabBarIcon: ({ color, size }) => <Ionicons name="analytics-outline" size={size} color={color} />,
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
          name="utilisateurs"
          options={{
            title: 'Usagers',
            tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="profil"
          options={{
            title: 'Profil',
            tabBarIcon: ({ color, size }) => <Ionicons name="person-circle-outline" size={size} color={color} />,
          }}
        />
        <Tabs.Screen
          name="utilisateur"
          options={{
            href: null,
          }}
        />
        <Tabs.Screen
          name="statistiques"
          options={{
            href: null,
          }}
        />
      </Tabs>
    </RouteGate>
  );
}

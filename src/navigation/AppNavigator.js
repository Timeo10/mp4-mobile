// src/navigation/AppNavigator.js
// Navigation principale - adapte les tabs selon le rôle de l'utilisateur
import React from 'react';
import { View, Text, Platform, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

import useAppStore from '../store/useAppStore';
import { COLORS } from '../utils/constants';

// ─── ÉCRANS AUTH ──────────────────────────────────────────────────────────
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

// ─── ÉCRANS CITOYEN ───────────────────────────────────────────────────────
import AccueilCitoyenScreen from '../screens/citoyen/AccueilCitoyenScreen';
import MesSignalementsScreen from '../screens/citoyen/MesSignalementsScreen';
import NouveauSignalementScreen from '../screens/citoyen/NouveauSignalementScreen';
import DetailSignalementScreen from '../screens/citoyen/DetailSignalementScreen';
import ProfilScreen from '../screens/citoyen/ProfilScreen';
import ClassementScreen from '../screens/citoyen/ClassementScreen';

// ─── ÉCRANS AGENT ─────────────────────────────────────────────────────────
import DashboardAgentScreen from '../screens/agent/DashboardAgentScreen';
import SignalementsAgentScreen from '../screens/agent/SignalementsAgentScreen';
import DetailSignalementAgentScreen from '../screens/agent/DetailSignalementAgentScreen';
import CarteScreen from '../screens/agent/CarteScreen';

// ─── ÉCRANS GESTIONNAIRE ──────────────────────────────────────────────────
import DashboardGestionnaireScreen from '../screens/gestionnaire/DashboardGestionnaireScreen';
import StatistiquesScreen from '../screens/gestionnaire/StatistiquesScreen';
import UtilisateursScreen from '../screens/gestionnaire/UtilisateursScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const AuthStack = createNativeStackNavigator();

// ─── STACKS CITOYEN ───────────────────────────────────────────────────────
function SignalementsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="MesSignalements" component={MesSignalementsScreen} />
      <Stack.Screen name="NouveauSignalement" component={NouveauSignalementScreen} />
      <Stack.Screen name="DetailSignalement" component={DetailSignalementScreen} />
    </Stack.Navigator>
  );
}

// ─── TABS CITOYEN ─────────────────────────────────────────────────────────
function CitoyenTabs() {
  return (
    <Tab.Navigator screenOptions={tabScreenOptions}>
      <Tab.Screen
        name="AccueilTab"
        component={AccueilCitoyenScreen}
        options={{ title: 'Accueil', tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="SignalementsTab"
        component={SignalementsStack}
        options={{ title: 'Signalements', tabBarIcon: ({ color, size }) => <Ionicons name="list-outline" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="NouveauTab"
        component={NouveauSignalementScreen}
        options={{
          title: 'Nouveau',
          tabBarIcon: ({ color }) => (
            <View style={styles.tabPlusButton}>
              <Ionicons name="add" size={28} color={COLORS.white} />
            </View>
          ),
          tabBarLabel: () => null,
        }}
      />
      <Tab.Screen
        name="ClassementTab"
        component={ClassementScreen}
        options={{ title: 'Classement', tabBarIcon: ({ color, size }) => <Ionicons name="trophy-outline" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="ProfilTab"
        component={ProfilScreen}
        options={{ title: 'Profil', tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color} /> }}
      />
    </Tab.Navigator>
  );
}

// ─── STACKS AGENT ─────────────────────────────────────────────────────────
function SignalementsAgentStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="ListeSignalements" component={SignalementsAgentScreen} />
      <Stack.Screen name="DetailSignalement" component={DetailSignalementAgentScreen} />
    </Stack.Navigator>
  );
}

// ─── TABS AGENT ───────────────────────────────────────────────────────────
function AgentTabs() {
  return (
    <Tab.Navigator screenOptions={tabScreenOptions}>
      <Tab.Screen
        name="DashboardTab"
        component={DashboardAgentScreen}
        options={{ title: 'Dashboard', tabBarIcon: ({ color, size }) => <Ionicons name="grid-outline" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="SignalementsAgentTab"
        component={SignalementsAgentStack}
        options={{ title: 'Signalements', tabBarIcon: ({ color, size }) => <Ionicons name="document-text-outline" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="CarteTab"
        component={CarteScreen}
        options={{ title: 'Carte', tabBarIcon: ({ color, size }) => <Ionicons name="map-outline" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="ProfilAgentTab"
        component={ProfilScreen}
        options={{ title: 'Profil', tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color} /> }}
      />
    </Tab.Navigator>
  );
}

// ─── TABS GESTIONNAIRE ────────────────────────────────────────────────────
function GestionnaireTabs() {
  return (
    <Tab.Navigator screenOptions={tabScreenOptions}>
      <Tab.Screen
        name="DashboardGestionTab"
        component={DashboardGestionnaireScreen}
        options={{ title: 'Dashboard', tabBarIcon: ({ color, size }) => <Ionicons name="analytics-outline" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="SignalementsGestionTab"
        component={SignalementsAgentStack}
        options={{ title: 'Signalements', tabBarIcon: ({ color, size }) => <Ionicons name="document-text-outline" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="CarteGestionTab"
        component={CarteScreen}
        options={{ title: 'Carte', tabBarIcon: ({ color, size }) => <Ionicons name="map-outline" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="StatistiquesTab"
        component={StatistiquesScreen}
        options={{ title: 'Stats', tabBarIcon: ({ color, size }) => <Ionicons name="bar-chart-outline" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="UtilisateursTab"
        component={UtilisateursScreen}
        options={{ title: 'Utilisateurs', tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" size={size} color={color} /> }}
      />
    </Tab.Navigator>
  );
}

// ─── NAVIGATEUR AUTH ──────────────────────────────────────────────────────
function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

// ─── NAVIGATEUR PRINCIPAL ─────────────────────────────────────────────────
export default function AppNavigator() {
  const { isAuthenticated, user } = useAppStore();

  // Routing selon rôle
  const renderApp = () => {
    if (!isAuthenticated) return <AuthNavigator />;
    switch (user?.role) {
      case 'gestionnaire': return <GestionnaireTabs />;
      case 'agent': return <AgentTabs />;
      default: return <CitoyenTabs />;
    }
  };

  return (
    <NavigationContainer>
      {renderApp()}
    </NavigationContainer>
  );
}

// ─── OPTIONS TABS COMMUNES ────────────────────────────────────────────────
const tabScreenOptions = ({ route }) => ({
  headerShown: false,
  tabBarActiveTintColor: COLORS.primary,
  tabBarInactiveTintColor: COLORS.textSecondary,
  tabBarStyle: {
    backgroundColor: COLORS.white,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
    paddingTop: 8,
    height: Platform.OS === 'ios' ? 80 : 64,
  },
  tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
});

const styles = StyleSheet.create({
  tabPlusButton: {
    width: 52, height: 52, borderRadius: 26,
    backgroundColor: COLORS.primary,
    justifyContent: 'center', alignItems: 'center',
    marginBottom: Platform.OS === 'ios' ? 12 : 4,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 8,
  },
});

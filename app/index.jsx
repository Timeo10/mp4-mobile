import { ActivityIndicator, View } from 'react-native';
import { Redirect } from 'expo-router';
import useAppStore from '../src/store/useAppStore';
import { COLORS } from '../src/utils/constants';

export default function IndexPage() {
  const { isAuthenticated, user, booting } = useAppStore();

  if (booting) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  if (user?.role === 'gestionnaire') {
    return <Redirect href="/(gestionnaire)" />;
  }

  if (user?.role === 'agent') {
    return <Redirect href="/(agent)" />;
  }

  return <Redirect href="/(citoyen)" />;
}
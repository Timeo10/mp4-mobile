import { Redirect } from 'expo-router';
import useAppStore from '../src/store/useAppStore';
import LoadingScreen from '../src/components/feedback/LoadingScreen';

export default function IndexPage() {
  const { isAuthenticated, user, booting } = useAppStore();

  if (booting || (isAuthenticated && !user)) {
    return <LoadingScreen label="Redirection vers votre espace..." />;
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

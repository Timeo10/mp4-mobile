import { Redirect } from 'expo-router';
import useAppStore from '../../store/useAppStore';
import LoadingScreen from '../feedback/LoadingScreen';

export default function RouteGate({ allowedRoles, children }) {
  const { booting, isAuthenticated, user } = useAppStore();

  if (booting) {
    return <LoadingScreen label="Préparation de l'application..." />;
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/login" />;
  }

  if (!user) {
    return <LoadingScreen label="Récupération de votre profil..." />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Redirect href="/" />;
  }

  return children;
}

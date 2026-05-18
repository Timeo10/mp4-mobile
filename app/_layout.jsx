import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import useAppStore from '../src/store/useAppStore';
import { COLORS } from '../src/theme';

export default function RootLayout() {
  const bootstrap = useAppStore((state) => state.bootstrap);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  return (
    <>
      <StatusBar style="light" backgroundColor={COLORS.primaryDark} />
      <Slot />
    </>
  );
}

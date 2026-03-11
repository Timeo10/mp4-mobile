import { Slot } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import useAppStore from '../src/store/useAppStore';

export default function RootLayout() {
  const bootstrap = useAppStore((state) => state.bootstrap);

  useEffect(() => {
    bootstrap();
  }, []);

  return (
    <>
      <StatusBar style="auto" />
      <Slot />
    </>
  );
}
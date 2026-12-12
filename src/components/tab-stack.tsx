import { Stack } from 'expo-router';
import { Platform } from 'react-native';

import { useColors } from '@/lib/theme';

/** Each tab has its own stack with an iOS large title. */
export function TabStack({ title, detail }: { title: string; detail?: string }) {
  const colors = useColors();
  const glass = Platform.OS === 'ios';
  return (
    <Stack
      screenOptions={{
        headerTransparent: glass,
        headerStyle: glass ? undefined : { backgroundColor: colors.background as string },
        headerShadowVisible: false,
        headerTintColor: colors.tint as string,
        headerTitleStyle: { color: colors.label as string },
        headerLargeTitleStyle: { color: colors.label as string },
        ...(Platform.OS === 'web' && {
          headerTitleStyle: { color: colors.label as string, fontSize: 28, fontWeight: '700' },
        }),
        contentStyle: { backgroundColor: colors.background },
      }}>
      <Stack.Screen name="index" options={{ title, headerLargeTitleEnabled: true }} />
      {detail ? <Stack.Screen name={detail} options={{ title: '' }} /> : null}
    </Stack>
  );
}

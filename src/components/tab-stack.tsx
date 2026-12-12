import { Stack } from 'expo-router';
import { Platform } from 'react-native';

import { useColors } from '@/lib/theme';

/** Each tab has its own stack with an iOS large title. */
export function TabStack({ title, detail }: { title: string; detail?: string }) {
  const colors = useColors();
  const ios = Platform.OS === 'ios';
  return (
    <Stack
      screenOptions={{
        headerTransparent: ios,
        headerStyle: ios ? undefined : { backgroundColor: colors.background as string },
        headerShadowVisible: false,
        headerTintColor: colors.tint as string,
        headerTitleStyle: { color: colors.label as string },
        headerLargeTitleStyle: { color: colors.label as string },
        contentStyle: { backgroundColor: colors.background },
      }}>
      {/* The web screen draws its own large title, so it scrolls like on iOS. */}
      <Stack.Screen
        name="index"
        options={{ title, headerLargeTitleEnabled: true, headerShown: Platform.OS !== 'web' }}
      />
      {detail ? <Stack.Screen name={detail} options={{ title: '' }} /> : null}
    </Stack>
  );
}

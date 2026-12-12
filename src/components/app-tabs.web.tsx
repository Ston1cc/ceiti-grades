import { Tabs } from 'expo-router/js-tabs';
import { SymbolView } from 'expo-symbols';
import type { ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useColors } from '@/lib/theme';

const TABS = [
  { name: '(home)', title: 'Media', icon: 'bar_chart' },
  { name: 'grades', title: 'Note', icon: 'list' },
  { name: 'whatif', title: 'Simulator', icon: 'tune' },
] as const;

export function AppTabs() {
  const colors = useColors();
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.tint as string,
        tabBarInactiveTintColor: colors.secondary as string,
        tabBarStyle: {
          height: 62 + bottom,
          backgroundColor: colors.card,
          borderTopColor: colors.separator,
        },
      }}>
      {TABS.map(({ name, title, icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title,
            tabBarIcon: ({ color }: { color: ColorValue }) => (
              <SymbolView name={{ web: icon }} size={24} tintColor={color} />
            ),
          }}
        />
      ))}
    </Tabs>
  );
}

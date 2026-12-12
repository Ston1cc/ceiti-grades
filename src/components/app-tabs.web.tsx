import { Tabs } from 'expo-router/js-tabs';
import { SymbolView } from 'expo-symbols';
import { useColorScheme, type ColorValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { TAB_BAR } from '@/components/ui';
import { useColors } from '@/lib/theme';

const TABS = [
  { name: '(home)', title: 'Acasă', icon: 'home' },
  { name: 'grades', title: 'Note', icon: 'list' },
  { name: 'orar', title: 'Orar', icon: 'calendar_month' },
  { name: 'whatif', title: 'Plan', icon: 'track_changes' },
] as const;

export function AppTabs() {
  const colors = useColors();
  const dark = useColorScheme() === 'dark';
  const { bottom } = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.tint as string,
        tabBarInactiveTintColor: colors.secondary as string,
        // Translucent like the iOS bar: content slides underneath.
        tabBarStyle: {
          position: 'absolute',
          height: TAB_BAR + bottom,
          backgroundColor: dark ? 'rgba(28,28,30,0.72)' : 'rgba(249,249,249,0.75)',
          borderTopColor: colors.separator,
          ...({ backdropFilter: 'blur(20px)', WebkitBackdropFilter: 'blur(20px)' } as object),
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

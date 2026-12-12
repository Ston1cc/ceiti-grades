import { Platform, PlatformColor, useColorScheme, type ColorValue } from 'react-native';

type Name = 'background' | 'card' | 'label' | 'secondary' | 'separator' | 'fill' | 'tint' | 'solid' | 'warn';

// Semantic system colors follow Dark Mode and Increase Contrast on iOS.
const ios: Record<Name, string> = {
  background: 'systemGroupedBackground',
  card: 'secondarySystemGroupedBackground',
  label: 'label',
  secondary: 'secondaryLabel',
  separator: 'separator',
  fill: 'tertiarySystemFill',
  tint: 'systemIndigo',
  solid: 'systemIndigo',
  warn: 'systemOrange',
};

// Only for the browser preview.
const preview: Record<'light' | 'dark', Record<Name, string>> = {
  light: { background: '#F2F2F7', card: '#FFFFFF', label: '#000000', secondary: '#63636A', separator: '#C6C6C8', fill: '#E9E9EB', tint: '#5856D6', solid: '#5856D6', warn: '#FF9500' },
  dark: { background: '#000000', card: '#1C1C1E', label: '#FFFFFF', secondary: '#98989F', separator: '#38383A', fill: '#2C2C2E', tint: '#7D7AFF', solid: '#5856D6', warn: '#FF9F0A' },
};

const native =
  Platform.OS === 'ios'
    ? (Object.fromEntries(
        Object.entries(ios).map(([name, system]) => [name, PlatformColor(system)]),
      ) as Record<Name, ColorValue>)
    : null;

export function useColors(): Record<Name, ColorValue> {
  const scheme = useColorScheme();
  return native ?? preview[scheme === 'dark' ? 'dark' : 'light'];
}

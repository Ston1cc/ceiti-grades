import { NativeTabs } from 'expo-router/native-tabs';

import { useColors } from '@/lib/theme';

export function AppTabs() {
  const colors = useColors();
  return (
    <NativeTabs tintColor={colors.tint}>
      <NativeTabs.Trigger name="(home)">
        <NativeTabs.Trigger.Label>Media</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="chart.bar.fill" md="bar_chart" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="grades">
        <NativeTabs.Trigger.Label>Note</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="list.bullet.rectangle.fill" md="list" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="whatif">
        <NativeTabs.Trigger.Label>Simulator</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="slider.horizontal.3" md="tune" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

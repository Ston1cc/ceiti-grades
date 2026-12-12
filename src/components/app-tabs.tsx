import { NativeTabs } from 'expo-router/native-tabs';

import { useColors } from '@/lib/theme';

export function AppTabs() {
  const colors = useColors();
  return (
    <NativeTabs tintColor={colors.tint}>
      <NativeTabs.Trigger name="(home)">
        <NativeTabs.Trigger.Label>Acasă</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="grades">
        <NativeTabs.Trigger.Label>Note</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="list.bullet.rectangle.fill" md="list" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="orar">
        <NativeTabs.Trigger.Label>Orar</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="calendar" md="calendar_month" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="whatif">
        <NativeTabs.Trigger.Label>Plan</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="target" md="track_changes" />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}

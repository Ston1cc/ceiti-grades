import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Pressable, StyleSheet, useColorScheme, View } from 'react-native';

import { SignIn } from '@/components/sign-in';
import { T } from '@/components/ui';
import { GradesProvider, useGrades } from '@/lib/store';
import { useColors } from '@/lib/theme';

export default function Layout() {
  const scheme = useColorScheme();
  return (
    <ThemeProvider value={scheme === 'dark' ? DarkTheme : DefaultTheme}>
      <StatusBar style="auto" />
      <GradesProvider>
        <Gate />
      </GradesProvider>
    </ThemeProvider>
  );
}

/** Sign-in first, then a loading state, then the tabs. */
function Gate() {
  const colors = useColors();
  const { mode, report, error, refresh, signOut } = useGrades();

  if (mode === 'signedOut') return <SignIn />;
  if (!report) {
    return (
      <View style={[styles.wait, { backgroundColor: colors.background }]}>
        {error ? (
          <>
            <T style={styles.center}>{error}</T>
            <Pressable accessibilityRole="button" onPress={refresh} style={styles.action}>
              <T style={{ color: colors.tint }}>Încearcă din nou</T>
            </Pressable>
            <Pressable accessibilityRole="button" onPress={signOut} style={styles.action}>
              <T style={{ color: colors.tint }}>Deconectează</T>
            </Pressable>
          </>
        ) : (
          <ActivityIndicator size="large" accessibilityLabel="Se încarcă notele" />
        )}
      </View>
    );
  }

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

const styles = StyleSheet.create({
  wait: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 32 },
  center: { textAlign: 'center' },
  action: { minHeight: 44, justifyContent: 'center' },
});

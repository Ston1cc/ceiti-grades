import { DarkTheme, DefaultTheme, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Pressable, StyleSheet, useColorScheme, View } from 'react-native';

import { AppTabs } from '@/components/app-tabs';
import { SignIn } from '@/components/sign-in';
import { T } from '@/components/ui';
import { GradesProvider, useGrades } from '@/lib/store';
import { TimetableProvider } from '@/lib/timetable';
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
    <TimetableProvider>
      <AppTabs />
    </TimetableProvider>
  );
}

const styles = StyleSheet.create({
  wait: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 32 },
  center: { textAlign: 'center' },
  action: { minHeight: 44, justifyContent: 'center' },
});

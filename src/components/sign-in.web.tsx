import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PasteButton } from '@/components/paste-button.web';
import { T } from '@/components/ui';
import { useGrades } from '@/lib/store';
import { useColors } from '@/lib/theme';

const STEPS = [
  'În Shortcuts apasă + și numește-l Note CEITI.',
  'Adaugă Get Contents of URL cu https://api.ceiti.md/date/login',
  'La opțiuni: Method = POST, Request Body = Form, câmpul idnp cu IDNP-ul tău.',
  'Adaugă Base64 Encode.',
  'Adaugă Copy to Clipboard.',
  'Rulează-l, revino aici și apasă Lipește notele.',
];

export function SignIn() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { showSample } = useGrades();

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 40 }]}>
      <T style={styles.title} accessibilityRole="header">
        Notele tale
      </T>
      <T dim>Rulează Shortcut-ul, apoi lipește notele. IDNP-ul rămâne doar în Shortcut.</T>

      <PasteButton label="Lipește notele" />

      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <T ramp="headline">Prima dată: fă Shortcut-ul</T>
        {STEPS.map((step, i) => (
          <View key={step} style={styles.step}>
            <T ramp="subheadline" dim number>
              {i + 1}.
            </T>
            <T ramp="subheadline" style={styles.text} selectable>
              {step}
            </T>
          </View>
        ))}
      </View>

      <Pressable accessibilityRole="button" onPress={showSample} style={styles.link}>
        <T style={{ color: colors.tint }}>Vezi cu date de exemplu</T>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, gap: 16, width: '100%', maxWidth: 480, alignSelf: 'center' },
  title: { fontSize: 34, fontWeight: '700' },
  card: { padding: 16, gap: 10, borderRadius: 22 },
  step: { flexDirection: 'row', gap: 8 },
  text: { flex: 1 },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});

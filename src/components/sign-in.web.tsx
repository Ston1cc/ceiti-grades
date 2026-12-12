import { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PasteButton } from '@/components/paste-button.web';
import { T } from '@/components/ui';
import { useGrades } from '@/lib/store';
import { useColors } from '@/lib/theme';

const STEPS = [
  'Instalează Scriptable din App Store (gratuit).',
  'Apasă „Copiază scriptul” de mai jos.',
  'În Scriptable apasă +, lipește, și numește scriptul Note CEITI.',
  'Rulează-l o dată cu ▶ și scrie IDNP-ul.',
  'Pe ecranul principal adaugă widgetul Scriptable mic. În Edit Widget: Script = Note CEITI, When Interacting = Run Script.',
];

export function SignIn() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { showSample, error } = useGrades();
  const [script, setScript] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  // Loaded ahead of the tap: Safari only lets a tap itself write to the clipboard.
  useEffect(() => {
    fetch('/note-ceiti.js')
      .then((r) => (r.ok ? r.text() : null))
      .then(setScript)
      .catch(() => {});
  }, []);

  const copy = () => {
    if (!script) return;
    navigator.clipboard.writeText(script).then(
      () => setCopied('Scriptul e copiat.'),
      () => setCopied('Nu am putut copia. Deschide /note-ceiti.js și copiază textul.'),
    );
  };

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 40 }]}>
      <T style={styles.title} accessibilityRole="header">
        Notele tale
      </T>
      <T dim>Cu scriptul de mai jos, o atingere pe ecranul principal îți arată notele.</T>
      {error ? <T ramp="subheadline">{error}</T> : null}

      <View style={[styles.card, { backgroundColor: colors.card }]}>
        <T ramp="headline">Pregătire, o singură dată</T>
        {STEPS.map((step, i) => (
          <View key={step} style={styles.step}>
            <T ramp="subheadline" dim number>
              {i + 1}.
            </T>
            <T ramp="subheadline" style={styles.text}>
              {step}
            </T>
          </View>
        ))}
        <Pressable
          accessibilityRole="button"
          disabled={!script}
          onPress={copy}
          style={[styles.button, { backgroundColor: script ? colors.solid : colors.fill }]}>
          <T ramp="headline" style={{ color: script ? '#FFFFFF' : colors.secondary }}>
            Copiază scriptul
          </T>
        </Pressable>
        {copied ? (
          <T ramp="footnote" accessibilityLiveRegion="polite">
            {copied}
          </T>
        ) : null}
      </View>

      <T ramp="footnote" dim>
        Ai deja pagina copiată cu Shortcut-ul?
      </T>
      <PasteButton label="Lipește notele" />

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
  button: { minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  link: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
});

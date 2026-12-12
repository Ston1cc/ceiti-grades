import { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { T } from '@/components/ui';
import { emptyClipboard, takeClipboard } from '@/lib/paste.web';
import { useGrades } from '@/lib/store';
import { useColors } from '@/lib/theme';

export function PasteButton({ label }: { label: string }) {
  const colors = useColors();
  const { importPage } = useGrades();
  const [error, setError] = useState<string | null>(null);
  const [manual, setManual] = useState(false);

  const use = (text: string) => {
    try {
      setError(null);
      importPage(text);
      return true;
    } catch (e) {
      setError((e as Error).message);
      return false;
    }
  };

  const paste = async () => {
    let text: string;
    try {
      text = await takeClipboard();
    } catch {
      setManual(true);
      setError('Nu am voie să citesc clipboardul. Lipește textul în câmpul de mai jos.');
      return;
    }
    if (use(text)) emptyClipboard();
  };

  return (
    <View style={styles.box}>
      <Pressable
        accessibilityRole="button"
        onPress={paste}
        style={[styles.button, { backgroundColor: colors.solid }]}>
        <T ramp="headline" style={styles.label}>
          {label}
        </T>
      </Pressable>
      {error ? (
        <T ramp="subheadline" accessibilityLiveRegion="polite">
          {error}
        </T>
      ) : null}
      {manual ? (
        <TextInput
          value=""
          onChangeText={use}
          placeholder="Lipește aici"
          placeholderTextColor={colors.secondary}
          accessibilityLabel="Textul copiat de Shortcut"
          multiline
          style={[styles.input, { backgroundColor: colors.card, color: colors.label }]}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { gap: 12 },
  button: { minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  label: { color: '#FFFFFF' },
  input: { minHeight: 88, borderRadius: 14, padding: 16, fontSize: 16 },
});

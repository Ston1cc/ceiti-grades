import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { T } from '@/components/ui';
import { useGrades } from '@/lib/store';
import { useColors } from '@/lib/theme';

export function SignIn() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { signIn, showSample } = useGrades();
  const [idnp, setIdnp] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ready = idnp.length === 13 && !busy;

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      await signIn(idnp);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top + 64 }]}>
        <T style={styles.title} accessibilityRole="header">
          Notele tale
        </T>
        <T dim>
          Scrie IDNP-ul tău. Rămâne pe acest telefon și este trimis doar la api.ceiti.md.
        </T>

        <View style={[styles.field, { backgroundColor: colors.card }]}>
          <TextInput
            value={idnp}
            onChangeText={(value) => setIdnp(value.replace(/\D/g, ''))}
            placeholder="IDNP, 13 cifre"
            placeholderTextColor={colors.secondary}
            keyboardType="number-pad"
            maxLength={13}
            autoComplete="off"
            editable={!busy}
            accessibilityLabel="IDNP"
            style={[styles.input, { color: colors.label }]}
          />
          <T ramp="footnote" dim number>
            {idnp.length}/13
          </T>
        </View>

        {error ? (
          <T ramp="subheadline" accessibilityLiveRegion="polite">
            {error}
          </T>
        ) : null}

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !ready, busy }}
          disabled={!ready}
          onPress={submit}
          style={[styles.button, { backgroundColor: ready || busy ? colors.tint : colors.fill }]}>
          {busy ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <T ramp="headline" style={{ color: ready ? '#FFFFFF' : colors.secondary }}>
              Arată notele
            </T>
          )}
        </Pressable>

        <Pressable accessibilityRole="button" onPress={showSample} style={styles.button}>
          <T style={{ color: colors.tint }}>Vezi cu date de exemplu</T>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  content: { padding: 24, gap: 16, width: '100%', maxWidth: 480, alignSelf: 'center' },
  title: { fontSize: 34, fontWeight: '700' },
  field: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, borderRadius: 14, borderCurve: 'continuous' },
  input: { flex: 1, fontSize: 20, minHeight: 56, fontVariant: ['tabular-nums'] },
  button: { minHeight: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
});

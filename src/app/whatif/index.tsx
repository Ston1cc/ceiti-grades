import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { SampleNotice, Screen, Section, T } from '@/components/ui';
import { formatAverage, overallAverage, subjectAverage, type Subject } from '@/lib/averages';
import { useReport } from '@/lib/store';
import { useColors } from '@/lib/theme';

const MARKS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

interface Trial {
  marks: number[];
  exam?: number;
}

const apply = (subject: Subject, trial: Trial | undefined): Subject =>
  trial
    ? {
        ...subject,
        marks: [...subject.marks, ...trial.marks],
        assessment:
          subject.assessment && trial.exam !== undefined
            ? { ...subject.assessment, mark: trial.exam }
            : subject.assessment,
      }
    : subject;

const tick = () => {
  if (Platform.OS !== 'web') Haptics.selectionAsync();
};

export default function WhatIf() {
  const params = useLocalSearchParams<{ subject?: string }>();
  const colors = useColors();
  const [trials, setTrials] = useState<Record<string, Trial>>({});

  const { subjects } = useReport();
  const subject =
    subjects.find((s) => s.id === params.subject) ??
    subjects.find((s) => s.marks.length) ??
    subjects[0];
  const trial = trials[subject.id] ?? { marks: [] };
  const tried = apply(subject, trials[subject.id]);
  const before = formatAverage(subjectAverage(subject));
  const after = formatAverage(subjectAverage(tried));
  const overallBefore = formatAverage(overallAverage(subjects));
  const overallAfter = formatAverage(overallAverage(subjects.map((s) => apply(s, trials[s.id]))));

  const update = (next: Trial) => {
    tick();
    setTrials({ ...trials, [subject.id]: next });
  };

  const exam = subject.assessment;

  return (
    <Screen>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.bleed}
        contentContainerStyle={styles.chips}>
        {subjects.map((s) => {
          const on = s.id === subject.id;
          return (
            <Pressable
              key={s.id}
              accessibilityRole="button"
              accessibilityState={{ selected: on }}
              onPress={() => {
                tick();
                router.setParams({ subject: s.id });
              }}
              style={[styles.chip, { backgroundColor: on ? colors.tint : colors.card }]}>
              <T ramp="subheadline" style={on && styles.onTint}>
                {s.name}
              </T>
            </Pressable>
          );
        })}
      </ScrollView>

      <View
        accessible
        accessibilityLiveRegion="polite"
        accessibilityLabel={`${subject.name}: de la ${before} la ${after}`}
        style={styles.hero}>
        <T number style={styles.average} maxFontSizeMultiplier={1.3}>
          {after}
        </T>
        <T ramp="subheadline" dim number>
          {trials[subject.id] ? `acum ${before}` : 'Adaugă o notă imaginară mai jos'}
        </T>
        <T ramp="subheadline" dim number>
          Media generală: {overallBefore} → {overallAfter}
        </T>
      </View>

      <Section title="Adaugă o notă">
        <Keys onPick={(mark) => update({ ...trial, marks: [...trial.marks, mark] })} />
      </Section>

      <Section title="Note" footer="Cele colorate sunt imaginare. Atinge una ca să o ștergi.">
        <View style={styles.marks}>
          {subject.marks.map((mark, i) => (
            <View key={i} style={[styles.mark, { backgroundColor: colors.fill }]}>
              <T ramp="headline" number>
                {mark}
              </T>
            </View>
          ))}
          {trial.marks.map((mark, i) => (
            <Pressable
              key={`t${i}`}
              accessibilityRole="button"
              accessibilityLabel={`Șterge nota imaginară ${mark}`}
              onPress={() => update({ ...trial, marks: trial.marks.filter((_, j) => j !== i) })}
              style={[styles.mark, { backgroundColor: colors.tint }]}>
              <T ramp="headline" number style={styles.onTint}>
                {mark}
              </T>
            </Pressable>
          ))}
        </View>
      </Section>

      {exam ? (
        <Section title={exam.kind === 'teza' ? 'Nota la teză' : 'Nota la examen'}>
          <Keys
            selected={trial.exam ?? exam.mark}
            onPick={(mark) => update({ ...trial, exam: trial.exam === mark ? undefined : mark })}
          />
        </Section>
      ) : null}

      {trials[subject.id] ? (
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            tick();
            const { [subject.id]: _, ...rest } = trials;
            setTrials(rest);
          }}
          style={[styles.reset, { backgroundColor: colors.card }]}>
          <T style={{ color: colors.tint }}>Resetează obiectul</T>
        </Pressable>
      ) : null}

      <SampleNotice />
    </Screen>
  );
}

function Keys({ selected, onPick }: { selected?: number; onPick: (mark: number) => void }) {
  const colors = useColors();
  return (
    <View style={styles.keys}>
      {MARKS.map((mark) => {
        const on = mark === selected;
        return (
          <View key={mark} style={styles.cell}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Nota ${mark}`}
              accessibilityState={{ selected: on }}
              onPress={() => onPick(mark)}
              style={({ pressed }) => [
                styles.key,
                { backgroundColor: on ? colors.tint : colors.fill, opacity: pressed ? 0.6 : 1 },
              ]}>
              <T ramp="title2" number style={on && styles.onTint}>
                {mark}
              </T>
            </Pressable>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bleed: { marginHorizontal: -16, flexGrow: 0 },
  chips: { paddingHorizontal: 16, gap: 8 },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 16, borderRadius: 22 },
  onTint: { color: '#FFFFFF' },
  hero: { alignItems: 'center', gap: 4 },
  average: { fontSize: 76, fontWeight: '700' },
  keys: { flexDirection: 'row', flexWrap: 'wrap', padding: 12 },
  cell: { width: '20%', padding: 4 },
  key: { height: 52, borderRadius: 16, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center' },
  marks: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 16 },
  mark: { minWidth: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  reset: { minHeight: 52, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});

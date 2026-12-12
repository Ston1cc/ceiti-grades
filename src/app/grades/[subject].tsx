import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Bar, Row, SampleNotice, Screen, Section, T } from '@/components/ui';
import { currentAverage, formatAverage, subjectAverage, tensNeeded } from '@/lib/averages';
import { useReport } from '@/lib/store';
import { useColors } from '@/lib/theme';

export default function SubjectScreen() {
  const { subject: id } = useLocalSearchParams<{ subject: string }>();
  const colors = useColors();
  const subject = useReport().subjects.find((s) => s.id === id);

  if (!subject) {
    return (
      <Screen>
        <T>Obiectul nu a fost găsit. Întoarce-te la lista de note.</T>
      </Screen>
    );
  }

  const value = subjectAverage(subject);
  const { assessment } = subject;
  const target = value === null ? null : Math.min(10, Math.floor(value) + 1);
  const needed = target === null ? null : tensNeeded(subject, target);

  return (
    <Screen>

      <View style={styles.hero}>
        <T ramp="title2" style={styles.center}>
          {subject.name}
        </T>
        <T number style={styles.average} maxFontSizeMultiplier={1.3}>
          {formatAverage(value)}
        </T>
        <View style={styles.bar}>
          <Bar value={value} />
        </View>
        {needed && target ? (
          <T ramp="subheadline" dim style={styles.center}>
            {needed === 1 ? 'Încă o notă de 10' : `Încă ${needed} note de 10`} și ajungi la{' '}
            {target}.00.
          </T>
        ) : null}
      </View>

      <Section title="Note">
        <View style={styles.marks}>
          {subject.marks.map((mark, i) => (
            <View key={i} style={[styles.mark, { backgroundColor: colors.fill }]}>
              <T ramp="headline" number>
                {mark}
              </T>
            </View>
          ))}
        </View>
      </Section>

      <Section
        title="Calcul"
        footer={
          assessment?.kind === 'examen'
            ? 'Examen: media curentă × 0.6 + examen × 0.4. Formulă preluată din PlannerITI, neverificată oficial.'
            : assessment?.kind === 'teza'
              ? 'Teză: (media curentă + teza) ÷ 2.'
              : undefined
        }>
        <Line label="Media curentă" value={formatAverage(currentAverage(subject.marks))} />
        {assessment ? (
          <Line
            label={assessment.kind === 'teza' ? 'Teza' : 'Examen'}
            value={assessment.mark === undefined ? 'nesusținut' : String(assessment.mark)}
          />
        ) : null}
      </Section>

      <Section>
        <Row
          label="Încearcă în simulator"
          onPress={() => router.navigate({ pathname: '/whatif', params: { subject: subject.id } })}>
          <T style={{ color: colors.tint }}>Încearcă în simulator</T>
        </Row>
      </Section>

      <SampleNotice />
    </Screen>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <Row>
      <T style={styles.grow}>{label}</T>
      <T dim number>
        {value}
      </T>
    </Row>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 8 },
  center: { textAlign: 'center' },
  average: { fontSize: 64, fontWeight: '700' },
  bar: { alignSelf: 'stretch', paddingHorizontal: 48 },
  marks: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 16 },
  mark: { minWidth: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  grow: { flex: 1 },
});

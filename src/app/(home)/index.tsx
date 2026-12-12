import SegmentedControl from '@expo/ui/community/segmented-control';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { Bar, Row, SampleNotice, Screen, Section, T } from '@/components/ui';
import { formatAverage, overallAverage, subjectAverage, type Group } from '@/lib/averages';
import { useGrades, useReport } from '@/lib/store';
import { useColors } from '@/lib/theme';

const FILTERS: { label: string; group?: Group }[] = [
  { label: 'Toate' },
  { label: 'Liceu', group: 'liceu' },
  { label: 'Specialitate', group: 'spec' },
];

export default function Home() {
  const [filter, setFilter] = useState(0);
  const colors = useColors();
  const report = useReport();
  const { mode, updatedAt, refreshing, error, refresh, signOut } = useGrades();
  const { group } = FILTERS[filter];
  // Subjects without a single mark have no average to show.
  const subjects = report.subjects.filter(
    (s) => (!group || s.group === group) && subjectAverage(s) !== null,
  );
  const weakestFirst = [...subjects].sort(
    (a, b) => (subjectAverage(a) ?? 11) - (subjectAverage(b) ?? 11),
  );
  const { excused, unexcused } = report.absences;
  const average = formatAverage(overallAverage(subjects));

  return (
    <Screen>
      <View style={styles.top}>
        <SegmentedControl
          values={FILTERS.map((f) => f.label)}
          selectedIndex={filter}
          onChange={(e) => setFilter(e.nativeEvent.selectedSegmentIndex)}
        />
        <View accessible accessibilityLabel={`Media ${average}`} style={styles.hero}>
          <T number style={styles.average} maxFontSizeMultiplier={1.3}>
            {average}
          </T>
          <T ramp="subheadline" dim>
            Semestrul {report.semester === 1 ? 'I' : 'II'}, {subjects.length} obiecte
          </T>
        </View>
      </View>

      <Section title="De la cea mai slabă" footer="Portocaliu: media sub 7.">
        {weakestFirst.map((s) => {
          const value = subjectAverage(s);
          return (
            <Row
              key={s.id}
              label={`${s.name}, media ${formatAverage(value)}`}
              onPress={() =>
                router.navigate({ pathname: '/grades/[subject]', params: { subject: s.id } })
              }>
              <View style={styles.line}>
                <T style={styles.name}>{s.name}</T>
                <T number ramp="headline">
                  {formatAverage(value)}
                </T>
              </View>
              <Bar value={value} />
            </Row>
          );
        })}
      </Section>

      <Section title="Absențe">
        <Row>
          <T style={styles.name}>Nemotivate</T>
          <T number ramp="headline">
            {unexcused}
          </T>
        </Row>
        <Row>
          <T style={styles.name}>Motivate</T>
          <T number ramp="headline">
            {excused}
          </T>
        </Row>
      </Section>

      <Section
        footer={
          error ??
          (updatedAt ? `Actualizat ${new Date(updatedAt).toLocaleString('ro-RO')}` : undefined)
        }>
        {mode === 'live' ? (
          <Row label="Actualizează notele" onPress={refresh}>
            <T style={{ color: colors.tint }}>
              {refreshing ? 'Se actualizează' : 'Actualizează notele'}
            </T>
          </Row>
        ) : null}
        <Row
          label="Deconectează"
          onPress={() =>
            mode === 'sample'
              ? signOut()
              : Alert.alert('Deconectezi?', 'IDNP-ul și notele salvate se șterg de pe telefon.', [
                  { text: 'Anulează', style: 'cancel' },
                  { text: 'Deconectează', style: 'destructive', onPress: signOut },
                ])
          }>
          <T style={{ color: colors.tint }}>
            {mode === 'sample' ? 'Conectează-te cu IDNP' : 'Deconectează'}
          </T>
        </Row>
      </Section>

      <SampleNotice />
    </Screen>
  );
}

const styles = StyleSheet.create({
  top: { gap: 20 },
  hero: { alignItems: 'center' },
  average: { fontSize: 76, fontWeight: '700' },
  line: { flexDirection: 'row', gap: 12, alignItems: 'baseline' },
  name: { flex: 1 },
});

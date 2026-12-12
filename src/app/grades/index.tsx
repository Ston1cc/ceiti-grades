import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { HistoryChart, semesterName } from '@/components/history-chart';
import { Segmented } from '@/components/segmented';
import { Row, SampleNotice, Screen, Section, T } from '@/components/ui';
import { formatAverage, subjectAverage, type Group } from '@/lib/averages';
import { semesterHistory } from '@/lib/history';
import { useReport } from '@/lib/store';

const GROUPS: [Group, string][] = [
  ['liceu', 'Liceu'],
  ['spec', 'Specialitate'],
];
const roman = ['I', 'II', 'III', 'IV'];

export default function Grades() {
  const [view, setView] = useState(0);
  return (
    <Screen title="Note">
      <Segmented values={['Semestrul acesta', 'Istoric']} index={view} onChange={setView} />
      {view === 0 ? <Current /> : <History />}
      <SampleNotice />
    </Screen>
  );
}

function Current() {
  const { subjects } = useReport();
  return (
    <>
      {GROUPS.map(([group, title]) => (
        <Section key={group} title={title}>
          {subjects
            .filter((s) => s.group === group)
            .map((s) => (
              <Row
                key={s.id}
                label={`${s.name}, media ${formatAverage(subjectAverage(s))}`}
                onPress={() =>
                  router.push({ pathname: '/grades/[subject]', params: { subject: s.id } })
                }>
                <View style={styles.line}>
                  <View style={styles.text}>
                    <T>{s.name}</T>
                    <T ramp="subheadline" dim number>
                      {s.marks.join('  ') || 'Fără note'}
                    </T>
                  </View>
                  <T ramp="title2" number>
                    {formatAverage(subjectAverage(s))}
                  </T>
                </View>
              </Row>
            ))}
        </Section>
      ))}
    </>
  );
}

function History() {
  const report = useReport();
  const [filter, setFilter] = useState(0);
  const group = filter === 0 ? undefined : 'liceu';
  const points = semesterHistory(report, group);

  if (!report.history?.length) {
    return <T dim>Actualizează notele ca să apară istoricul.</T>;
  }

  return (
    <>
      <Segmented values={['Toate', 'Doar liceu']} index={filter} onChange={setFilter} />
      <Section title="Media pe semestre">
        <HistoryChart points={points} />
      </Section>
      <Section>
        {[...points].reverse().map((p) => (
          <Row key={`${p.year}-${p.semester}`}>
            <T style={styles.text}>{semesterName(p)}</T>
            <T number ramp="headline">
              {formatAverage(p.value)}
            </T>
          </Row>
        ))}
      </Section>
      {[...report.history].reverse().map((year) => {
        const rows = year.subjects.filter(
          (s) => s.annual !== null && (!group || s.group === group),
        );
        // The year in progress has no complete annual marks yet.
        if (!rows.length || year.year >= (report.year ?? 0)) return null;
        return (
          <Section key={year.year} title={`Anul ${roman[year.year - 1]}, note anuale`}>
            {rows.map((s) => (
              <Row key={s.name}>
                <T style={styles.text}>{s.name}</T>
                <T number ramp="headline">
                  {formatAverage(s.annual)}
                </T>
              </Row>
            ))}
          </Section>
        );
      })}
    </>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, gap: 2 },
});

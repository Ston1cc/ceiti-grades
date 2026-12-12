import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Row, SampleNotice, Screen, Section, T } from '@/components/ui';
import { formatAverage, subjectAverage, type Group } from '@/lib/averages';
import { useReport } from '@/lib/store';

const GROUPS: [Group, string][] = [
  ['liceu', 'Liceu'],
  ['spec', 'Specialitate'],
];

export default function Grades() {
  const { subjects } = useReport();
  return (
    <Screen>
      {GROUPS.map(([group, title]) => (
        <Section key={group} title={title}>
          {subjects.filter((s) => s.group === group).map((s) => (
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
      <SampleNotice />
    </Screen>
  );
}

const styles = StyleSheet.create({
  line: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  text: { flex: 1, gap: 2 },
});

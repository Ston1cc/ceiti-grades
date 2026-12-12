import { router } from 'expo-router';
import { useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

import { Segmented } from '@/components/segmented';
import { Average, Bar, Press, Row, SampleNotice, Screen, Section, T } from '@/components/ui';
import { UpdateRow } from '@/components/update-row';
import { usePref } from '@/components/use-pref';
import { formatAverage, overallAverage, subjectAverage, type Group } from '@/lib/averages';
import { confirmSignOut } from '@/lib/confirm';
import { planFor } from '@/lib/goals';
import { nextSlot } from '@/lib/orar';
import { useGrades, useReport } from '@/lib/store';
import { useColors } from '@/lib/theme';
import { useTimetable } from '@/lib/timetable';

const FILTERS: { label: string; group?: Group }[] = [
  { label: 'Toate' },
  { label: 'Liceu', group: 'liceu' },
  { label: 'Specialitate', group: 'spec' },
];
const DAY_NAMES = { monday: 'luni', tuesday: 'marți', wednesday: 'miercuri', thursday: 'joi', friday: 'vineri' };

export default function Home() {
  const [filter, setFilter] = useState(0);
  const colors = useColors();
  const report = useReport();
  const { mode, updatedAt, error, signOut, changes } = useGrades();
  const [target] = usePref('target', 8.5);
  const { group } = FILTERS[filter];
  // Subjects without a single mark have no average to show.
  const graded = report.subjects.filter((s) => subjectAverage(s) !== null);
  const subjects = graded.filter((s) => !group || s.group === group);
  const weakest = [...subjects]
    .sort((a, b) => (subjectAverage(a) ?? 11) - (subjectAverage(b) ?? 11))
    .slice(0, 3);
  const average = overallAverage(subjects);
  const overall = overallAverage(graded);
  const plan = planFor(report.subjects, target);
  const { excused, unexcused } = report.absences;
  const openSubject = (id: string) =>
    router.navigate({ pathname: '/grades/[subject]', params: { subject: id } });

  return (
    <Screen title="Acasă">
      <View style={styles.top}>
        <Segmented values={FILTERS.map((f) => f.label)} index={filter} onChange={setFilter} />
        <View style={styles.hero}>
          <Average value={average} />
          <T ramp="subheadline" dim>
            Semestrul {report.semester === 1 ? 'I' : 'II'}, {subjects.length} obiecte
          </T>
        </View>
      </View>

      <NextLesson />

      {changes ? (
        <Section
          title="Noutăți"
          footer={`Găsite la ${new Date(changes.at).toLocaleDateString('ro-RO')}`}>
          {changes.subjects.map((s) => (
            <Row key={s.id} label={`Note noi la ${s.name}`} onPress={() => openSubject(s.id)}>
              <View style={styles.line}>
                <T style={styles.grow}>{s.name}</T>
                <T number ramp="headline" style={{ color: colors.tint }}>
                  {[...s.marks.map((m) => `+${m}`), s.exam !== undefined ? `examen ${s.exam}` : '']
                    .filter(Boolean)
                    .join('  ')}
                </T>
              </View>
            </Row>
          ))}
          {changes.unexcused + changes.excused > 0 ? (
            <Row>
              <View style={styles.line}>
                <T style={styles.grow}>Absențe noi</T>
                <T number ramp="headline">
                  {changes.unexcused + changes.excused}
                </T>
              </View>
            </Row>
          ) : null}
        </Section>
      ) : null}

      <Section title="Obiectiv">
        <Row label="Deschide planul" onPress={() => router.navigate('/whatif')}>
          <View style={styles.line}>
            <T style={styles.grow}>Media {formatAverage(target)}</T>
            <T number dim>
              acum {formatAverage(overall)}
            </T>
          </View>
          <Bar value={overall} />
          <T ramp="footnote" dim>
            {plan.total === 0
              ? 'Ai atins obiectivul.'
              : plan.reached
                ? `Îți mai trebuie ${plan.total} note de 10.`
                : 'Obiectiv prea sus pentru semestrul acesta.'}
          </T>
        </Row>
      </Section>

      <Section title="De lucrat">
        {weakest.map((s) => (
          <Row
            key={s.id}
            label={`${s.name}, media ${formatAverage(subjectAverage(s))}`}
            onPress={() => openSubject(s.id)}>
            <View style={styles.line}>
              <T style={styles.grow}>{s.name}</T>
              <T number ramp="headline">
                {formatAverage(subjectAverage(s))}
              </T>
            </View>
            <Bar value={subjectAverage(s)} />
          </Row>
        ))}
        <Row label="Toate notele" onPress={() => router.navigate('/grades')}>
          <T style={{ color: colors.tint }}>Toate notele</T>
        </Row>
      </Section>

      <Section title="Absențe">
        <Row>
          <T style={styles.grow}>Nemotivate</T>
          <T number ramp="headline">
            {unexcused}
          </T>
        </Row>
        <Row>
          <T style={styles.grow}>Motivate</T>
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
        {mode === 'live' ? <UpdateRow /> : null}
        <Row
          label={Platform.OS === 'web' ? 'Șterge notele' : 'Deconectează'}
          onPress={() => (mode === 'sample' ? signOut() : confirmSignOut(signOut))}>
          <T style={{ color: colors.tint }}>
            {mode === 'sample'
              ? 'Folosește notele tale'
              : Platform.OS === 'web'
                ? 'Șterge notele'
                : 'Deconectează'}
          </T>
        </Row>
      </Section>

      <SampleNotice />
    </Screen>
  );
}

/** The lesson happening or coming up, from the chosen group's timetable. */
function NextLesson() {
  const colors = useColors();
  const { week, subgroup, group } = useTimetable();
  const next = week ? nextSlot(week, subgroup, new Date()) : null;
  const lessons = next?.slot.lessons.filter((l) => !l.cancelled) ?? [];
  return (
    <Press
      accessibilityLabel="Deschide orarul"
      onPress={() => router.navigate('/orar')}
      style={[styles.next, { backgroundColor: colors.solid }]}>
      {next ? (
        <>
          <T ramp="footnote" style={styles.onTint}>
            {next.now ? 'Acum' : next.today ? 'Urmează azi' : `Urmează ${DAY_NAMES[next.day]}`},{' '}
            {next.slot.start} - {next.slot.end}
          </T>
          {lessons.map((l, i) => (
            <View key={i}>
              <T ramp="title2" style={styles.onTint}>
                {l.subject}
              </T>
              <T ramp="subheadline" style={styles.onTint}>
                {[l.room && `sala ${l.room}`, l.teacher, l.subgroup].filter(Boolean).join(' · ')}
              </T>
            </View>
          ))}
        </>
      ) : (
        <>
          <T ramp="headline" style={styles.onTint}>
            Orar
          </T>
          <T ramp="subheadline" style={styles.onTint}>
            {group ? 'Nu mai ai lecții săptămâna aceasta.' : 'Alege grupa ca să vezi lecțiile.'}
          </T>
        </>
      )}
    </Press>
  );
}

const styles = StyleSheet.create({
  top: { gap: 20 },
  hero: { alignItems: 'center' },
  line: { flex: 1, flexDirection: 'row', gap: 12, alignItems: 'baseline' },
  grow: { flex: 1 },
  next: { padding: 20, gap: 8, borderRadius: 22, borderCurve: 'continuous' },
  onTint: { color: '#FFFFFF' },
});

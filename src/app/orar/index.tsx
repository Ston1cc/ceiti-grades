import { useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { Segmented } from '@/components/segmented';
import { Press, Row, Screen, Section, T } from '@/components/ui';
import { DAYS, forSubgroup, isoDate, type Lesson } from '@/lib/orar';
import { useColors } from '@/lib/theme';
import { useTimetable } from '@/lib/timetable';

const SHORT = ['Lu', 'Ma', 'Mi', 'Jo', 'Vi'];

export default function Orar() {
  const colors = useColors();
  const { week, group, subgroup, loading, error, reload, setSubgroup } = useTimetable();
  const [picking, setPicking] = useState(false);
  const today = new Date().getDay();
  const [day, setDay] = useState(today >= 1 && today <= 5 ? today - 1 : 0);

  if (picking || (!group && !loading)) return <GroupPicker done={() => setPicking(false)} />;

  const all = week?.days[DAYS[day]] ?? [];
  const subgroups = [
    ...new Set(
      Object.values(week?.days ?? {}).flatMap((slots) =>
        slots.flatMap((s) => s.lessons.map((l) => l.subgroup).filter(Boolean)),
      ),
    ),
  ].sort();
  const slots = forSubgroup(all, subgroup);
  const monday = week ? new Date(`${week.weekOf}T12:00:00`) : null;
  const date = monday && new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + day);
  const now = new Date();
  const time = now.toTimeString().slice(0, 5);

  return (
    <Screen title="Orar">
      <Segmented values={SHORT} index={day} onChange={setDay} />

      {date && week ? (
        <T ramp="subheadline" dim style={styles.caption}>
          {date.toLocaleDateString('ro-RO', { weekday: 'long', day: 'numeric', month: 'long' })},
          săptămâna {week.parity === 'even' ? 'pară' : 'impară'}
        </T>
      ) : null}

      {!week && loading ? <ActivityIndicator accessibilityLabel="Se încarcă orarul" /> : null}
      {error ? (
        <Section footer={week ? 'Arăt orarul salvat.' : undefined}>
          <Row label="Încearcă din nou" onPress={reload}>
            <T style={{ color: colors.tint }}>Nu am putut actualiza orarul. Încearcă din nou.</T>
          </Row>
        </Section>
      ) : null}

      {week && !slots.length ? <T dim style={styles.caption}>Nicio lecție în această zi.</T> : null}
      <View style={styles.slots}>
        {slots.map((slot) => {
          const live = date && isoDate(date) === isoDate(now) && slot.start <= time && slot.end > time;
          return (
            <View key={slot.period} style={[styles.slot, { backgroundColor: live ? colors.solid : colors.card }]}>
              <View style={styles.time}>
                <T number ramp="headline" style={live && styles.onTint}>
                  {slot.start}
                </T>
                <T number ramp="footnote" dim={!live} style={live && styles.onTint}>
                  {slot.end}
                </T>
              </View>
              <View style={styles.lessons}>
                {slot.lessons.map((l, i) => (
                  <LessonLine key={i} lesson={l} live={!!live} />
                ))}
              </View>
            </View>
          );
        })}
      </View>

      {subgroups.length ? (
        <View style={styles.choice}>
          <T ramp="headline">Subgrupa</T>
          <Segmented
            values={['Toate', ...subgroups]}
            index={subgroups.indexOf(subgroup) + 1}
            onChange={(i) => setSubgroup(i === 0 ? '' : subgroups[i - 1])}
          />
        </View>
      ) : null}

      <Section>
        <Row label="Schimbă grupa" onPress={() => setPicking(true)}>
          <T style={{ color: colors.tint }}>Grupa {group?.name ?? ''}, schimbă</T>
        </Row>
      </Section>
    </Screen>
  );
}

function LessonLine({ lesson, live }: { lesson: Lesson; live: boolean }) {
  const white = live && styles.onTint;
  return (
    <View style={lesson.cancelled && styles.cancelled}>
      <T ramp="headline" style={[white, lesson.cancelled && styles.struck]}>
        {lesson.subject}
      </T>
      <T ramp="subheadline" dim={!live} style={white}>
        {[lesson.room && `sala ${lesson.room}`, lesson.teacher, lesson.subgroup]
          .filter(Boolean)
          .join(' · ')}
      </T>
      {lesson.cancelled ? (
        <T ramp="footnote" style={white}>
          Anulată
        </T>
      ) : lesson.instead ? (
        <T ramp="footnote" style={white}>
          Înlocuiește {lesson.instead}
        </T>
      ) : lesson.added ? (
        <T ramp="footnote" style={white}>
          Adăugată
        </T>
      ) : null}
    </View>
  );
}

function GroupPicker({ done }: { done: () => void }) {
  const colors = useColors();
  const { groups, group, choose, loading } = useTimetable();
  return (
    <Screen title="Orar">
      <T ramp="title2">Alege grupa</T>
      {!groups.length ? (
        <T dim>{loading ? 'Se încarcă' : 'Nu am putut lua lista de grupe. Verifică internetul.'}</T>
      ) : null}
      <View style={styles.groups}>
        {groups.map((g) => {
          const on = g.id === group?.id;
          return (
            <Press
              key={g.id}
              accessibilityState={{ selected: on }}
              onPress={() => {
                choose(g);
                done();
              }}
              style={[styles.group, { backgroundColor: on ? colors.solid : colors.card }]}>
              <T ramp="subheadline" style={on && styles.onTint}>
                {g.name}
              </T>
            </Press>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  caption: { paddingHorizontal: 16 },
  slots: { gap: 10 },
  slot: { flexDirection: 'row', gap: 16, padding: 16, borderRadius: 18, borderCurve: 'continuous' },
  time: { width: 52, gap: 2 },
  lessons: { flex: 1, gap: 12 },
  onTint: { color: '#FFFFFF' },
  cancelled: { opacity: 0.6 },
  struck: { textDecorationLine: 'line-through' },
  choice: { gap: 8 },
  groups: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  group: { minHeight: 44, minWidth: 92, paddingHorizontal: 12, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
});

import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Average, Press, Row, Section, T } from '@/components/ui';
import { usePref } from '@/components/use-pref';
import { formatAverage, overallAverage, subjectAverage, tensNeeded } from '@/lib/averages';
import { planFor } from '@/lib/goals';
import { useReport } from '@/lib/store';
import { useColors } from '@/lib/theme';

export function Goal() {
  const colors = useColors();
  const { subjects } = useReport();
  const [target, setTarget] = usePref('target', 8.5);
  const now = overallAverage(subjects);
  const plan = planFor(subjects, target);
  const step = (by: number) => setTarget(Math.min(10, Math.max(5, target + by)));

  return (
    <>
      <View style={styles.hero}>
        <T ramp="subheadline" dim>
          Vreau media
        </T>
        <View style={styles.stepper}>
          <Step label="Scade obiectivul" sign="−" onPress={() => step(-0.25)} />
          <View style={styles.value}>
            <Average value={target} size={60} />
          </View>
          <Step label="Crește obiectivul" sign="+" onPress={() => step(0.25)} />
        </View>
        <T ramp="subheadline" dim number>
          acum {formatAverage(now)}
        </T>
      </View>

      <Section
        title="Cel mai scurt drum"
        footer={
          plan.total && plan.reached
            ? `Cu aceste note ajungi la ${formatAverage(plan.result)}. Examenele nesusținute nu sunt incluse.`
            : undefined
        }>
        {plan.total === 0 ? (
          <Row>
            <T>Ai atins deja media aceasta.</T>
          </Row>
        ) : !plan.reached ? (
          <Row>
            <T>Nu se poate ajunge aici doar cu note noi. Alege o medie mai mică.</T>
          </Row>
        ) : (
          plan.steps.map((s) => (
            <Row
              key={s.id}
              label={`${s.name}: ${s.tens} note de 10`}
              onPress={() => router.navigate({ pathname: '/whatif', params: { subject: s.id } })}>
              <View style={styles.line}>
                <T style={styles.grow}>{s.name}</T>
                <T number ramp="headline" style={{ color: colors.tint }}>
                  {s.tens} × 10
                </T>
              </View>
            </Row>
          ))
        )}
      </Section>

      <Section title="Următorul prag pe obiect">
        {subjects
          .filter((s) => s.marks.length && (subjectAverage(s) ?? 10) < 10)
          .map((s) => {
            const next = Math.min(10, Math.floor(subjectAverage(s)!) + 1);
            const tens = tensNeeded(s, next);
            return (
              <Row key={s.id}>
                <T style={styles.grow}>{s.name}</T>
                <T number dim>
                  {tens === null ? 'prea departe' : `${tens} × 10 → ${next}`}
                </T>
              </Row>
            );
          })}
      </Section>
    </>
  );
}

function Step({ label, sign, onPress }: { label: string; sign: string; onPress: () => void }) {
  const colors = useColors();
  return (
    <Press accessibilityLabel={label} onPress={onPress} style={[styles.round, { backgroundColor: colors.card }]}>
      <T ramp="title2" style={{ color: colors.tint }}>
        {sign}
      </T>
    </Press>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 4 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  round: { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  value: { minWidth: 160, alignItems: 'center' },
  line: { flexDirection: 'row', gap: 12, alignItems: 'baseline' },
  grow: { flex: 1 },
});

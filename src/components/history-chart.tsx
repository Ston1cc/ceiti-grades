import { StyleSheet, View } from 'react-native';

import { useGlide } from '@/components/motion';
import { T } from '@/components/ui';
import type { SemesterPoint } from '@/lib/history';
import { useColors } from '@/lib/theme';

const HEIGHT = 140;
const roman = ['I', 'II', 'III', 'IV'];

export const semesterName = (p: SemesterPoint) => `Anul ${roman[p.year - 1]}, sem. ${p.semester}`;

/** One series on a true 0 to 10 scale, so small differences look small. */
export function HistoryChart({ points }: { points: SemesterPoint[] }) {
  return (
    <View style={styles.chart}>
      {points.map((p) => (
        <Column key={`${p.year}-${p.semester}`} point={p} />
      ))}
    </View>
  );
}

function Column({ point }: { point: SemesterPoint }) {
  const colors = useColors();
  const value = useGlide(point.value, 700);
  return (
    <View
      accessible
      accessibilityLabel={`${semesterName(point)}: ${point.value.toFixed(2)}`}
      style={styles.column}>
      <T ramp="footnote" number>
        {point.value.toFixed(2)}
      </T>
      <View style={styles.plot}>
        <View
          style={[
            styles.bar,
            { height: (value / 10) * HEIGHT, backgroundColor: colors.tint },
            point.current && styles.current,
          ]}
        />
      </View>
      <T ramp="footnote" dim>
        {point.current ? 'acum' : `${roman[point.year - 1]}·${point.semester}`}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  chart: { flexDirection: 'row', gap: 2, paddingHorizontal: 8, paddingVertical: 16 },
  column: { flex: 1, alignItems: 'center', gap: 6 },
  plot: { height: HEIGHT, justifyContent: 'flex-end' },
  bar: { width: 22, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  current: { opacity: 0.55 },
});

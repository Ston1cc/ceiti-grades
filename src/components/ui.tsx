import { SymbolView } from 'expo-symbols';
import { Children, type ReactNode } from 'react';
import {
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextProps,
  type TextStyle,
} from 'react-native';

import { useGrades } from '@/lib/store';
import { useColors } from '@/lib/theme';

const ramps = {
  title2: { fontSize: 22, fontWeight: '700' },
  headline: { fontSize: 17, fontWeight: '600' },
  body: { fontSize: 17 },
  subheadline: { fontSize: 15 },
  footnote: { fontSize: 13 },
} satisfies Record<string, TextStyle>;

export const rounded = Platform.select({ ios: 'ui-rounded', default: undefined });

export function T({
  ramp = 'body',
  dim,
  number,
  style,
  ...props
}: TextProps & { ramp?: keyof typeof ramps; dim?: boolean; number?: boolean }) {
  const colors = useColors();
  return (
    <Text
      dynamicTypeRamp={ramp}
      style={[
        ramps[ramp],
        { color: dim ? colors.secondary : colors.label },
        number && { fontFamily: rounded, fontVariant: ['tabular-nums'] },
        style,
      ]}
      {...props}
    />
  );
}

export function Screen({ children }: { children: ReactNode }) {
  const colors = useColors();
  const { mode, refreshing, refresh } = useGrades();
  return (
    <ScrollView
      refreshControl={
        mode === 'live' ? (
          <RefreshControl refreshing={refreshing} onRefresh={refresh} />
        ) : undefined
      }
      contentInsetAdjustmentBehavior="automatic"
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={styles.screen}>
      {children}
    </ScrollView>
  );
}

/** Inset grouped list section, hairlines between rows. */
export function Section({
  title,
  footer,
  children,
}: {
  title?: string;
  footer?: string;
  children: ReactNode;
}) {
  const colors = useColors();
  return (
    <View style={styles.section}>
      {title ? (
        <T ramp="title2" accessibilityRole="header" style={styles.inset}>
          {title}
        </T>
      ) : null}
      <View style={[styles.card, { backgroundColor: colors.card }]}>
        {Children.toArray(children).map((child, i) => (
          <View key={i}>
            {i > 0 ? <View style={[styles.hairline, { backgroundColor: colors.separator }]} /> : null}
            {child}
          </View>
        ))}
      </View>
      {footer ? (
        <T ramp="footnote" dim style={styles.inset}>
          {footer}
        </T>
      ) : null}
    </View>
  );
}

export function Row({
  children,
  onPress,
  label,
}: {
  children: ReactNode;
  onPress?: () => void;
  label?: string;
}) {
  const colors = useColors();
  if (!onPress) return <View style={styles.row}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.fill }]}>
      <View style={styles.grow}>{children}</View>
      <SymbolView
        name={{ ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }}
        size={14}
        weight="semibold"
        tintColor={colors.secondary}
      />
    </Pressable>
  );
}

/** A 0 to 10 scale. Orange marks anything under 7. */
export function Bar({ value }: { value: number | null }) {
  const colors = useColors();
  return (
    <View style={[styles.track, { backgroundColor: colors.fill }]}>
      <View
        style={[
          styles.fill,
          {
            width: `${(value ?? 0) * 10}%`,
            backgroundColor: value !== null && value < 7 ? colors.warn : colors.tint,
          },
        ]}
      />
    </View>
  );
}

export function SampleNotice() {
  if (useGrades().mode !== 'sample') return null;
  return (
    <T ramp="footnote" dim style={styles.inset}>
      Date de exemplu, nu sunt notele tale.
    </T>
  );
}

const styles = StyleSheet.create({
  screen: { padding: 16, paddingBottom: 40, gap: 28, width: '100%', maxWidth: 640, alignSelf: 'center' },
  section: { gap: 8 },
  inset: { paddingHorizontal: 16 },
  card: { borderRadius: 22, borderCurve: 'continuous', overflow: 'hidden' },
  hairline: { height: StyleSheet.hairlineWidth, marginLeft: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 16, paddingVertical: 12 },
  grow: { flex: 1, gap: 8 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
});

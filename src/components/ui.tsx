import { SymbolView } from 'expo-symbols';
import { Children, useRef, type ReactNode } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type PressableProps,
  type StyleProp,
  type TextProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useGlide, useReduceMotion } from '@/components/motion';
import { useGrades } from '@/lib/store';
import { useColors } from '@/lib/theme';

const ramps = {
  largeTitle: { fontSize: 34, fontWeight: '700' },
  title2: { fontSize: 22, fontWeight: '700' },
  headline: { fontSize: 17, fontWeight: '600' },
  body: { fontSize: 17 },
  subheadline: { fontSize: 15 },
  footnote: { fontSize: 13 },
} satisfies Record<string, TextStyle>;

export const rounded = Platform.select({ ios: 'ui-rounded', default: undefined });
export const TAB_BAR = 62;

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

/** A top-level screen. The web draws its own large title; iOS uses the system one. */
export function Screen({ title, children }: { title?: string; children: ReactNode }) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { mode, refreshing, refresh } = useGrades();
  const web = Platform.OS === 'web';
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={
        mode === 'live' ? (
          <RefreshControl refreshing={refreshing} onRefresh={refresh} />
        ) : undefined
      }
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.screen,
        web && { paddingBottom: TAB_BAR + insets.bottom + 32 },
        web && title ? { paddingTop: insets.top + 24 } : null,
      ]}>
      {web && title ? (
        <T ramp="largeTitle" accessibilityRole="header" style={styles.pageTitle}>
          {title}
        </T>
      ) : null}
      {children}
    </ScrollView>
  );
}

/** Shrinks a little while held. */
export function Press({
  style,
  children,
  ...props
}: Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  const reduce = useReduceMotion();
  const scale = useRef(new Animated.Value(1)).current;
  const to = (value: number) =>
    Animated.spring(scale, { toValue: value, speed: 40, bounciness: 4, useNativeDriver: true }).start();
  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      onPressIn={() => !reduce && to(0.96)}
      onPressOut={() => to(1)}>
      <Animated.View style={[style, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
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

/** A 0 to 10 scale that grows into place. Orange marks anything under 7. */
export function Bar({ value }: { value: number | null }) {
  const colors = useColors();
  const width = useGlide(value ?? 0, 700);
  return (
    <View style={[styles.track, { backgroundColor: colors.fill }]}>
      <View
        style={[
          styles.fill,
          {
            width: `${width * 10}%`,
            backgroundColor: value !== null && value < 7 ? colors.warn : colors.tint,
          },
        ]}
      />
    </View>
  );
}

export function Average({ value, size = 76 }: { value: number | null; size?: number }) {
  const shown = useGlide(value ?? 0);
  return (
    <T
      number
      accessibilityLabel={value === null ? 'fără medie' : value.toFixed(2)}
      maxFontSizeMultiplier={1.3}
      style={{ fontSize: size, fontWeight: '700' }}>
      {value === null ? '-' : shown.toFixed(2)}
    </T>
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
  pageTitle: { paddingHorizontal: 4, marginBottom: -12 },
  section: { gap: 8 },
  inset: { paddingHorizontal: 16 },
  card: { borderRadius: 22, borderCurve: 'continuous', overflow: 'hidden' },
  hairline: { height: StyleSheet.hairlineWidth, marginLeft: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingHorizontal: 16, paddingVertical: 12 },
  grow: { flex: 1, gap: 8 },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
});

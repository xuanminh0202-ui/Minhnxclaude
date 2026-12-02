import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { radius, space, usePalette } from '../theme';

export function tap() {
  if (Platform.OS !== 'web') Haptics.selectionAsync().catch(() => {});
}

export function Screen({ children, scroll = true }: { children: ReactNode; scroll?: boolean }) {
  const c = usePalette();
  const body = <View style={{ padding: space(5), gap: space(4) }}>{children}</View>;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }} edges={['top', 'left', 'right']}>
      {scroll ? <ScrollView contentContainerStyle={{ paddingBottom: space(10) }}>{body}</ScrollView> : body}
    </SafeAreaView>
  );
}

export function H1({ children }: { children: ReactNode }) {
  const c = usePalette();
  return <Text style={{ fontSize: 28, fontWeight: '700', color: c.text }}>{children}</Text>;
}

export function H2({ children }: { children: ReactNode }) {
  const c = usePalette();
  return <Text style={{ fontSize: 18, fontWeight: '600', color: c.text }}>{children}</Text>;
}

export function P({ children, muted, center }: { children: ReactNode; muted?: boolean; center?: boolean }) {
  const c = usePalette();
  return (
    <Text style={{ fontSize: 15, lineHeight: 22, color: muted ? c.muted : c.text, textAlign: center ? 'center' : 'left' }}>
      {children}
    </Text>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = usePalette();
  return (
    <View
      style={[
        { backgroundColor: c.card, borderRadius: radius.lg, padding: space(4), gap: space(2), borderWidth: StyleSheet.hairlineWidth, borderColor: c.border },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function Button({
  title,
  onPress,
  kind = 'primary',
  disabled,
  accessibilityHint,
}: {
  title: string;
  onPress: () => void;
  kind?: 'primary' | 'soft' | 'ghost' | 'danger';
  disabled?: boolean;
  accessibilityHint?: string;
}) {
  const c = usePalette();
  const bg = { primary: c.primary, soft: c.primarySoft, ghost: 'transparent', danger: c.danger }[kind];
  const fg = kind === 'primary' || kind === 'danger' ? '#fff' : c.primary;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityHint={accessibilityHint}
      disabled={disabled}
      onPress={() => {
        tap();
        onPress();
      }}
      style={({ pressed }) => ({
        backgroundColor: bg,
        opacity: disabled ? 0.4 : pressed ? 0.8 : 1,
        borderRadius: radius.pill,
        paddingVertical: space(3.5),
        paddingHorizontal: space(5),
        alignItems: 'center',
        minHeight: 48,
        justifyContent: 'center',
      })}
    >
      <Text style={{ color: fg, fontSize: 16, fontWeight: '600' }}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  const c = usePalette();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={() => {
        tap();
        onPress();
      }}
      style={{
        paddingVertical: space(2.5),
        paddingHorizontal: space(4),
        borderRadius: radius.pill,
        backgroundColor: selected ? c.primary : c.card,
        borderWidth: 1,
        borderColor: selected ? c.primary : c.border,
        minHeight: 44,
        justifyContent: 'center',
      }}
    >
      <Text style={{ color: selected ? '#fff' : c.text, fontWeight: '500' }}>{label}</Text>
    </Pressable>
  );
}

export function Row({ children, gap = 2, wrap }: { children: ReactNode; gap?: number; wrap?: boolean }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap: space(gap), flexWrap: wrap ? 'wrap' : 'nowrap' }}>{children}</View>;
}

export function Progress({ value, color }: { value: number; color?: string }) {
  const c = usePalette();
  const v = Math.max(0, Math.min(1, value));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(v * 100) }}
      style={{ height: 8, borderRadius: 4, backgroundColor: c.border, overflow: 'hidden' }}
    >
      <View style={{ width: `${v * 100}%`, height: '100%', backgroundColor: color ?? c.primary }} />
    </View>
  );
}

export function Stepper({ value, onChange, step = 1, min, max, format }: {
  value: number;
  onChange: (v: number) => void;
  step?: number;
  min: number;
  max: number;
  format?: (v: number) => string;
}) {
  const c = usePalette();
  const btn = (label: string, d: number) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={d > 0 ? 'Tăng' : 'Giảm'}
      onPress={() => {
        tap();
        onChange(Math.max(min, Math.min(max, value + d)));
      }}
      style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c.primarySoft, alignItems: 'center', justifyContent: 'center' }}
    >
      <Text style={{ color: c.primary, fontSize: 22, fontWeight: '600' }}>{label}</Text>
    </Pressable>
  );
  return (
    <Row gap={3}>
      {btn('−', -step)}
      <Text style={{ minWidth: 72, textAlign: 'center', fontSize: 17, fontWeight: '600', color: c.text }}>
        {format ? format(value) : value}
      </Text>
      {btn('+', step)}
    </Row>
  );
}

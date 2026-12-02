import { router } from 'expo-router';
import { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Button, Card, Chip, H1, H2, P, Row, Screen, Stepper } from '../components/ui';
import { formatTime, fromMinutes, toMinutes } from '../lib/schedule';
import { ensurePermission, rescheduleReminders } from '../services/notifications';
import { type AppState, type Goal, useApp } from '../store/AppStore';
import { space, usePalette } from '../theme';

const GOALS: { id: Goal; label: string }[] = [
  { id: 'focus', label: '🎯 Tập trung sâu hơn' },
  { id: 'stress', label: '🌿 Bớt căng thẳng' },
  { id: 'water', label: '💧 Uống đủ nước' },
  { id: 'move', label: '🚶 Vận động nhiều hơn' },
];

/** Onboarding 3 bước, mục tiêu hoàn tất < 60 giây. */
export default function Onboarding() {
  const { state, update } = useApp();
  const c = usePalette();
  const [step, setStep] = useState(0);
  const [name, setName] = useState(state.name);
  const [goals, setGoals] = useState<Goal[]>(state.goals);
  const [start, setStart] = useState(toMinutes(state.workHours.start));
  const [end, setEnd] = useState(toMinutes(state.workHours.end));
  const [busy, setBusy] = useState(false);

  const toggle = (g: Goal) => setGoals((xs) => (xs.includes(g) ? xs.filter((x) => x !== g) : [...xs, g]));

  const finish = async (withReminders: boolean) => {
    setBusy(true);
    const next: Partial<AppState> = {
      onboarded: true,
      name: name.trim(),
      goals,
      workHours: { start: fromMinutes(start), end: fromMinutes(end) },
      reminders: state.reminders.map((r) => ({
        ...r,
        enabled:
          withReminders &&
          (r.kind === 'eyes' ||
            (r.kind === 'water' && goals.includes('water')) ||
            (r.kind === 'move' && goals.includes('move')) ||
            (r.kind === 'breathe' && goals.includes('stress')) ||
            r.enabled),
      })),
    };
    update(next);
    if (withReminders && (await ensurePermission().catch(() => false))) {
      await rescheduleReminders({ ...state, ...next } as AppState).catch(() => 0);
    }
    setBusy(false);
    router.replace('/today');
  };

  return (
    <Screen>
      <Row gap={1}>
        {[0, 1, 2].map((i) => (
          <View key={i} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: i <= step ? c.primary : c.border }} />
        ))}
      </Row>

      {step === 0 && (
        <View style={{ gap: space(4), paddingTop: space(8) }}>
          <Text style={{ fontSize: 56 }}>🌱</Text>
          <H1>Chào mừng đến với Nhịp</H1>
          <P muted>
            Người bạn đồng hành giúp bạn làm việc tập trung, nghỉ đúng lúc và giữ tinh thần nhẹ nhàng. Chỉ mất 30 giây để
            thiết lập.
          </P>
          <Card>
            <P>Bạn muốn Nhịp gọi bạn là gì?</P>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Tên của bạn (không bắt buộc)"
              placeholderTextColor={c.muted}
              autoCapitalize="words"
              returnKeyType="next"
              onSubmitEditing={() => setStep(1)}
              style={{ fontSize: 17, color: c.text, paddingVertical: space(2), borderBottomWidth: 1, borderColor: c.border }}
            />
          </Card>
          <Button title="Bắt đầu" onPress={() => setStep(1)} />
          <P muted center>
            Dữ liệu của bạn chỉ lưu trên điện thoại này.
          </P>
        </View>
      )}

      {step === 1 && (
        <View style={{ gap: space(4), paddingTop: space(4) }}>
          <H1>Bạn muốn cải thiện điều gì?</H1>
          <P muted>Chọn một hoặc nhiều. Có thể đổi sau trong Cài đặt.</P>
          <Row wrap gap={2}>
            {GOALS.map((g) => (
              <Chip key={g.id} label={g.label} selected={goals.includes(g.id)} onPress={() => toggle(g.id)} />
            ))}
          </Row>
          <Button title="Tiếp tục" onPress={() => setStep(2)} disabled={goals.length === 0} />
          <Button title="Quay lại" kind="ghost" onPress={() => setStep(0)} />
        </View>
      )}

      {step === 2 && (
        <View style={{ gap: space(4), paddingTop: space(4) }}>
          <H1>Giờ làm việc của bạn</H1>
          <P muted>Nhịp chỉ nhắc nhở trong khung giờ này, từ Thứ 2 đến Thứ 6. Ngoài giờ là thời gian của bạn.</P>
          <Card>
            <H2>Bắt đầu</H2>
            <Stepper value={start} onChange={setStart} step={30} min={0} max={1410} format={(v) => formatTime(fromMinutes(v))} />
            <H2>Kết thúc</H2>
            <Stepper value={end} onChange={setEnd} step={30} min={30} max={1440 - 30} format={(v) => formatTime(fromMinutes(v))} />
          </Card>
          <Button title={busy ? 'Đang thiết lập…' : 'Bật nhắc nhở & hoàn tất'} onPress={() => finish(true)} disabled={busy} />
          <Button title="Để sau" kind="ghost" onPress={() => finish(false)} disabled={busy} />
        </View>
      )}
    </Screen>
  );
}

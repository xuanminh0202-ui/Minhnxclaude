import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, Platform, Switch, View } from 'react-native';
import { Button, Card, Chip, H1, H2, P, Row, Screen, Stepper } from '../../components/ui';
import { formatTime, fromMinutes, toMinutes } from '../../lib/schedule';
import { ensurePermission, REMINDER_COPY, rescheduleReminders } from '../../services/notifications';
import { useApp, type ReminderKind } from '../../store/AppStore';
import { usePalette } from '../../theme';

const WEEKDAYS = [
  { v: 2, l: 'T2' },
  { v: 3, l: 'T3' },
  { v: 4, l: 'T4' },
  { v: 5, l: 'T5' },
  { v: 6, l: 'T6' },
  { v: 7, l: 'T7' },
  { v: 1, l: 'CN' },
];

export default function Settings() {
  const { state, update, resetAll } = useApp();
  const c = usePalette();
  const [status, setStatus] = useState('');
  const first = useRef(true);

  // Tự lên lịch lại khi cấu hình nhắc nhở thay đổi (debounce 800ms)
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(async () => {
      if (Platform.OS === 'web') return;
      const anyOn = state.reminders.some((r) => r.enabled);
      if (anyOn && !(await ensurePermission().catch(() => false))) {
        setStatus('⚠️ Chưa được cấp quyền thông báo. Hãy bật trong Cài đặt của điện thoại.');
        return;
      }
      const n = await rescheduleReminders(state).catch(() => -1);
      setStatus(n >= 0 ? `✓ Đã lên lịch ${n} lời nhắc` : '⚠️ Không lên lịch được');
    }, 800);
    return () => clearTimeout(t);
  }, [state.reminders, state.workHours, state.workDays]); // eslint-disable-line react-hooks/exhaustive-deps

  const setReminder = (kind: ReminderKind, patch: { enabled?: boolean; intervalMinutes?: number }) =>
    update((s) => ({ reminders: s.reminders.map((r) => (r.kind === kind ? { ...r, ...patch } : r)) }));

  return (
    <Screen>
      <H1>Cài đặt</H1>

      <Card>
        <H2>Giờ làm việc</H2>
        <P muted>Bắt đầu</P>
        <Stepper
          value={toMinutes(state.workHours.start)}
          step={30}
          min={0}
          max={1410}
          format={(v) => formatTime(fromMinutes(v))}
          onChange={(v) => update((s) => ({ workHours: { ...s.workHours, start: fromMinutes(v) } }))}
        />
        <P muted>Kết thúc</P>
        <Stepper
          value={toMinutes(state.workHours.end)}
          step={30}
          min={30}
          max={1410}
          format={(v) => formatTime(fromMinutes(v))}
          onChange={(v) => update((s) => ({ workHours: { ...s.workHours, end: fromMinutes(v) } }))}
        />
        <P muted>Ngày làm việc</P>
        <Row wrap gap={1}>
          {WEEKDAYS.map((d) => (
            <Chip
              key={d.v}
              label={d.l}
              selected={state.workDays.includes(d.v)}
              onPress={() =>
                update((s) => ({
                  workDays: s.workDays.includes(d.v) ? s.workDays.filter((x) => x !== d.v) : [...s.workDays, d.v],
                }))
              }
            />
          ))}
        </Row>
      </Card>

      <H2>Nhắc nhở</H2>
      {state.reminders.map((r) => (
        <Card key={r.kind}>
          <Row>
            <View style={{ flex: 1 }}>
              <H2>
                {REMINDER_COPY[r.kind].emoji} {REMINDER_COPY[r.kind].label}
              </H2>
            </View>
            <Switch
              accessibilityLabel={REMINDER_COPY[r.kind].label}
              value={r.enabled}
              onValueChange={(v) => setReminder(r.kind, { enabled: v })}
              trackColor={{ true: c.primary, false: c.border }}
            />
          </Row>
          {r.enabled && (
            <Row>
              <P muted>Mỗi</P>
              <Stepper
                value={r.intervalMinutes}
                step={15}
                min={15}
                max={240}
                format={(v) => `${v} phút`}
                onChange={(v) => setReminder(r.kind, { intervalMinutes: v })}
              />
            </Row>
          )}
        </Card>
      ))}
      {!!status && <P muted>{status}</P>}

      <Card>
        <H2>Quyền riêng tư</H2>
        <P muted>
          Mọi dữ liệu (phiên tập trung, nước, tâm trạng, nhịp tim) chỉ lưu trên máy này. Nhịp không thu thập, không gửi dữ liệu sức
          khỏe lên máy chủ.
        </P>
        <P muted>Nhịp là ứng dụng hỗ trợ lối sống lành mạnh, không phải thiết bị y tế.</P>
      </Card>

      <Button title="Thiết lập lại từ đầu" kind="ghost" onPress={() => router.replace('/onboarding')} />
      <Button
        title="Xóa toàn bộ dữ liệu"
        kind="danger"
        onPress={() => {
          const go = async () => {
            await resetAll();
            router.replace('/onboarding');
          };
          if (Platform.OS === 'web') go();
          else
            Alert.alert('Xóa toàn bộ dữ liệu?', 'Thao tác này không thể hoàn tác.', [
              { text: 'Hủy', style: 'cancel' },
              { text: 'Xóa', style: 'destructive', onPress: go },
            ]);
        }}
      />
      <P muted center>Nhịp v1.0.0</P>
    </Screen>
  );
}

import { useKeepAwake } from 'expo-keep-awake';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState as RNAppState, Platform, Text, TextInput, View } from 'react-native';
import { Button, Card, Chip, H1, H2, P, Progress, Row, Screen } from '../../components/ui';
import { FOCUS_PRESETS, formatClock, remainingSeconds, type FocusPreset } from '../../lib/focus';
import { cancelNotification, scheduleFocusEnd } from '../../services/notifications';
import { useApp } from '../../store/AppStore';
import { space, usePalette } from '../../theme';

type Phase = 'idle' | 'focus' | 'rest' | 'done';

function KeepAwake() {
  useKeepAwake();
  return null;
}

export default function Focus() {
  const { logSession, addBreak } = useApp();
  const c = usePalette();
  const [preset, setPreset] = useState<FocusPreset>(FOCUS_PRESETS[0]);
  const [intention, setIntention] = useState('');
  const [phase, setPhase] = useState<Phase>('idle');
  const [endAt, setEndAt] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [now, setNow] = useState(Date.now());
  const notifId = useRef<string | null>(null);

  // Đồng hồ dựa trên mốc kết thúc => chính xác kể cả khi app ở nền
  useEffect(() => {
    if (phase !== 'focus' && phase !== 'rest') return;
    const t = setInterval(() => setNow(Date.now()), 250);
    const sub = RNAppState.addEventListener('change', () => setNow(Date.now()));
    return () => {
      clearInterval(t);
      sub.remove();
    };
  }, [phase]);

  const left = remainingSeconds(endAt, now);
  const total = (phase === 'rest' ? preset.rest : preset.focus) * 60;

  useEffect(() => {
    if ((phase === 'focus' || phase === 'rest') && left <= 0) {
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      if (phase === 'focus') {
        logSession({ id: String(startedAt), startedAt, minutes: preset.focus, completed: true, intention: intention.trim() || undefined });
        setPhase('done');
      } else {
        addBreak();
        setPhase('idle');
      }
    }
  }, [left, phase]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = async (kind: 'focus' | 'rest') => {
    const minutes = kind === 'focus' ? preset.focus : preset.rest;
    const t0 = Date.now();
    setStartedAt(t0);
    setEndAt(t0 + minutes * 60_000);
    setNow(t0);
    setPhase(kind);
    notifId.current = await scheduleFocusEnd(
      minutes * 60,
      kind === 'focus' ? 'Hoàn thành phiên tập trung 🎉' : 'Hết giờ nghỉ ⏰',
      kind === 'focus' ? `Tuyệt vời! Giờ hãy nghỉ ${preset.rest} phút, đứng dậy và uống nước.` : 'Sẵn sàng cho phiên tiếp theo chưa?',
    ).catch(() => null);
  };

  const stop = async () => {
    await cancelNotification(notifId.current);
    if (phase === 'focus') {
      const minutes = Math.floor((Date.now() - startedAt) / 60_000);
      if (minutes >= 5) logSession({ id: String(startedAt), startedAt, minutes, completed: false, intention: intention.trim() || undefined });
    }
    setPhase('idle');
  };

  if (phase === 'focus' || phase === 'rest') {
    return (
      <Screen scroll={false}>
        <KeepAwake />
        <View style={{ alignItems: 'center', gap: space(6), paddingTop: space(16) }}>
          <P muted>{phase === 'focus' ? (intention ? `Đang làm: ${intention}` : 'Đang tập trung') : 'Nghỉ ngơi — rời màn hình nhé'}</P>
          <Text
            accessibilityRole="timer"
            accessibilityLabel={`Còn ${Math.ceil(left / 60)} phút`}
            style={{ fontSize: 76, fontWeight: '200', color: phase === 'focus' ? c.primary : c.accent, fontVariant: ['tabular-nums'] }}
          >
            {formatClock(left)}
          </Text>
          <View style={{ alignSelf: 'stretch' }}>
            <Progress value={1 - left / total} color={phase === 'focus' ? c.primary : c.accent} />
          </View>
          {phase === 'focus' && <P muted center>Mẹo: bật chế độ Không làm phiền và úp điện thoại xuống.</P>}
          <View style={{ alignSelf: 'stretch' }}>
            <Button title={phase === 'focus' ? 'Dừng phiên' : 'Bỏ qua nghỉ'} kind="ghost" onPress={stop} />
          </View>
        </View>
      </Screen>
    );
  }

  if (phase === 'done') {
    return (
      <Screen>
        <View style={{ alignItems: 'center', gap: space(3), paddingTop: space(12) }}>
          <Text style={{ fontSize: 64 }}>🎉</Text>
          <H1>Xong {preset.focus} phút!</H1>
          <P muted center>Bộ não cần nghỉ để ghi nhớ và phục hồi. Đứng dậy, uống nước, nhìn ra xa.</P>
        </View>
        <Button title={`Nghỉ ${preset.rest} phút`} onPress={() => start('rest')} />
        <Button title="Thở thư giãn 1 phút" kind="soft" onPress={() => { setPhase('idle'); router.navigate('/breathe'); }} />
        <Button title="Đo nhịp tim" kind="ghost" onPress={() => { setPhase('idle'); router.push('/heart'); }} />
      </Screen>
    );
  }

  return (
    <Screen>
      <H1>Phiên tập trung</H1>
      <P muted>Chọn nhịp làm việc phù hợp với loại công việc.</P>
      <Row wrap gap={2}>
        {FOCUS_PRESETS.map((p) => (
          <Chip key={p.id} label={`${p.name} · ${p.focus}/${p.rest}`} selected={p.id === preset.id} onPress={() => setPreset(p)} />
        ))}
      </Row>
      <P muted>{preset.hint}</P>
      <Card>
        <H2>Bạn sẽ làm gì trong phiên này?</H2>
        <TextInput
          value={intention}
          onChangeText={setIntention}
          placeholder="VD: Viết báo cáo tuần"
          placeholderTextColor={c.muted}
          maxLength={80}
          style={{ fontSize: 16, color: c.text, paddingVertical: space(2), borderBottomWidth: 1, borderColor: c.border }}
        />
        <P muted>Ghi rõ 1 việc duy nhất giúp bạn tập trung tốt hơn.</P>
      </Card>
      <Button title={`Bắt đầu ${preset.focus} phút`} onPress={() => start('focus')} />
    </Screen>
  );
}

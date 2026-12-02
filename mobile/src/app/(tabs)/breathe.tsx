import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, Text, View } from 'react-native';
import { Button, Card, Chip, H1, H2, P, Row, Screen } from '../../components/ui';
import { BREATH_PATTERNS, cyclesForDuration, PHASE_LABEL, phaseAt, type BreathPattern } from '../../lib/breathing';
import { useApp } from '../../store/AppStore';
import { space, usePalette } from '../../theme';

const MIN_SCALE = 0.55;

function KeepAwake() {
  useKeepAwake();
  return null;
}

export default function Breathe() {
  const { addBreak } = useApp();
  const c = usePalette();
  const [pattern, setPattern] = useState<BreathPattern>(BREATH_PATTERNS[0]);
  const [minutes, setMinutes] = useState(2);
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [reduceMotion, setReduceMotion] = useState(false);
  const scale = useRef(new Animated.Value(MIN_SCALE)).current;
  const startRef = useRef(0);
  const lastPhase = useRef(-1);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(setReduceMotion).catch(() => {});
  }, []);

  const totalCycles = cyclesForDuration(pattern, minutes);
  const info = phaseAt(pattern, elapsed);
  const current = pattern.phases[info.index];
  const finished = running && info.cycle >= totalCycles;

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setElapsed((Date.now() - startRef.current) / 1000), 100);
    return () => clearInterval(t);
  }, [running]);

  // Chạy animation mỗi khi chuyển pha
  useEffect(() => {
    if (!running || finished) return;
    const key = info.cycle * 10 + info.index;
    if (key === lastPhase.current) return;
    lastPhase.current = key;
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    const target = current.kind === 'inhale' ? 1 : current.kind === 'exhale' ? MIN_SCALE : null;
    if (target !== null && !reduceMotion) {
      Animated.timing(scale, {
        toValue: target,
        duration: current.seconds * 1000,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      }).start();
    }
  }, [info.index, info.cycle, running, finished]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (finished) {
      setRunning(false);
      addBreak();
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  }, [finished]); // eslint-disable-line react-hooks/exhaustive-deps

  const start = () => {
    startRef.current = Date.now();
    lastPhase.current = -1;
    scale.setValue(MIN_SCALE);
    setElapsed(0);
    setRunning(true);
  };

  if (running) {
    return (
      <Screen scroll={false}>
        <KeepAwake />
        <View style={{ alignItems: 'center', gap: space(8), paddingTop: space(12) }}>
          <P muted>
            Vòng {Math.min(info.cycle + 1, totalCycles)} / {totalCycles}
          </P>
          <View style={{ width: 260, height: 260, alignItems: 'center', justifyContent: 'center' }}>
            <Animated.View
              style={{
                position: 'absolute',
                width: 260,
                height: 260,
                borderRadius: 130,
                backgroundColor: c.primarySoft,
                transform: [{ scale }],
              }}
            />
            <Text accessibilityLiveRegion="polite" style={{ fontSize: 26, fontWeight: '600', color: c.primary }}>
              {PHASE_LABEL[current.kind]}
            </Text>
            <Text style={{ fontSize: 18, color: c.muted }}>{Math.ceil(info.remaining)}</Text>
          </View>
          <P muted center>Thả lỏng vai, thở bằng mũi, để bụng phồng lên khi hít vào.</P>
          <View style={{ alignSelf: 'stretch' }}>
            <Button title="Dừng" kind="ghost" onPress={() => setRunning(false)} />
          </View>
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <H1>Thở thư giãn</H1>
      <P muted>Vài phút thở chậm giúp hạ nhịp tim và giảm căng thẳng rõ rệt.</P>
      {BREATH_PATTERNS.map((p) => (
        <Card key={p.id} style={p.id === pattern.id ? { borderColor: c.primary, borderWidth: 2 } : undefined}>
          <Row>
            <View style={{ flex: 1 }}>
              <H2>{p.name}</H2>
              <P muted>{p.purpose}</P>
            </View>
            <Chip label={p.id === pattern.id ? 'Đã chọn' : 'Chọn'} selected={p.id === pattern.id} onPress={() => setPattern(p)} />
          </Row>
        </Card>
      ))}
      <Row gap={2}>
        {[1, 2, 5].map((m) => (
          <Chip key={m} label={`${m} phút`} selected={m === minutes} onPress={() => setMinutes(m)} />
        ))}
      </Row>
      <Button title="Bắt đầu thở" onPress={start} />
    </Screen>
  );
}

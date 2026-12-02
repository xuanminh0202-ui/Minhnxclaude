import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { Button, Card, Chip, H1, P, Row, Screen } from '../components/ui';
import { classifyRestingBpm, computeBpmFromTaps, HEART_ZONE_TEXT, type BpmResult } from '../lib/heartRate';
import { type HeartReading, useApp } from '../store/AppStore';
import { radius, space, usePalette } from '../theme';

const DURATION = 15;

export default function Heart() {
  const { logHeart } = useApp();
  const c = usePalette();
  const [taps, setTaps] = useState<number[]>([]);
  const [startAt, setStartAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [result, setResult] = useState<BpmResult | null>(null);
  const [context, setContext] = useState<HeartReading['context']>('rest');
  const tapsRef = useRef<number[]>([]);

  useEffect(() => {
    if (startAt === null) return;
    const t = setInterval(() => {
      const n = Date.now();
      setNow(n);
      if (n - startAt >= DURATION * 1000) {
        clearInterval(t);
        setResult(computeBpmFromTaps(tapsRef.current));
        setStartAt(null);
      }
    }, 100);
    return () => clearInterval(t);
  }, [startAt]);

  const onTap = () => {
    const n = Date.now();
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    if (startAt === null) {
      tapsRef.current = [n];
      setTaps([n]);
      setResult(null);
      setStartAt(n);
      setNow(n);
      return;
    }
    tapsRef.current = [...tapsRef.current, n];
    setTaps(tapsRef.current);
  };

  const left = startAt === null ? DURATION : Math.max(0, DURATION - (now - startAt) / 1000);
  const live = computeBpmFromTaps(taps);

  if (result) {
    const zone = result.bpm ? classifyRestingBpm(result.bpm) : null;
    return (
      <Screen>
        {result.bpm && zone ? (
          <>
            <View style={{ alignItems: 'center', gap: space(2), paddingTop: space(6) }}>
              <Text style={{ fontSize: 72, fontWeight: '700', color: c.primary }}>{result.bpm}</Text>
              <P muted>nhịp/phút · {HEART_ZONE_TEXT[zone].label}</P>
              {result.quality !== 'good' && <P muted center>Độ tin cậy: {result.quality === 'fair' ? 'trung bình' : 'thấp'} — thử đo lại khi ngồi yên.</P>}
            </View>
            <Card>
              <P>{HEART_ZONE_TEXT[zone].advice}</P>
            </Card>
            <P muted>Bạn vừa làm gì trước khi đo?</P>
            <Row wrap gap={2}>
              <Chip label="Đang nghỉ" selected={context === 'rest'} onPress={() => setContext('rest')} />
              <Chip label="Sau phiên tập trung" selected={context === 'after-focus'} onPress={() => setContext('after-focus')} />
              <Chip label="Sau khi thở" selected={context === 'after-breathe'} onPress={() => setContext('after-breathe')} />
            </Row>
            <Button
              title="Lưu kết quả"
              onPress={() => {
                logHeart({ at: Date.now(), bpm: result.bpm!, context });
                router.back();
              }}
            />
          </>
        ) : (
          <Card>
            <P>Chưa đủ nhịp chạm hợp lệ để tính. Hãy chạm đều theo từng nhịp mạch, ít nhất 10 lần trong 15 giây.</P>
          </Card>
        )}
        <Button title="Đo lại" kind="ghost" onPress={() => setResult(null)} />
        <P muted center>Kết quả chỉ mang tính tham khảo, không thay thế thiết bị y tế.</P>
      </Screen>
    );
  }

  return (
    <Screen>
      <H1>Chạm theo nhịp mạch</H1>
      <P muted>
        Đặt 2 ngón tay lên cổ tay (phía ngón cái) hoặc bên cổ. Mỗi khi cảm nhận một nhịp đập, chạm vào vòng tròn. Đo trong{' '}
        {DURATION} giây.
      </P>
      <View style={{ alignItems: 'center', paddingVertical: space(6) }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Chạm theo mỗi nhịp đập"
          onPressIn={onTap}
          onPress={() => {}} // cần có onPress để Pressable nhận sự kiện trên mọi nền tảng
          style={({ pressed }) => ({
            width: 220,
            height: 220,
            borderRadius: radius.pill,
            backgroundColor: pressed ? c.primary : c.primarySoft,
            alignItems: 'center',
            justifyContent: 'center',
          })}
        >
          {({ pressed }) => (
            <>
              <Text style={{ fontSize: 48 }}>❤️</Text>
              <Text style={{ fontSize: 16, color: pressed ? '#fff' : c.primary, fontWeight: '600' }}>
                {startAt === null ? 'Chạm để bắt đầu' : `${Math.ceil(left)} giây`}
              </Text>
            </>
          )}
        </Pressable>
      </View>
      {startAt !== null && <P center muted>{live.bpm ? `≈ ${live.bpm} bpm` : `Đã chạm ${taps.length} lần`}</P>}
      <Card>
        <P muted>💡 Sắp có: đo bằng camera (đặt ngón tay lên đèn flash) và đồng bộ Apple Health / Health Connect từ đồng hồ thông minh.</P>
      </Card>
    </Screen>
  );
}

import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';
import { Button, Card, H1, H2, P, Progress, Row, Screen, tap } from '../../components/ui';
import { classifyRestingBpm, HEART_ZONE_TEXT } from '../../lib/heartRate';
import { balanceScore, dayKey, DEFAULT_TARGETS, focusMinutesOn, focusStreak, greeting } from '../../lib/wellbeing';
import { useApp } from '../../store/AppStore';
import { space, usePalette } from '../../theme';

const MOODS = ['😣', '😕', '😐', '🙂', '😄'];

export default function Today() {
  const { state, addWater, addBreak } = useApp();
  const c = usePalette();
  const today = dayKey(Date.now());
  const focusMin = focusMinutesOn(state.sessions, today);
  const water = state.water[today] ?? 0;
  const breaks = state.breaks[today] ?? 0;
  const todayCheckins = state.checkins.filter((x) => dayKey(x.at) === today);
  const lastMood = todayCheckins.at(-1)?.mood;
  const lastHeart = state.heart.at(-1);
  const score = balanceScore({ focusMinutes: focusMin, water, breaks, lastMood });
  const streak = focusStreak(state.sessions);

  const scoreText = score >= 80 ? 'Ngày rất cân bằng 🌟' : score >= 50 ? 'Đang đi đúng hướng 👍' : 'Bắt đầu nhẹ nhàng thôi 🌱';

  return (
    <Screen>
      <View>
        <P muted>{greeting()}{state.name ? `, ${state.name}` : ''}</P>
        <H1>Hôm nay của bạn</H1>
      </View>

      <Card style={{ backgroundColor: c.primarySoft, borderColor: c.primarySoft }}>
        <Row gap={4}>
          <Text accessibilityLabel={`Điểm cân bằng ${score} trên 100`} style={{ fontSize: 48, fontWeight: '800', color: c.primary }}>
            {score}
          </Text>
          <View style={{ flex: 1 }}>
            <H2>Điểm cân bằng</H2>
            <P muted>{scoreText}</P>
          </View>
        </Row>
        {streak > 0 && <P>🔥 Chuỗi {streak} ngày tập trung liên tiếp</P>}
      </Card>

      <Card>
        <Row>
          <View style={{ flex: 1 }}>
            <H2>🎯 Tập trung</H2>
            <P muted>
              {focusMin} / {DEFAULT_TARGETS.focusMinutes} phút
            </P>
          </View>
          <Button title="Bắt đầu" kind="soft" onPress={() => router.navigate('/focus')} />
        </Row>
        <Progress value={focusMin / DEFAULT_TARGETS.focusMinutes} />
      </Card>

      <Card>
        <Row>
          <View style={{ flex: 1 }}>
            <H2>💧 Nước</H2>
            <P muted>
              {water} / {DEFAULT_TARGETS.waterGlasses} cốc (≈{water * 250} ml)
            </P>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Bớt một cốc nước"
            onPress={() => addWater(-1)}
            style={{ padding: space(3) }}
          >
            <Text style={{ fontSize: 22, color: c.muted }}>−</Text>
          </Pressable>
          <Button title="+1 cốc" kind="soft" onPress={() => addWater(1)} />
        </Row>
        <Progress value={water / DEFAULT_TARGETS.waterGlasses} color={c.water} />
      </Card>

      <Card>
        <Row>
          <View style={{ flex: 1 }}>
            <H2>🚶 Nghỉ & vận động</H2>
            <P muted>
              {breaks} / {DEFAULT_TARGETS.breaks} lần đứng dậy
            </P>
          </View>
          <Button title="Đã đi lại" kind="soft" onPress={addBreak} />
        </Row>
        <Progress value={breaks / DEFAULT_TARGETS.breaks} color={c.accent} />
      </Card>

      <Card>
        <H2>Tâm trạng lúc này?</H2>
        <Row gap={1}>
          {MOODS.map((m, i) => (
            <Pressable
              key={m}
              accessibilityRole="button"
              accessibilityLabel={`Tâm trạng mức ${i + 1} trên 5`}
              onPress={() => {
                tap();
                router.push({ pathname: '/checkin', params: { mood: String(i + 1) } });
              }}
              style={{
                flex: 1,
                alignItems: 'center',
                paddingVertical: space(2),
                borderRadius: 12,
                backgroundColor: lastMood === i + 1 ? c.primarySoft : 'transparent',
              }}
            >
              <Text style={{ fontSize: 30 }}>{m}</Text>
            </Pressable>
          ))}
        </Row>
      </Card>

      <Card>
        <Row>
          <View style={{ flex: 1 }}>
            <H2>❤️ Nhịp tim</H2>
            <P muted>
              {lastHeart
                ? `${lastHeart.bpm} bpm · ${HEART_ZONE_TEXT[classifyRestingBpm(lastHeart.bpm)].label}`
                : 'Chưa đo hôm nay'}
            </P>
          </View>
          <Button title="Đo" kind="soft" onPress={() => router.push('/heart')} />
        </Row>
      </Card>

      {lastMood !== undefined && lastMood <= 2 && (
        <Card style={{ borderColor: c.accent }}>
          <P>Có vẻ hôm nay hơi nặng nề. Thử 1 phút thở dài sinh lý nhé? 🌿</P>
          <Button title="Thở cùng Nhịp" onPress={() => router.navigate('/breathe')} />
        </Card>
      )}
    </Screen>
  );
}

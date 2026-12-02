import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, Text, TextInput } from 'react-native';
import { Button, Card, H2, P, Row, Screen, tap } from '../components/ui';
import { useApp } from '../store/AppStore';
import { space, usePalette } from '../theme';

const MOODS = ['😣', '😕', '😐', '🙂', '😄'];
const STRESS = ['Rất thư thái', 'Thư thái', 'Bình thường', 'Căng thẳng', 'Rất căng thẳng'];

export default function CheckInScreen() {
  const params = useLocalSearchParams<{ mood?: string }>();
  const { logCheckIn } = useApp();
  const c = usePalette();
  const [mood, setMood] = useState(Number(params.mood) || 3);
  const [stress, setStress] = useState(3);
  const [note, setNote] = useState('');

  const pick = (selected: boolean) => ({
    flex: 1,
    alignItems: 'center' as const,
    paddingVertical: space(2),
    borderRadius: 12,
    backgroundColor: selected ? c.primarySoft : 'transparent',
  });

  return (
    <Screen>
      <Card>
        <H2>Tâm trạng</H2>
        <Row gap={1}>
          {MOODS.map((m, i) => (
            <Pressable key={m} accessibilityRole="button" accessibilityLabel={`Tâm trạng ${i + 1}`} onPress={() => { tap(); setMood(i + 1); }} style={pick(mood === i + 1)}>
              <Text style={{ fontSize: 32 }}>{m}</Text>
            </Pressable>
          ))}
        </Row>
      </Card>
      <Card>
        <H2>Mức căng thẳng</H2>
        <P muted>{STRESS[stress - 1]}</P>
        <Row gap={1}>
          {[1, 2, 3, 4, 5].map((v) => (
            <Pressable key={v} accessibilityRole="button" accessibilityLabel={STRESS[v - 1]} onPress={() => { tap(); setStress(v); }} style={pick(stress === v)}>
              <Text style={{ fontSize: 18, fontWeight: '600', color: c.text }}>{v}</Text>
            </Pressable>
          ))}
        </Row>
      </Card>
      <Card>
        <H2>Ghi chú (không bắt buộc)</H2>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder="Điều gì ảnh hưởng đến bạn hôm nay?"
          placeholderTextColor={c.muted}
          multiline
          maxLength={280}
          style={{ minHeight: 72, fontSize: 16, color: c.text, textAlignVertical: 'top' }}
        />
      </Card>
      <Button
        title="Lưu"
        onPress={() => {
          logCheckIn({ at: Date.now(), mood, stress, note: note.trim() || undefined });
          if (stress >= 4) router.replace('/breathe');
          else router.back();
        }}
      />
      {stress >= 4 && <P muted center>Sau khi lưu, Nhịp sẽ mở bài thở giúp bạn hạ căng thẳng.</P>}
    </Screen>
  );
}

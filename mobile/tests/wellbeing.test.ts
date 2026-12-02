import { test } from 'node:test';
import assert from 'node:assert/strict';
import { balanceScore, focusStreak, focusMinutesOn, dayKey } from '../src/lib/wellbeing.ts';
import { phaseAt, BREATH_PATTERNS, cyclesForDuration } from '../src/lib/breathing.ts';
import { formatClock, remainingSeconds } from '../src/lib/focus.ts';

const day = (d: number, h = 10) => new Date(2026, 11, d, h).getTime();

test('chuỗi ngày tập trung', () => {
  const s = [1, 2, 3].map((d, i) => ({ id: String(i), startedAt: day(d), minutes: 25, completed: true }));
  assert.equal(focusStreak(s, new Date(2026, 11, 3, 20)), 3);
  assert.equal(focusStreak(s, new Date(2026, 11, 4, 8)), 3); // hôm nay chưa làm vẫn giữ chuỗi
  assert.equal(focusStreak(s, new Date(2026, 11, 6, 8)), 0);
});

test('tổng phút tập trung theo ngày', () => {
  const s = [
    { id: 'a', startedAt: day(2), minutes: 25, completed: true },
    { id: 'b', startedAt: day(2, 15), minutes: 50, completed: false },
    { id: 'c', startedAt: day(3), minutes: 90, completed: true },
  ];
  assert.equal(focusMinutesOn(s, dayKey(day(2))), 75);
});

test('điểm cân bằng: đạt đủ mục tiêu ~100, làm quá sức bị trừ', () => {
  assert.equal(balanceScore({ focusMinutes: 180, water: 8, breaks: 6, lastMood: 5 }), 100);
  assert.ok(balanceScore({ focusMinutes: 480, water: 8, breaks: 6, lastMood: 5 }) < 90);
  assert.equal(balanceScore({ focusMinutes: 0, water: 0, breaks: 0 }), 8);
});

test('pha thở hộp', () => {
  const box = BREATH_PATTERNS.find((p) => p.id === 'box')!;
  assert.equal(phaseAt(box, 0).index, 0);
  assert.equal(phaseAt(box, 5).index, 1);
  assert.equal(phaseAt(box, 17).cycle, 1);
  assert.equal(cyclesForDuration(box, 2), 8);
});

test('đồng hồ', () => {
  assert.equal(formatClock(25 * 60), '25:00');
  assert.equal(formatClock(59.2), '01:00');
  assert.equal(remainingSeconds(10_000, 4_000), 6);
});

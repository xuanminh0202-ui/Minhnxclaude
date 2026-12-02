import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildDailyTimes, fitToBudget, formatTime, isWithinWorkHours } from '../src/lib/schedule.ts';

const work = { start: { hour: 8, minute: 30 }, end: { hour: 17, minute: 30 } };

test('nhắc mỗi 60 phút trong giờ làm 08:30-17:30', () => {
  const times = buildDailyTimes(work, 60).map(formatTime);
  assert.deepEqual(times[0], '09:30');
  assert.deepEqual(times.at(-1), '17:30');
  assert.equal(times.length, 9);
});

test('offset giúp các loại nhắc không trùng giờ', () => {
  assert.equal(formatTime(buildDailyTimes(work, 60, 30)[0]), '10:00');
});

test('ca qua đêm 22:00-06:00', () => {
  const times = buildDailyTimes({ start: { hour: 22, minute: 0 }, end: { hour: 6, minute: 0 } }, 120).map(formatTime);
  assert.deepEqual(times, ['00:00', '02:00', '04:00', '06:00']);
});

test('khoảng nhắc quá ngắn bị từ chối', () => {
  assert.throws(() => buildDailyTimes(work, 5));
});

test('phân bổ ngân sách thông báo iOS công bằng giữa các nhóm', () => {
  const big = Array.from({ length: 50 }, (_, i) => i);
  const r = fitToBudget([big, big, [1, 2]], 20);
  assert.equal(r.flat().length, 20);
  assert.equal(r[2].length, 2);
  assert.equal(r[0].length, 9);
});

test('kiểm tra trong giờ làm', () => {
  assert.equal(isWithinWorkHours(new Date(2026, 0, 1, 9, 0), work), true);
  assert.equal(isWithinWorkHours(new Date(2026, 0, 1, 20, 0), work), false);
});

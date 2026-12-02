import { test } from 'node:test';
import assert from 'node:assert/strict';
import { computeBpmFromTaps, classifyRestingBpm } from '../src/lib/heartRate.ts';

const taps = (n: number, intervalMs: number, start = 1000) => Array.from({ length: n }, (_, i) => start + i * intervalMs);

test('72 bpm đều đặn cho kết quả 72, chất lượng tốt', () => {
  const r = computeBpmFromTaps(taps(16, 60000 / 72));
  assert.equal(r.bpm, 72);
  assert.equal(r.quality, 'good');
});

test('quá ít lần chạm thì chưa đủ dữ liệu', () => {
  assert.equal(computeBpmFromTaps(taps(3, 800)).bpm, null);
});

test('loại bỏ lần chạm nhỡ (khoảng cách gấp đôi) và chạm đúp', () => {
  const t = taps(12, 1000);
  t.splice(5, 1); // bỏ lỡ 1 nhịp => 1 khoảng 2000ms
  t.push(t[t.length - 1] + 1000, t[t.length - 1] + 1000 + 150); // chạm đúp 150ms -> bị lọc
  const r = computeBpmFromTaps(t);
  assert.equal(r.bpm, 60);
});

test('phân loại vùng nhịp tim', () => {
  assert.equal(classifyRestingBpm(58), 'calm');
  assert.equal(classifyRestingBpm(75), 'normal');
  assert.equal(classifyRestingBpm(95), 'elevated');
  assert.equal(classifyRestingBpm(110), 'high');
});

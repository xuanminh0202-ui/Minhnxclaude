/**
 * Các phép tính cho màn hình "Hôm nay": điểm cân bằng, chuỗi ngày, phút tập trung.
 */
export interface FocusSession {
  id: string;
  startedAt: number; // epoch ms
  minutes: number;
  completed: boolean;
  intention?: string;
}

export interface CheckIn {
  at: number;
  mood: number; // 1..5
  stress: number; // 1..5
  note?: string;
}

export interface DayTargets {
  focusMinutes: number;
  waterGlasses: number;
  breaks: number;
}

export const DEFAULT_TARGETS: DayTargets = { focusMinutes: 180, waterGlasses: 8, breaks: 6 };

export function dayKey(d: Date | number): string {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
}

export function focusMinutesOn(sessions: FocusSession[], day: string): number {
  return sessions.filter((s) => dayKey(s.startedAt) === day).reduce((a, s) => a + s.minutes, 0);
}

/** Số ngày liên tiếp (tính đến hôm nay hoặc hôm qua) có ít nhất 1 phiên tập trung hoàn thành. */
export function focusStreak(sessions: FocusSession[], today = new Date()): number {
  const days = new Set(sessions.filter((s) => s.completed).map((s) => dayKey(s.startedAt)));
  const cursor = new Date(today);
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/**
 * Điểm cân bằng 0..100 = 40% tập trung + 25% nước + 20% nghỉ/vận động + 15% cảm xúc.
 * Tập trung vượt quá 150% mục tiêu bị trừ điểm nhẹ để khuyến khích không làm quá sức.
 */
export function balanceScore(input: {
  focusMinutes: number;
  water: number;
  breaks: number;
  lastMood?: number;
  targets?: DayTargets;
}): number {
  const t = input.targets ?? DEFAULT_TARGETS;
  let focus = clamp01(input.focusMinutes / t.focusMinutes);
  const over = input.focusMinutes / t.focusMinutes;
  if (over > 1.5) focus = clamp01(1 - (over - 1.5) * 0.5);
  const water = clamp01(input.water / t.waterGlasses);
  const breaks = clamp01(input.breaks / t.breaks);
  const mood = input.lastMood ? clamp01((input.lastMood - 1) / 4) : 0.5;
  return Math.round((focus * 0.4 + water * 0.25 + breaks * 0.2 + mood * 0.15) * 100);
}

export function greeting(now = new Date()): string {
  const h = now.getHours();
  if (h < 11) return 'Chào buổi sáng';
  if (h < 14) return 'Chào buổi trưa';
  if (h < 18) return 'Chào buổi chiều';
  return 'Chào buổi tối';
}

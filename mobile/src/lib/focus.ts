export interface FocusPreset {
  id: string;
  name: string;
  focus: number; // phút
  rest: number; // phút
  hint: string;
}

export const FOCUS_PRESETS: FocusPreset[] = [
  { id: 'pomodoro', name: 'Pomodoro', focus: 25, rest: 5, hint: 'Khởi động nhẹ nhàng, hợp việc vụn' },
  { id: 'deep50', name: 'Deep 50', focus: 50, rest: 10, hint: 'Viết tài liệu, review code, phân tích' },
  { id: 'ultradian', name: 'Chu kỳ 90', focus: 90, rest: 20, hint: 'Thiết kế kiến trúc, việc khó cần tập trung sâu' },
];

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/** Thời gian còn lại dựa trên mốc kết thúc — đúng cả khi app bị đưa xuống nền. */
export function remainingSeconds(endAt: number, now = Date.now()): number {
  return Math.max(0, (endAt - now) / 1000);
}

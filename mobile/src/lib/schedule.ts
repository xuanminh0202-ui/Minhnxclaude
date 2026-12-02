/**
 * Tính lịch nhắc nhở trong khung giờ làm việc.
 * Ví dụ: giờ làm 08:30–17:30, nhắc uống nước mỗi 60 phút => 09:30, 10:30, ... 17:30
 */
export interface TimeOfDay {
  hour: number;
  minute: number;
}

export interface WorkHours {
  start: TimeOfDay;
  end: TimeOfDay;
}

export function toMinutes(t: TimeOfDay): number {
  return t.hour * 60 + t.minute;
}

export function fromMinutes(total: number): TimeOfDay {
  const m = ((total % 1440) + 1440) % 1440;
  return { hour: Math.floor(m / 60), minute: m % 60 };
}

export function formatTime(t: TimeOfDay): string {
  return `${String(t.hour).padStart(2, '0')}:${String(t.minute).padStart(2, '0')}`;
}

/** Trả về các mốc giờ nhắc (không gồm thời điểm bắt đầu) trong khung giờ làm. */
export function buildDailyTimes(work: WorkHours, intervalMinutes: number, offsetMinutes = 0): TimeOfDay[] {
  if (intervalMinutes < 15) throw new Error('intervalMinutes phải >= 15');
  const start = toMinutes(work.start);
  let end = toMinutes(work.end);
  if (end <= start) end += 1440; // ca qua đêm
  const times: TimeOfDay[] = [];
  for (let t = start + intervalMinutes + offsetMinutes; t <= end; t += intervalMinutes) {
    times.push(fromMinutes(t));
  }
  return times;
}

/**
 * iOS chỉ giữ tối đa 64 thông báo chờ cho mỗi app.
 * Hàm này phân bổ ngân sách cho các loại nhắc nhở, ưu tiên theo thứ tự truyền vào.
 */
export const IOS_PENDING_LIMIT = 64;

export function fitToBudget<T>(groups: T[][], budget = IOS_PENDING_LIMIT - 4): T[][] {
  const result: T[][] = groups.map(() => []);
  let used = 0;
  let progressed = true;
  // Round-robin để mỗi loại nhắc nhở đều có phần
  for (let i = 0; progressed && used < budget; i++) {
    progressed = false;
    for (let g = 0; g < groups.length && used < budget; g++) {
      if (i < groups[g].length) {
        result[g].push(groups[g][i]);
        used++;
        progressed = true;
      }
    }
  }
  return result;
}

export function isWithinWorkHours(now: Date, work: WorkHours): boolean {
  const n = now.getHours() * 60 + now.getMinutes();
  const s = toMinutes(work.start);
  const e = toMinutes(work.end);
  return e > s ? n >= s && n <= e : n >= s || n <= e;
}

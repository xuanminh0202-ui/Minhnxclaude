/**
 * Đo nhịp tim bằng cách chạm theo mạch đập (tap-to-pulse).
 * Người dùng đặt 2 ngón tay lên cổ tay/cổ và chạm màn hình mỗi khi cảm nhận nhịp đập.
 * Thuật toán: lấy các khoảng cách giữa 2 lần chạm, loại nhiễu bằng median ± 25%,
 * rồi BPM = 60000 / trung bình khoảng cách hợp lệ.
 */
export type HeartQuality = 'good' | 'fair' | 'poor';

export interface BpmResult {
  bpm: number | null;
  quality: HeartQuality;
  validBeats: number;
}

const MIN_INTERVAL_MS = 60000 / 220; // 220 bpm
const MAX_INTERVAL_MS = 60000 / 30; // 30 bpm

function median(values: number[]): number {
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

export function computeBpmFromTaps(timestamps: number[]): BpmResult {
  if (timestamps.length < 4) return { bpm: null, quality: 'poor', validBeats: 0 };
  const intervals: number[] = [];
  for (let i = 1; i < timestamps.length; i++) {
    const d = timestamps[i] - timestamps[i - 1];
    if (d >= MIN_INTERVAL_MS && d <= MAX_INTERVAL_MS) intervals.push(d);
  }
  if (intervals.length < 3) return { bpm: null, quality: 'poor', validBeats: intervals.length };
  const m = median(intervals);
  const valid = intervals.filter((d) => Math.abs(d - m) <= m * 0.25);
  if (valid.length < 3) return { bpm: null, quality: 'poor', validBeats: valid.length };
  const avg = valid.reduce((a, b) => a + b, 0) / valid.length;
  const ratio = valid.length / intervals.length;
  const quality: HeartQuality = ratio >= 0.85 && valid.length >= 8 ? 'good' : ratio >= 0.6 ? 'fair' : 'poor';
  return { bpm: Math.round(60000 / avg), quality, validBeats: valid.length };
}

export type HeartZone = 'low' | 'calm' | 'normal' | 'elevated' | 'high';

/** Phân loại nhịp tim lúc nghỉ (người trưởng thành). Không phải chẩn đoán y khoa. */
export function classifyRestingBpm(bpm: number): HeartZone {
  if (bpm < 50) return 'low';
  if (bpm < 65) return 'calm';
  if (bpm <= 85) return 'normal';
  if (bpm <= 100) return 'elevated';
  return 'high';
}

export const HEART_ZONE_TEXT: Record<HeartZone, { label: string; advice: string }> = {
  low: { label: 'Thấp', advice: 'Nếu bạn không phải vận động viên và thấy chóng mặt, hãy hỏi ý kiến bác sĩ.' },
  calm: { label: 'Thư thái', advice: 'Cơ thể đang rất bình tĩnh — thời điểm tốt để làm việc sâu.' },
  normal: { label: 'Bình thường', advice: 'Mọi thứ ổn. Giữ nhịp làm việc và nhớ uống nước nhé.' },
  elevated: { label: 'Hơi cao', advice: 'Thử 2 phút thở hộp (box breathing) để hạ nhịp tim.' },
  high: { label: 'Cao', advice: 'Hãy dừng lại, ngồi nghỉ và thở chậm. Nếu kéo dài khi nghỉ ngơi, hãy hỏi bác sĩ.' },
};

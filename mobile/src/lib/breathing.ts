export type PhaseKind = 'inhale' | 'hold' | 'exhale' | 'holdOut';

export interface BreathPhase {
  kind: PhaseKind;
  seconds: number;
}

export interface BreathPattern {
  id: string;
  name: string;
  purpose: string;
  phases: BreathPhase[];
}

export const PHASE_LABEL: Record<PhaseKind, string> = {
  inhale: 'Hít vào',
  hold: 'Giữ hơi',
  exhale: 'Thở ra',
  holdOut: 'Nghỉ',
};

export const BREATH_PATTERNS: BreathPattern[] = [
  {
    id: 'box',
    name: 'Thở hộp 4-4-4-4',
    purpose: 'Lấy lại bình tĩnh trước cuộc họp căng thẳng',
    phases: [
      { kind: 'inhale', seconds: 4 },
      { kind: 'hold', seconds: 4 },
      { kind: 'exhale', seconds: 4 },
      { kind: 'holdOut', seconds: 4 },
    ],
  },
  {
    id: 'coherent',
    name: 'Thở cộng hưởng 5.5',
    purpose: 'Cân bằng nhịp tim, tăng HRV — dùng giữa các phiên làm việc',
    phases: [
      { kind: 'inhale', seconds: 5.5 },
      { kind: 'exhale', seconds: 5.5 },
    ],
  },
  {
    id: '478',
    name: 'Thở 4-7-8',
    purpose: 'Thư giãn sâu, dễ ngủ hơn vào buổi tối',
    phases: [
      { kind: 'inhale', seconds: 4 },
      { kind: 'hold', seconds: 7 },
      { kind: 'exhale', seconds: 8 },
    ],
  },
  {
    id: 'sigh',
    name: 'Thở dài sinh lý',
    purpose: 'Giảm căng thẳng nhanh nhất trong 1 phút',
    phases: [
      { kind: 'inhale', seconds: 2 },
      { kind: 'inhale', seconds: 1 },
      { kind: 'exhale', seconds: 6 },
    ],
  },
];

export function cycleSeconds(p: BreathPattern): number {
  return p.phases.reduce((a, ph) => a + ph.seconds, 0);
}

/** Số vòng cần để đạt khoảng thời lượng mong muốn (làm tròn lên, tối thiểu 1). */
export function cyclesForDuration(p: BreathPattern, minutes: number): number {
  return Math.max(1, Math.ceil((minutes * 60) / cycleSeconds(p)));
}

/** Xác định pha hiện tại tại thời điểm `elapsed` giây kể từ lúc bắt đầu. */
export function phaseAt(p: BreathPattern, elapsed: number): { index: number; remaining: number; cycle: number } {
  const total = cycleSeconds(p);
  const cycle = Math.floor(elapsed / total);
  let t = elapsed - cycle * total;
  for (let i = 0; i < p.phases.length; i++) {
    if (t < p.phases[i].seconds) return { index: i, remaining: p.phases[i].seconds - t, cycle };
    t -= p.phases[i].seconds;
  }
  return { index: 0, remaining: p.phases[0].seconds, cycle: cycle + 1 };
}

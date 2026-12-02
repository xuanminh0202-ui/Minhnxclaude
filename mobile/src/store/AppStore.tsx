import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CheckIn, FocusSession } from '../lib/wellbeing';
import { dayKey } from '../lib/wellbeing';
import type { WorkHours } from '../lib/schedule';

export type Goal = 'focus' | 'stress' | 'water' | 'move';
export type ReminderKind = 'water' | 'move' | 'eyes' | 'breathe';

export interface ReminderSetting {
  kind: ReminderKind;
  enabled: boolean;
  intervalMinutes: number;
}

export interface HeartReading {
  at: number;
  bpm: number;
  context: 'rest' | 'after-focus' | 'after-breathe';
}

export interface AppState {
  version: 1;
  onboarded: boolean;
  name: string;
  goals: Goal[];
  workHours: WorkHours;
  workDays: number[]; // 1=CN ... 7=T7 (theo chuẩn iOS/expo weekday)
  reminders: ReminderSetting[];
  sessions: FocusSession[];
  water: Record<string, number>;
  breaks: Record<string, number>;
  checkins: CheckIn[];
  heart: HeartReading[];
}

export const DEFAULT_STATE: AppState = {
  version: 1,
  onboarded: false,
  name: '',
  goals: ['focus', 'stress'],
  workHours: { start: { hour: 8, minute: 30 }, end: { hour: 17, minute: 30 } },
  workDays: [2, 3, 4, 5, 6],
  reminders: [
    { kind: 'water', enabled: true, intervalMinutes: 60 },
    { kind: 'move', enabled: true, intervalMinutes: 50 },
    { kind: 'eyes', enabled: true, intervalMinutes: 30 },
    { kind: 'breathe', enabled: false, intervalMinutes: 120 },
  ],
  sessions: [],
  water: {},
  breaks: {},
  checkins: [],
  heart: [],
};

const KEY = 'nhip/state/v1';
const MAX_HISTORY = 500;

interface Ctx {
  state: AppState;
  ready: boolean;
  update: (patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void;
  addWater: (delta?: number) => void;
  addBreak: () => void;
  logSession: (s: FocusSession) => void;
  logCheckIn: (c: CheckIn) => void;
  logHeart: (h: HeartReading) => void;
  resetAll: () => Promise<void>;
}

const AppContext = createContext<Ctx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [ready, setReady] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState({ ...DEFAULT_STATE, ...(JSON.parse(raw) as Partial<AppState>) });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  // Lưu có debounce để không ghi đĩa liên tục
  useEffect(() => {
    if (!ready) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
    }, 300);
  }, [state, ready]);

  const update = useCallback<Ctx['update']>((patch) => {
    setState((s) => ({ ...s, ...(typeof patch === 'function' ? patch(s) : patch) }));
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      state,
      ready,
      update,
      addWater: (delta = 1) =>
        update((s) => {
          const k = dayKey(Date.now());
          return { water: { ...s.water, [k]: Math.max(0, (s.water[k] ?? 0) + delta) } };
        }),
      addBreak: () =>
        update((s) => {
          const k = dayKey(Date.now());
          return { breaks: { ...s.breaks, [k]: (s.breaks[k] ?? 0) + 1 } };
        }),
      logSession: (x) => update((s) => ({ sessions: [...s.sessions, x].slice(-MAX_HISTORY) })),
      logCheckIn: (c) => update((s) => ({ checkins: [...s.checkins, c].slice(-MAX_HISTORY) })),
      logHeart: (h) => update((s) => ({ heart: [...s.heart, h].slice(-MAX_HISTORY) })),
      resetAll: async () => {
        await AsyncStorage.removeItem(KEY);
        setState(DEFAULT_STATE);
      },
    }),
    [state, ready, update],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): Ctx {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp phải nằm trong AppProvider');
  return ctx;
}

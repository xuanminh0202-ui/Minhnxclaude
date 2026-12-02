import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { buildDailyTimes, fitToBudget, IOS_PENDING_LIMIT, type TimeOfDay } from '../lib/schedule';
import type { AppState, ReminderKind } from '../store/AppStore';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const CHANNEL = 'wellbeing';
const FOCUS_CHANNEL = 'focus';

export const REMINDER_COPY: Record<ReminderKind, { title: string; bodies: string[]; label: string; emoji: string }> = {
  water: {
    label: 'Uống nước',
    emoji: '💧',
    title: 'Một ngụm nước nhé 💧',
    bodies: ['Não bộ cần nước để tập trung. Uống 1 cốc rồi quay lại nào.', 'Đã đến giờ uống nước — chạm để ghi lại 1 cốc.'],
  },
  move: {
    label: 'Đứng dậy, vận động',
    emoji: '🚶',
    title: 'Đứng dậy vươn vai 🚶',
    bodies: ['2 phút đi lại giúp máu lưu thông và đầu óc tỉnh táo hơn.', 'Bạn đã ngồi khá lâu. Đi rót cốc nước hoặc giãn cơ vai gáy nhé.'],
  },
  eyes: {
    label: 'Nghỉ mắt 20-20-20',
    emoji: '👀',
    title: 'Nghỉ mắt 20 giây 👀',
    bodies: ['Nhìn xa khoảng 6 mét trong 20 giây để mắt được thư giãn.'],
  },
  breathe: {
    label: 'Thở thư giãn',
    emoji: '🌿',
    title: 'Một phút cho bản thân 🌿',
    bodies: ['Thử 1 phút thở dài sinh lý để giảm căng thẳng.'],
  },
};

const OFFSETS: Record<ReminderKind, number> = { water: 0, move: 5, eyes: 10, breathe: 15 };

export async function ensurePermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Nhắc nhở sức khỏe',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
    await Notifications.setNotificationChannelAsync(FOCUS_CHANNEL, {
      name: 'Phiên tập trung',
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const asked = await Notifications.requestPermissionsAsync();
  return asked.granted;
}

/**
 * Xóa và lên lịch lại toàn bộ nhắc nhở định kỳ.
 * Dùng trigger WEEKLY cho từng (ngày làm việc × mốc giờ) để chỉ nhắc trong ngày làm việc,
 * và giới hạn tổng số để không vượt 64 thông báo chờ của iOS.
 */
export async function rescheduleReminders(state: AppState): Promise<number> {
  if (Platform.OS === 'web') return 0;
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(
    all
      .filter((n) => (n.content.data as { group?: string } | undefined)?.group === 'reminder')
      .map((n) => Notifications.cancelScheduledNotificationAsync(n.identifier)),
  );

  const enabled = state.reminders.filter((r) => r.enabled);
  const perReminder = enabled.map((r) => ({
    kind: r.kind,
    times: buildDailyTimes(state.workHours, r.intervalMinutes, OFFSETS[r.kind]),
  }));
  const weeklyTotal = perReminder.reduce((a, r) => a + r.times.length * state.workDays.length, 0);
  // Android không giới hạn 64 => luôn nhắc đúng ngày làm việc.
  // iOS: nếu lịch theo tuần vượt ngân sách thì chuyển sang nhắc hằng ngày (xem docs/04 mục giới hạn).
  const useWeekly = Platform.OS === 'android' || weeklyTotal <= IOS_PENDING_LIMIT - 4;

  type Item = { kind: ReminderKind; t: TimeOfDay; weekday?: number };
  const groups: Item[][] = perReminder.map((r) =>
    useWeekly
      ? state.workDays.flatMap((weekday) => r.times.map((t) => ({ kind: r.kind, t, weekday })))
      : r.times.map((t) => ({ kind: r.kind, t })),
  );
  const fitted = Platform.OS === 'ios' ? fitToBudget(groups).flat() : groups.flat();

  let i = 0;
  for (const item of fitted) {
    const copy = REMINDER_COPY[item.kind];
    await Notifications.scheduleNotificationAsync({
      content: {
        title: copy.title,
        body: copy.bodies[i++ % copy.bodies.length],
        data: { group: 'reminder', kind: item.kind },
      },
      trigger:
        item.weekday !== undefined
          ? {
              type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
              weekday: item.weekday,
              hour: item.t.hour,
              minute: item.t.minute,
              channelId: CHANNEL,
            }
          : {
              type: Notifications.SchedulableTriggerInputTypes.DAILY,
              hour: item.t.hour,
              minute: item.t.minute,
              channelId: CHANNEL,
            },
    });
  }
  return fitted.length;
}

export async function scheduleFocusEnd(seconds: number, title: string, body: string): Promise<string | null> {
  if (Platform.OS === 'web' || seconds < 1) return null;
  return Notifications.scheduleNotificationAsync({
    content: { title, body, data: { group: 'focus' } },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: Math.round(seconds),
      channelId: FOCUS_CHANNEL,
    },
  });
}

export async function cancelNotification(id: string | null) {
  if (id) await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
}

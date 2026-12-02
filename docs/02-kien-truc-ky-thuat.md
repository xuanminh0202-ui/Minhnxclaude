# 02 · Kiến trúc kỹ thuật

## 1. Quyết định công nghệ (ADR-001)

**Bối cảnh**: cần ra cả Android và iOS, đội nhỏ, ra mắt nhanh, cập nhật thường xuyên.

| Phương án | Ưu | Nhược | Kết luận |
|---|---|---|---|
| Native (Kotlin + Swift) | Hiệu năng tối đa, API sức khỏe đầy đủ | 2 codebase, 2 đội, chậm gấp đôi | ❌ |
| Flutter | 1 codebase, UI đẹp | Dart ít người, tích hợp module native tốn công hơn | 🟡 |
| **React Native + Expo** | 1 codebase TypeScript, **EAS build/submit trên cloud không cần Mac**, OTA update, hệ sinh thái lớn | Một số API native cần config plugin | ✅ **Chọn** |

**Hệ quả**: không cần máy Mac để build iOS (EAS Build chạy trên cloud); có thể sửa lỗi JS qua OTA (`eas update`) trong vài phút mà không chờ duyệt store.

## 2. Ngăn xếp (stack) thực tế trong `mobile/`

| Lớp | Thư viện | Vai trò |
|---|---|---|
| Nền tảng | Expo SDK 58, React Native 0.88, React 19, TypeScript 6 | |
| Điều hướng | `expo-router` (định tuyến theo file) | `src/app/**` |
| Lưu trữ | `@react-native-async-storage/async-storage` | Lưu cục bộ, debounce 300 ms |
| Thông báo | `expo-notifications` | Nhắc định kỳ + báo hết phiên |
| Cảm giác | `expo-haptics` | Rung nhẹ khi chạm / chuyển pha thở |
| Màn hình | `expo-keep-awake` | Giữ sáng khi tập trung / thở |
| Kiểm thử | `node:test` (chạy logic thuần TypeScript) | `tests/*.test.ts` |

## 3. Cấu trúc thư mục

```
mobile/
├── app.json            # cấu hình app: tên, bundle id, quyền, plugin
├── eas.json            # cấu hình build & submit lên store
├── src/
│   ├── app/            # MÀN HÌNH (mỗi file = 1 route)
│   │   ├── _layout.tsx         # Stack gốc + Provider
│   │   ├── index.tsx           # điều hướng: onboarding hay Hôm nay
│   │   ├── onboarding.tsx
│   │   ├── heart.tsx           # modal đo nhịp tim
│   │   ├── checkin.tsx         # modal check-in cảm xúc
│   │   └── (tabs)/             # 4 tab: today, focus, breathe, settings
│   ├── lib/            # LOGIC THUẦN — không phụ thuộc React Native, có unit test
│   │   ├── heartRate.ts        # tính BPM từ chuỗi chạm, phân vùng
│   │   ├── schedule.ts         # lịch nhắc trong giờ làm, ngân sách 64 thông báo iOS
│   │   ├── wellbeing.ts        # điểm cân bằng, chuỗi ngày
│   │   ├── breathing.ts        # các bài thở, xác định pha theo thời gian
│   │   └── focus.ts            # preset tập trung, đồng hồ
│   ├── services/notifications.ts  # bao bọc expo-notifications
│   ├── store/AppStore.tsx  # trạng thái toàn app (Context) + lưu trữ
│   ├── components/ui.tsx   # bộ UI dùng chung: Button, Card, Chip, Stepper…
│   └── theme.ts            # bảng màu sáng/tối
└── tests/              # unit test cho src/lib
```

**Nguyên tắc**: logic nghiệp vụ nằm trong `src/lib` (thuần, test được), màn hình chỉ ghép UI + gọi logic. Đây là "Functional core, imperative shell".

## 4. Mô hình dữ liệu (lưu cục bộ, khóa `nhip/state/v1`)

```ts
AppState {
  version: 1
  onboarded, name, goals[]
  workHours { start{hour,minute}, end{hour,minute} }
  workDays: number[]          // 1=CN … 7=T7
  reminders: [{ kind: water|move|eyes|breathe, enabled, intervalMinutes }]
  sessions:  [{ id, startedAt, minutes, completed, intention? }]   // tối đa 500
  water:  { "2026-12-02": 5 }
  breaks: { "2026-12-02": 3 }
  checkins: [{ at, mood 1-5, stress 1-5, note? }]
  heart:    [{ at, bpm, context: rest|after-focus|after-breathe }]
}
```

Có trường `version` để **di chuyển dữ liệu (migration)** khi đổi cấu trúc ở bản sau.

## 5. Các thuật toán then chốt

### 5.1 Nhịp tim bằng chạm (`lib/heartRate.ts`)
1. Lấy khoảng cách giữa các lần chạm, bỏ khoảng ngoài [30, 220] bpm (chạm đúp / bỏ nhịp).
2. Tính trung vị (median), giữ khoảng nằm trong ±25% trung vị.
3. `BPM = 60000 / trung bình khoảng hợp lệ`. Độ tin cậy dựa trên tỷ lệ khoảng hợp lệ.

### 5.2 Lịch nhắc nhở (`lib/schedule.ts` + `services/notifications.ts`)
- Sinh mốc giờ trong khung làm việc (hỗ trợ ca qua đêm), lệch 5–15 phút giữa các loại nhắc để không dồn cùng lúc.
- **Giới hạn iOS: tối đa 64 thông báo chờ/app.** Android: lịch theo tuần (WEEKLY) cho từng ngày làm việc. iOS: nếu vượt ngân sách thì chuyển sang DAILY và chia đều ngân sách (round-robin) giữa các loại nhắc.

### 5.3 Đồng hồ tập trung
- Lưu **mốc kết thúc** (`endAt`) thay vì đếm ngược → đúng cả khi app bị đưa xuống nền.
- Đồng thời đặt 1 thông báo cục bộ tại `endAt` để báo hết giờ khi app đã đóng.

### 5.4 Điểm cân bằng
`40% tập trung + 25% nước + 20% nghỉ/vận động + 15% tâm trạng`; tập trung vượt 150% mục tiêu bị trừ điểm để **khuyến khích không làm quá sức**.

## 6. Bảo mật & quyền riêng tư (Privacy by design)

- Không tài khoản, không máy chủ, không SDK quảng cáo/theo dõi ở v1.0.
- Quyền tối thiểu: chỉ thông báo + rung. Chặn rõ `RECORD_AUDIO`.
- iOS Privacy Manifest đã khai báo lý do dùng `UserDefaults` (AsyncStorage).
- Tuân thủ: Nghị định 13/2023/NĐ-CP và Luật Bảo vệ dữ liệu cá nhân (hiệu lực 01/01/2026) — dữ liệu sức khỏe là *dữ liệu nhạy cảm*; vì v1.0 không thu thập về máy chủ nên rủi ro thấp. **Khi thêm đồng bộ đám mây/analytics cần pháp chế rà soát lại.**

## 7. Khả năng mở rộng (đường đi tới v2)

```
[App] ──(tùy chọn, có đồng ý)──► [API Gateway] ─► [Auth] ─► [Sync service] ─► [PostgreSQL]
   │                                                     └► [Analytics ẩn danh]
   ├─ HealthKit / Health Connect (nhịp tim, HRV, bước chân)
   ├─ Camera PPG (VisionCamera + frame processor)
   └─ Widget / Live Activity / Wear OS
```

- Thêm lớp `repository` giữa store và AsyncStorage để thay bằng SQLite (`expo-sqlite`) khi dữ liệu lớn.
- Crash & hiệu năng: Sentry (`@sentry/react-native`) — bật trước khi phát hành rộng.
- Analytics: chỉ sự kiện ẩn danh (onboarding_done, focus_completed…), hỏi đồng ý trước.

# 04 · Kiểm thử & đảm bảo chất lượng

## 1. Kim tự tháp kiểm thử

| Tầng | Công cụ | Phạm vi | Hiện trạng |
|---|---|---|---|
| Unit test | `node:test` | Toàn bộ `src/lib/*` (BPM, lịch nhắc, điểm cân bằng, pha thở, đồng hồ) | ✅ 15 test, `npm test` |
| Typecheck | `tsc --noEmit` | Toàn bộ app | ✅ `npm run typecheck` |
| Bundle | `expo export` | Đảm bảo Metro đóng gói được Android/iOS/Web | ✅ đã chạy Android + Web |
| E2E UI | Playwright trên bản web (đã dùng để chụp `docs/screenshots`) → Maestro cho thiết bị thật | Luồng onboarding → tập trung → thở → đo nhịp tim → cài đặt | 🟡 Web đã chạy; Maestro đề xuất |
| Thủ công | Checklist bên dưới | Thông báo, nền/tiền cảnh, quyền | Trước mỗi bản phát hành |

## 2. Ma trận thiết bị tối thiểu

| Nền tảng | Thiết bị | Lý do |
|---|---|---|
| Android 15/16 | Samsung Galaxy A-series (tầm trung) | Thị phần lớn nhất VN, One UI hay giết app nền |
| Android 12–13 | Xiaomi / Oppo | Tối ưu pin gắt, kiểm tra thông báo |
| Android | Pixel (emulator) | Bản Android "gốc" |
| iOS mới nhất | iPhone 13 trở lên | |
| iOS cũ nhất được hỗ trợ | iPhone SE (màn nhỏ) | Kiểm tra bố cục chật |

## 3. Checklist kiểm thử thủ công trước phát hành

**Onboarding**
- [ ] Cài mới → hiện onboarding; hoàn tất < 60 giây
- [ ] Từ chối quyền thông báo → app vẫn chạy, Cài đặt hiện cảnh báo hướng dẫn
- [ ] "Để sau" → không có thông báo nào được lên lịch

**Tập trung**
- [ ] Bắt đầu 25 phút → khóa màn hình → mở lại: đồng hồ đúng
- [ ] Đóng hẳn app → đúng giờ nhận thông báo "Hoàn thành phiên"
- [ ] Dừng sau ≥ 5 phút → phiên được ghi là chưa hoàn thành; < 5 phút → không ghi
- [ ] Màn hình không tự tắt trong phiên

**Thở**
- [ ] Vòng tròn co giãn đúng nhịp; rung nhẹ mỗi lần chuyển pha
- [ ] Bật "Giảm chuyển động" của hệ thống → không có animation nhưng vẫn có chữ hướng dẫn

**Nhắc nhở**
- [ ] Đổi giờ làm / tần suất → hiện "Đã lên lịch N lời nhắc"
- [ ] Không có thông báo ngoài giờ làm & ngày nghỉ (Android)
- [ ] iOS: tổng thông báo chờ ≤ 64

**Nhịp tim**
- [ ] Chạm đều 15 giây → ra kết quả hợp lý (so với đồng hồ thông minh, sai số ≤ ±5 bpm)
- [ ] Chạm < 4 lần → hiện hướng dẫn đo lại

**Chung**
- [ ] Chế độ tối hiển thị tốt
- [ ] Cỡ chữ hệ thống lớn nhất: không vỡ bố cục
- [ ] VoiceOver / TalkBack đọc được mọi nút
- [ ] Xóa dữ liệu → quay về onboarding, dữ liệu sạch

## 4. Accessibility (đã áp dụng trong code)

- Vùng chạm tối thiểu 44–48 pt (`Button`, `Chip`, `Stepper`).
- `accessibilityRole`, `accessibilityLabel`, `accessibilityState` cho nút, thanh tiến độ, đồng hồ.
- Tôn trọng `isReduceMotionEnabled` ở màn hình Thở.
- Tương phản chữ chính/ nền ≥ 4.5:1 (xanh rêu #2F7D6D trên trắng).

## 5. Beta test & thu thập phản hồi

1. Bản `preview`: APK nội bộ (Android) + TestFlight (iOS) cho 15–20 đồng nghiệp.
2. Mẫu phản hồi sau 7 ngày (5 câu):
   - Bạn dùng tính năng nào nhiều nhất? Ít nhất?
   - Lời nhắc có phiền không (1–5)?
   - Điểm cân bằng có ý nghĩa với bạn không?
   - Có lỗi nào bạn gặp?
   - Bạn có giới thiệu cho đồng nghiệp không (NPS 0–10)?
3. Ngưỡng để phát hành: 0 crash lặp lại, NPS ≥ 30, ≥ 70% người thử giữ nhắc nhở bật.

## 6. Giám sát sau phát hành

- Sentry: crash-free ≥ 99.5%; cảnh báo khi lỗi mới xuất hiện ở > 1% người dùng.
- Play Console Android Vitals: ANR < 0.47%, crash < 1.09% (ngưỡng "hành vi xấu" của Google).
- Đọc & trả lời **mọi** đánh giá 1–3★ trong 48 giờ.

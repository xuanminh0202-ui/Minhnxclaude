# Nhịp — Deep Work & Wellbeing 🌱

Ứng dụng di động (Android & iOS) giúp làm việc tập trung sâu, giảm căng thẳng và chăm sóc sức khỏe trong giờ làm: hẹn giờ tập trung, bài thở, nhắc uống nước / vận động / nghỉ mắt, đo nhịp tim, check-in cảm xúc.

| Hôm nay | Tập trung | Thở | Nhịp tim |
|---|---|---|---|
| ![](docs/screenshots/4-today.png) | ![](docs/screenshots/6-focus-running.png) | ![](docs/screenshots/7-breathe.png) | ![](docs/screenshots/8-heart.png) |

## Tài liệu kế hoạch (đọc theo thứ tự)

| # | Tài liệu | Nội dung |
|---|---|---|
| 01 | [Tầm nhìn sản phẩm](docs/01-tam-nhin-san-pham.md) | Vấn đề, persona, phạm vi MVP, KPI, mô hình kinh doanh, đối thủ |
| 02 | [Kiến trúc kỹ thuật](docs/02-kien-truc-ky-thuat.md) | Lựa chọn công nghệ, cấu trúc code, dữ liệu, thuật toán, quyền riêng tư |
| 03 | [Lộ trình triển khai](docs/03-lo-trinh-trien-khai.md) | Kế hoạch 12 tuần, đội hình, ngân sách, cách chạy code |
| 04 | [Kiểm thử & chất lượng](docs/04-kiem-thu-chat-luong.md) | Chiến lược test, ma trận thiết bị, checklist, beta |
| 05 | [Đóng gói & phát hành](docs/05-dong-goi-phat-hanh.md) | EAS build, Google Play, App Store, checklist Go/No-go |
| 06 | [Đề xuất cải tiến](docs/06-de-xuat-cai-tien.md) | Điều chỉnh ý tưởng, lộ trình v1.1 → v2.0, B2B, rủi ro |
| — | [Nội dung store](docs/store/noi-dung-store.md) · [Chính sách quyền riêng tư](docs/store/chinh-sach-quyen-rieng-tu.md) | Văn bản sẵn sàng dán vào store |

## Chạy thử nhanh

```bash
cd mobile
npm install
npm run check          # typecheck + unit test
npx expo start         # quét QR bằng điện thoại
```

Mã nguồn: [`mobile/`](mobile) — Expo SDK 58 · React Native · TypeScript · expo-router.

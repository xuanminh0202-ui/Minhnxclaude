# 03 · Lộ trình triển khai từ ý tưởng đến store

Tổng thời gian đề xuất: **12 tuần** đến khi lên cả Google Play và App Store, đội 3–4 người.
Phần code MVP (tuần 3–7) đã có sẵn trong `mobile/` — có thể rút ngắn còn **6–8 tuần**.

## Đội hình tối thiểu

| Vai trò | Số lượng | Trách nhiệm |
|---|---|---|
| Product Owner (anh) | 1 | Ưu tiên tính năng, duyệt nội dung, quyết định phát hành |
| Mobile dev (React Native) | 1–2 | Code, build, sửa lỗi |
| Designer UI/UX (bán thời gian) | 0.5 | Icon, ảnh store, kiểm tra trải nghiệm |
| QA (bán thời gian) | 0.5 | Kịch bản test, ma trận thiết bị |
| Tư vấn sức khỏe / pháp chế | theo giờ | Duyệt nội dung bài thở, lời khuyên nhịp tim, chính sách quyền riêng tư |

## Lộ trình 12 tuần

| Giai đoạn | Tuần | Việc chính | Đầu ra (Definition of Done) |
|---|---|---|---|
| **0. Khám phá** | 1 | Phỏng vấn 8–10 người (dev, PM, sinh viên); khảo sát Google Form 50 người | Danh sách nỗi đau xếp hạng; xác nhận persona |
| **1. Thiết kế** | 2 | Wireframe → mockup Figma 8 màn; hệ màu dịu, chữ lớn; test 5 người bằng prototype | Mockup đã duyệt; style guide |
| **2. Nền tảng** | 3 | Dự án Expo, điều hướng, store, theme, CI | ✅ *đã có trong repo* |
| **3. Tính năng lõi** | 4–5 | Tập trung, thở, nhắc nhở, nhịp tim, check-in, Hôm nay | ✅ *đã có trong repo* |
| **4. Hoàn thiện** | 6 | Icon & splash thật, dark mode, accessibility, văn bản UX, Sentry | App "đủ đẹp để khoe" |
| **5. Kiểm thử nội bộ** | 7 | Bản `preview` (APK + TestFlight) cho 15–20 đồng nghiệp | 0 lỗi nghiêm trọng; ≥ 80% người thử dùng ≥ 3 ngày |
| **6. Chuẩn bị store** | 8 | Tài khoản nhà phát triển, chính sách quyền riêng tư, ảnh chụp, mô tả, khai báo dữ liệu | Hồ sơ store đầy đủ |
| **7. Closed testing** | 8–10 | Google Play closed test **≥ 12 người × 14 ngày liên tục** (bắt buộc với tài khoản cá nhân mới); TestFlight external | Đủ điều kiện xin Production |
| **8. Phát hành** | 11 | Submit Production cả 2 store; phát hành theo giai đoạn (staged rollout) 10% → 50% → 100% | App public |
| **9. Sau ra mắt** | 12+ | Theo dõi crash, đánh giá, chỉ số giữ chân; OTA sửa lỗi nhỏ; kế hoạch v1.1 | Báo cáo tuần |

> ⚠️ **Đường găng (critical path)**: closed test 14 ngày của Google Play và việc duyệt tài khoản/D-U-N-S (nếu đăng ký tổ chức) — **hãy mở tài khoản ngay tuần 1**.

## Bước từng bước để chạy code ngay hôm nay

```bash
# 1. Cài Node.js 20+ (khuyến nghị 22 LTS)
git clone <repo> && cd Minhnxclaude/mobile
npm install

# 2. Kiểm tra chất lượng
npm run check        # typecheck + 15 unit test

# 3. Chạy thử trên điện thoại thật
npx expo start       # quét QR bằng app Expo Go (Android) hoặc Camera (iOS)
#   - Thông báo đầy đủ cần development build (bước 4), Expo Go chỉ để xem UI nhanh
npx expo start --web # xem nhanh trên trình duyệt

# 4. Development build (đầy đủ tính năng native)
npx eas-cli@latest login
npx eas-cli@latest build --profile development --platform android
```

## Ngân sách tham khảo (chi phí bắt buộc)

| Hạng mục | Chi phí |
|---|---|
| Google Play Developer (một lần) | 25 USD |
| Apple Developer Program (hằng năm) | 99 USD/năm |
| Expo EAS | Gói Free: build có giới hạn số lượt/tháng, xếp hàng chờ; gói trả phí khi cần build nhiều — kiểm tra bảng giá hiện hành tại expo.dev/pricing |
| Tên miền + trang chính sách quyền riêng tư | ~300.000đ/năm (hoặc GitHub Pages miễn phí) |
| Sentry | Gói Developer miễn phí đủ cho giai đoạn đầu |

## Nghi thức quản lý (gợi ý cho trưởng phòng)

- **Sprint 1 tuần**; demo thứ Sáu bằng bản `preview` cài thẳng lên máy.
- **Bảng Kanban**: Backlog → Sẵn sàng → Đang làm → Review → Test → Xong.
- **Definition of Done** cho mỗi tính năng: typecheck sạch, unit test logic, chạy thử trên 1 Android + 1 iPhone, có văn bản tiếng Việt đã duyệt, không giảm accessibility.
- **Báo cáo tuần 5 dòng**: đã xong / tuần tới / rủi ro / chỉ số / cần hỗ trợ.

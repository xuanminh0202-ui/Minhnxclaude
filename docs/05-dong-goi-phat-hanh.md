# 05 · Đóng gói & phát hành lên Google Play và App Store

> Dùng **EAS (Expo Application Services)**: build và ký app trên cloud, **không cần máy Mac** cho iOS.
> Lưu ý: quy định của store thay đổi thường xuyên — luôn đối chiếu trang chính thức tại thời điểm nộp.

## Cài thử nhanh (trước khi lên store)

| Nền tảng | Cách lấy file cài | Cần gì |
|---|---|---|
| **Android** | Tự động: mỗi lần push code vào `mobile/`, GitHub Actions (`.github/workflows/android-apk.yml`) build file `.apk` và đăng ở mục **Releases** của repo. Tải về điện thoại → mở → cho phép "Cài ứng dụng không rõ nguồn" → Cài đặt. Có thể chạy tay ở tab **Actions → Build Android APK → Run workflow**. | Không cần gì thêm, miễn phí |
| **iOS** | Apple không cho cài file `.ipa` chưa ký. Cách nhanh nhất: **Expo Go** (xem README). Cách giống thật: EAS Build + **TestFlight** (Bước 2 và Bước 4 bên dưới). | Tài khoản Apple Developer 99 USD/năm |

> APK từ GitHub Actions ký bằng khóa debug — chỉ để thử nghiệm, **không** dùng để nộp Google Play (bản nộp store build bằng `eas build --profile production`).

## Bước 0 — Chuẩn bị (làm ngay tuần 1)

| Việc | Android | iOS |
|---|---|---|
| Tài khoản | [Google Play Console](https://play.google.com/console) — 25 USD một lần | [Apple Developer Program](https://developer.apple.com/programs/) — 99 USD/năm |
| Loại tài khoản | **Tổ chức** (cần mã D-U-N-S, miễn closed test 14 ngày) hoặc **Cá nhân** (phải closed test) | Tổ chức cần D-U-N-S; cá nhân thì tên người hiện trên store |
| Xác minh | Giấy tờ tùy thân, số điện thoại, (tổ chức) website | Apple ID bật 2FA |
| Định danh app | `vn.nhip.app` (trong `app.json` → `android.package`) | `vn.nhip.app` (`ios.bundleIdentifier`) |

> 💡 Đổi `vn.nhip.app` thành tên miền công ty anh sở hữu (ví dụ `vn.com.fpt.nhip`) **trước lần build đầu** — sau khi lên store không đổi được.

## Bước 1 — Hoàn thiện cấu hình app

`mobile/app.json` đã có sẵn: tên, phiên bản, bundle id, quyền tối thiểu, plugin thông báo, Privacy Manifest iOS, `ITSAppUsesNonExemptEncryption: false` (bỏ qua câu hỏi mã hóa xuất khẩu).

Việc cần làm thêm:
1. **Icon** 1024×1024 PNG không trong suốt → `assets/icon.png`; bộ adaptive icon Android (foreground/background/monochrome).
2. **Splash** → `assets/splash-icon.png`.
3. Đặt `version` = `1.0.0`. Số build (`versionCode`/`buildNumber`) để EAS tự tăng (`autoIncrement` trong `eas.json`).

## Bước 2 — Build

```bash
cd mobile
npx eas-cli@latest login
npx eas-cli@latest init                 # tạo projectId, ghi vào app.json

# Bản thử nội bộ (APK cài thẳng, TestFlight/ad-hoc cho iOS)
npx eas-cli@latest build --profile preview --platform all

# Bản phát hành store (Android ra file .aab, iOS ra .ipa)
npx eas-cli@latest build --profile production --platform all
```

- **Ký số Android**: EAS tự tạo & lưu keystore. **Tải bản sao lưu** (`eas credentials`) và cất két an toàn — mất keystore là mất quyền cập nhật app (trừ khi dùng Play App Signing, khuyến nghị bật).
- **Ký số iOS**: EAS tự tạo Distribution Certificate & Provisioning Profile khi đăng nhập Apple ID.

## Bước 3 — Google Play

1. **Tạo ứng dụng** trong Play Console: tên "Nhịp – Deep Work & Wellbeing", ngôn ngữ mặc định Tiếng Việt, loại *Ứng dụng*, *Miễn phí*.
2. **Thiết lập ứng dụng** (App content) — phải hoàn tất từng mục:
   - Chính sách quyền riêng tư: URL công khai (dùng `docs/store/chinh-sach-quyen-rieng-tu.md`, đăng lên GitHub Pages/website).
   - Quyền truy cập ứng dụng: *Không hạn chế* (không có đăng nhập).
   - Quảng cáo: *Không*.
   - Xếp hạng nội dung: điền bảng câu hỏi IARC → dự kiến "Mọi người / 3+".
   - Đối tượng mục tiêu: 18+ (tránh ràng buộc chính sách trẻ em).
   - **An toàn dữ liệu (Data safety)**: *Không thu thập, không chia sẻ dữ liệu* (vì mọi dữ liệu chỉ ở trên máy). Nếu sau này thêm Sentry/analytics phải cập nhật.
   - **Ứng dụng sức khỏe (Health apps declaration)**: khai báo nhóm *Sức khỏe & thể chất / Quản lý căng thẳng*; khẳng định không phải thiết bị y tế.
   - Quyền `SCHEDULE_EXACT_ALARM`: nếu Google hỏi, giải thích dùng cho hẹn giờ phiên tập trung do người dùng khởi tạo; có thể bỏ quyền này nếu chấp nhận thông báo lệch vài phút.
3. **Store listing** (xem `docs/store/noi-dung-store.md`): mô tả ngắn ≤ 80 ký tự, mô tả đầy đủ ≤ 4000, icon 512×512, ảnh bìa 1024×500, ≥ 2 ảnh chụp điện thoại (khuyến nghị 4–8).
4. **Kiểm thử**:
   - Tài khoản **cá nhân mới**: bắt buộc *Closed testing* với **≥ 12 người thử tham gia liên tục ≥ 14 ngày** trước khi được xin quyền Production.
   - Nộp bản build: `npx eas-cli@latest submit --platform android --profile production` (cần Service Account JSON của Google Cloud — hướng dẫn tại docs.expo.dev/submit/android).
5. **Production**: phát hành theo giai đoạn 10% → 50% → 100%, theo dõi Android Vitals giữa các bước. Thời gian duyệt thường vài giờ đến vài ngày (bản đầu có thể lâu hơn).

## Bước 4 — App Store

1. **App Store Connect** → *My Apps* → *+ New App*: nền tảng iOS, tên, ngôn ngữ chính Tiếng Việt, Bundle ID `vn.nhip.app`, SKU `nhip-ios-001`. Ghi lại **Apple ID của app** (số) → điền vào `eas.json` trường `ascAppId`.
2. Nộp build: `npx eas-cli@latest submit --platform ios --profile production` → build xuất hiện trong **TestFlight**.
3. **TestFlight**: thêm người thử nội bộ (tối đa 100, không cần duyệt); người thử bên ngoài cần duyệt beta (thường < 1 ngày).
4. **Thông tin bắt buộc**:
   - **App Privacy ("nhãn dinh dưỡng")**: *Data Not Collected*.
   - Danh mục: **Health & Fitness** (chính) / Productivity (phụ).
   - Độ tuổi: trả lời bảng câu hỏi → 4+.
   - URL chính sách quyền riêng tư + URL hỗ trợ.
   - Ảnh chụp màn hình: bắt buộc bộ iPhone 6.9" (1320×2868 hoặc 1290×2796); iPad nếu bật `supportsTablet` (hoặc tắt `supportsTablet` để khỏi cần ảnh iPad).
   - Ghi chú cho người duyệt (App Review notes): "Ứng dụng không cần đăng nhập. Tính năng nhịp tim là ước lượng thủ công bằng cách người dùng tự chạm theo mạch, không dùng cảm biến, không phải chẩn đoán y khoa."
5. **Rủi ro bị từ chối & cách tránh**:
   - *Guideline 1.4.1 (an toàn y tế)*: không tuyên bố "đo chính xác", luôn có câu miễn trừ → **đã có trong app**.
   - *Guideline 4.2 (chức năng tối thiểu)*: app có nhiều tính năng thật, không phải web bọc → ổn.
   - *Guideline 5.1.1 (quyền riêng tư)*: chỉ xin quyền thông báo khi người dùng bấm "Bật nhắc nhở" → **đã làm đúng**.
6. **Submit for Review** → thường duyệt trong 24–48 giờ. Chọn *Phát hành thủ công* để chủ động thời điểm ra mắt.

## Bước 5 — Sau phát hành: cập nhật

| Loại thay đổi | Cách phát hành | Thời gian |
|---|---|---|
| Sửa lỗi / chữ trong JavaScript | `npx eas-cli@latest update --channel production -m "Sửa ..."` (OTA, cần thêm `expo-updates`) | Vài phút, không qua duyệt |
| Thêm thư viện native, đổi quyền, đổi icon | Tăng `version` → build production → submit | 1–3 ngày |

**Quy ước phiên bản (SemVer)**: `1.0.x` sửa lỗi, `1.x.0` tính năng mới, `x.0.0` thay đổi lớn.

## Checklist "Sẵn sàng phát hành" (Go / No-go)

- [ ] `npm run check` xanh, không lỗi TypeScript
- [ ] Checklist thủ công `04-kiem-thu-chat-luong.md` đạt 100% trên 1 Android + 1 iPhone thật
- [ ] Icon, splash, ảnh store đã thay bản chính thức
- [ ] Chính sách quyền riêng tư đã có URL công khai
- [ ] Data safety / App Privacy khớp với hành vi thật của app
- [ ] Keystore / chứng chỉ đã sao lưu
- [ ] Sentry đã bật (nếu dùng) và đã cập nhật khai báo dữ liệu tương ứng
- [ ] Kế hoạch trả lời đánh giá & kênh hỗ trợ (email) đã sẵn sàng

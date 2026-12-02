# 06 · Đề xuất cải tiến cho ý tưởng

Góc nhìn kiến trúc sư sản phẩm: ý tưởng gốc của anh (deep work + giảm căng thẳng + nhịp tim + nhắc đi lại, uống nước, tập thể dục) **đúng xu hướng**, nhưng dễ trở thành "app nhắc nhở thứ 10 trên điện thoại". Dưới đây là các điều chỉnh để nó khác biệt và giữ chân người dùng.

## A. Điều chỉnh đã áp dụng ngay trong MVP

| Ý tưởng gốc | Điều chỉnh | Lý do |
|---|---|---|
| "Đo nhịp tim" | Bản đầu dùng **chạm theo mạch** + phân vùng & lời khuyên; camera/wearable để v1.1 | Đo bằng camera (PPG) cần xử lý khung hình native, dễ sai, dễ bị store soi về tuyên bố y tế. Ra mắt nhanh trước, nâng cấp sau |
| "Hẹn giờ đi lại" | Gộp vào **vòng lặp Tập trung → Nghỉ** + nhắc định kỳ | Nghỉ ngay sau phiên tập trung tự nhiên hơn bị ngắt giữa chừng |
| "Nhắc uống nước, tập thể dục" | Chỉ nhắc **trong giờ & ngày làm việc**, lời nhắc ấm áp, xoay vòng nội dung | Lý do số 1 người dùng gỡ app sức khỏe là "nhắc quá nhiều" |
| "Trợ lý sức khỏe tinh thần" | **Check-in 10 giây** + căng thẳng cao thì tự mở bài thở | Phản hồi tức thì có giá trị hơn biểu đồ |
| "Dễ cài đặt" | Không tài khoản, onboarding 3 bước, mặc định hợp lý | Mỗi bước thêm vào mất ~20% người dùng |

## B. Lộ trình cải tiến đề xuất (xếp theo giá trị / công sức)

### v1.1 (tháng 1–2 sau ra mắt) — "Thông minh hơn, ít phiền hơn"
1. **Tạm dừng nhắc nhở khi đang tập trung** — hoãn lời nhắc sang lúc nghỉ. *(Ưu tiên số 1; hiện v1.0 vẫn nhắc trong phiên.)*
2. **Hành động ngay trên thông báo**: nút "Đã uống 💧" ghi nhận không cần mở app (notification categories).
3. **Thống kê tuần**: biểu đồ phút tập trung, tâm trạng vs. số giờ tập trung, nhịp tim trước/sau khi thở — *"bằng chứng"* để người dùng thấy app có tác dụng.
4. **OTA update** (`expo-updates`) + Sentry.

### v1.2 — "Kết nối cơ thể"
5. **Apple Health / Health Connect**: đọc nhịp tim lúc nghỉ, **HRV**, bước chân từ đồng hồ → điểm "Sẵn sàng tập trung" mỗi sáng.
6. **Đo nhịp tim bằng camera** (ngón tay che camera + đèn flash) bằng `react-native-vision-camera` + frame processor.
7. **Widget màn hình chính & Live Activity / thông báo đang chạy** cho đồng hồ tập trung.

### v2.0 — "Trợ lý thật sự"
8. **AI Coach hằng tuần** (dùng Claude API): đọc dữ liệu tổng hợp *ẩn danh, có đồng ý*, viết nhận xét tiếng Việt kiểu: *"Tuần này anh tập trung tốt nhất 9–11h sáng thứ Ba–Năm; chiều thứ Hai căng thẳng cao sau họp — thử đặt 1 phiên thở 2 phút sau mỗi cuộc họp."*
9. **Đồng bộ lịch (Google/Outlook)**: tự gợi ý khối Deep Work vào khoảng trống, nhắc thở 2 phút trước cuộc họp quan trọng.
10. **Âm thanh nền** (mưa, quán cà phê, tiếng ồn trắng/nâu) cho phiên tập trung.

### Hướng B2B — cơ hội lớn nhất
11. **Nhịp for Teams**: doanh nghiệp (ví dụ chương trình sức khỏe nhân viên ở các công ty công nghệ lớn) mua theo đầu người:
    - Thử thách nhóm "10.000 phút tập trung", "8 cốc nước mỗi ngày".
    - Bảng điều khiển **ẩn danh, tổng hợp** cho HR: chỉ số căng thẳng trung bình theo phòng ban → phát hiện sớm nguy cơ burnout.
    - "Giờ vàng không họp" đồng bộ cả đội.
    - Lợi thế: một khách hàng doanh nghiệp = hàng nghìn người dùng, doanh thu ổn định hơn bán lẻ.
    - ⚠️ Cần thiết kế quyền riêng tư cực kỹ: nhân viên phải tin rằng quản lý **không** xem được dữ liệu cá nhân.

## C. Rủi ro & cách giảm thiểu

| Rủi ro | Mức | Giảm thiểu |
|---|---|---|
| Store từ chối vì tuyên bố y tế | Trung bình | Ngôn ngữ "tham khảo / hỗ trợ lối sống", không dùng từ "chẩn đoán", "điều trị" |
| Android (Xiaomi, Oppo, Samsung) chặn thông báo nền | Cao | Màn hướng dẫn tắt tối ưu pin theo hãng; dùng exact alarm cho đồng hồ tập trung |
| Người dùng bỏ app sau 1 tuần | Cao | Chuỗi ngày, điểm cân bằng, thống kê tuần, nhắc ít nhưng đúng lúc |
| Giới hạn 64 thông báo iOS | Đã xử lý | Thuật toán ngân sách trong `lib/schedule.ts` |
| Rò rỉ dữ liệu sức khỏe | Thấp (v1.0 không máy chủ) | Khi có cloud: mã hóa, tối thiểu hóa dữ liệu, rà soát theo Luật Bảo vệ dữ liệu cá nhân |

## D. Gợi ý cho chính anh với vai trò trưởng phòng

- Dùng chính dự án này làm **bài tập thực hành quản lý**: viết PRD → chia sprint → đo KPI → báo cáo tuần. Mỗi tài liệu trong `docs/` là một mẫu có thể tái dùng cho dự án khác của phòng.
- Thử nghiệm **nội bộ phòng kỹ thuật trước**: 4 tuần, đo phút tập trung & mức căng thẳng tự báo cáo trước/sau → có số liệu thật để trình bày với lãnh đạo nếu muốn mở rộng thành chương trình sức khỏe nội bộ.

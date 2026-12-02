# 01 · Tầm nhìn sản phẩm — "Nhịp"

> **Nhịp — Deep Work & Wellbeing**: trợ lý giúp dân văn phòng *làm việc sâu, nghỉ đúng lúc, giữ tinh thần nhẹ nhàng*.
> Tên "Nhịp" gói cả 3 ý: nhịp làm việc (deep work), nhịp tim (sức khỏe), nhịp sống (cân bằng).

## 1. Vấn đề

| Nỗi đau | Biểu hiện | Hệ quả |
|---|---|---|
| Phân mảnh sự chú ý | Chat, email, họp liên tục; trung bình chuyển ngữ cảnh vài phút/lần | Không có khối thời gian để làm việc khó |
| Ngồi lâu, quên nước | 8–10 giờ ngồi, uống < 1 lít/ngày | Mỏi cổ vai gáy, mệt, giảm tập trung buổi chiều |
| Căng thẳng tích tụ | Deadline, họp căng thẳng, không có "nút xả" | Kiệt sức (burnout), nghỉ việc |
| App sức khỏe quá phức tạp | Phải tạo tài khoản, nhập nhiều thông tin, nhắc nhở dày đặc gây phiền | Gỡ app sau 1 tuần |

## 2. Người dùng mục tiêu (persona)

1. **Lan, 28 tuổi — Kỹ sư phần mềm**: cần 2–3 khối 90 phút để code, hay quên uống nước, căng thẳng trước release.
2. **Minh, 38 tuổi — Trưởng phòng**: lịch họp dày, cần "khoảng thở" giữa các cuộc họp, muốn làm gương về cân bằng cho đội.
3. **Hà, 22 tuổi — Sinh viên ôn thi**: dùng Pomodoro, cần nhắc nghỉ mắt, dễ lo âu mùa thi.

## 3. Đề xuất giá trị (Value proposition)

- **30 giây là dùng được**: không đăng ký tài khoản, 3 bước onboarding.
- **Một vòng lặp duy nhất**: *Tập trung → Nghỉ (đứng dậy, uống nước) → Thở → Tập trung*. Mọi tính năng phục vụ vòng lặp này.
- **Nhắc nhở biết điều**: chỉ trong giờ làm, ngày làm; lời nhắc ấm áp, không phán xét.
- **Riêng tư tuyệt đối**: dữ liệu sức khỏe nằm trên máy, không máy chủ.

## 4. Phạm vi MVP (v1.0 — ĐÃ CODE trong thư mục `mobile/`)

| # | Tính năng | Mô tả | Trạng thái |
|---|---|---|---|
| F1 | Onboarding 3 bước | Tên, mục tiêu, giờ làm việc + xin quyền thông báo | ✅ |
| F2 | Phiên tập trung | Pomodoro 25/5, Deep 50/10, Chu kỳ 90/20; ghi "ý định" phiên; giữ màn hình sáng; thông báo khi hết giờ kể cả app ở nền | ✅ |
| F3 | Thở thư giãn | 4 bài: thở hộp, cộng hưởng 5.5, 4-7-8, thở dài sinh lý; vòng tròn co giãn + rung nhẹ; tôn trọng "Giảm chuyển động" | ✅ |
| F4 | Nhắc nhở thông minh | Uống nước, vận động, nghỉ mắt 20-20-20, thở; theo khung giờ & ngày làm việc | ✅ |
| F5 | Đo nhịp tim | Chạm theo mạch 15 giây, lọc nhiễu, phân vùng + lời khuyên | ✅ |
| F6 | Check-in cảm xúc | Tâm trạng 1–5, căng thẳng 1–5, ghi chú; căng thẳng cao → tự mở bài thở | ✅ |
| F7 | Hôm nay | Điểm cân bằng 0–100, chuỗi ngày, tiến độ tập trung / nước / vận động | ✅ |
| F8 | Cài đặt & quyền riêng tư | Giờ làm, ngày làm, bật/tắt & tần suất nhắc, xóa dữ liệu | ✅ |

**Ngoài phạm vi v1.0** (có trong lộ trình — xem `06-de-xuat-cai-tien.md`): đo nhịp tim bằng camera, đồng bộ Apple Health / Health Connect, widget, AI coach, tài khoản & đồng bộ đám mây, gói doanh nghiệp.

## 5. Chỉ số thành công (North Star & KPI)

- **North Star**: *Số phút tập trung sâu hoàn thành mỗi tuần trên mỗi người dùng hoạt động.*
- KPI phụ:
  - Kích hoạt: % người hoàn thành onboarding và 1 phiên tập trung trong ngày đầu ≥ 60%
  - Giữ chân: D1 ≥ 40%, D7 ≥ 20%, D30 ≥ 10% (mức tốt của app sức khỏe)
  - Tỷ lệ cho phép thông báo ≥ 70%
  - Tỷ lệ tắt nhắc nhở trong tuần đầu ≤ 25% (đo mức "phiền")
  - Đánh giá store ≥ 4.5★
  - Crash-free sessions ≥ 99.5%

## 6. Mô hình kinh doanh (đề xuất)

| Gói | Giá tham khảo | Nội dung |
|---|---|---|
| Miễn phí | 0đ | Toàn bộ MVP — đủ dùng hằng ngày |
| Nhịp Plus | 39.000đ/tháng · 299.000đ/năm | Thống kê dài hạn, bài thở & âm thanh nền nâng cao, widget, đồng bộ đồng hồ, AI coach tuần |
| Nhịp for Teams (B2B) | theo đầu người | Bảng điều khiển ẩn danh cho HR, thử thách nhóm, "giờ không họp" chung |

> Khuyến nghị: ra mắt **miễn phí hoàn toàn** 3 tháng đầu để lấy đánh giá & dữ liệu giữ chân, sau đó mới bật Plus.

## 7. Đối thủ & khác biệt

| Nhóm | Ví dụ | Điểm mạnh | Khoảng trống Nhịp lấp vào |
|---|---|---|---|
| Hẹn giờ tập trung | Forest, Focus To-Do | Gamification | Không chăm sóc sức khỏe thể chất / cảm xúc |
| Thiền / thở | Calm, Headspace | Nội dung chất lượng | Đắt, tiếng Anh, không gắn với công việc |
| Nhắc uống nước | Water Reminder | Đơn giản | Đơn chức năng, nhắc cả khi đang tập trung |
| Wearable | Apple Watch, Garmin | Đo chính xác | Cần thiết bị đắt tiền |

**Định vị**: *"Bản tiếng Việt, gọn nhẹ, gắn sức khỏe vào chính nhịp làm việc."*

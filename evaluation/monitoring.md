# Monitoring và metric sử dụng

> Dùng cho đề 4.3 (10 điểm) và báo cáo mục 2.6. Đề yêu cầu ít nhất **1 khía cạnh tương tác người dùng** và **1 khía cạnh độ tin cậy kỹ thuật**, có **giải thích, diễn giải và hạn chế**. Chỉ chụp dashboard là không đủ.

## 1. Công cụ

| Công cụ | Dùng để | Cấu hình |
|---|---|---|
| Firebase Analytics | Event hành vi (bảng ở `docs/decisions.md` mục 7) | Project `savecue-ec421`, app `com.savecue.app`; tham số phải đăng ký custom definitions: [firebase-custom-definitions.md](firebase-custom-definitions.md) |
| Firebase Crashlytics | Crash, lỗi nghiêm trọng | Cùng project `savecue-ec421`; báo cáo crash gửi ở lần mở app tiếp theo |
| UptimeRobot | Uptime của API `/health`, mỗi 5 phút; đồng thời giữ server Render không ngủ (xem I-01 trong [improvements.md](improvements.md)) | Monitor HTTP(s) `https://savecue-metadata.onrender.com/health`, báo email khi sập. Đo từ châu Âu nên thời gian phản hồi cao hơn người dùng ở Việt Nam: dùng cho uptime, không dùng cho M6 |
| Log backend (host `savecue-metadata.onrender.com`) | Mã trả về, thời gian xử lý `/metadata` (`metadata_resolved`, `durationMs`) | |
| Quan sát user test | Bổ sung cho số liệu (đề cho phép) | `user-testing/` |

**Quyền riêng tư:** event không chứa URL, tiêu đề hay alias, chỉ `source` (kiểm tra ở TC-AN-10).

**Khoảng thời gian thu:** __/12 – __/12/2026 · Phiên bản: v______ · Số thiết bị: __

> Lọc bỏ thiết bị của nhóm phát triển (DebugView/test) khỏi số liệu phân tích, hoặc ghi rõ đã lọc thế nào.

## 2. Câu hỏi cần trả lời → metric

| # | Câu hỏi về sản phẩm | Khía cạnh | Metric | Cách tính | Nguồn |
|---|---|---|---|---|---|
| M1 | Người dùng có lưu được nội dung không, nhất là qua Chia sẻ? | Tương tác | Tỷ lệ lưu thành công | `save_success` / (`save_success` + `save_failed`); tách theo `entry` | Analytics |
| M2 | Người dùng có tìm lại được nội dung không? | Tương tác | Tỷ lệ tìm → mở; thời gian tìm | `search_result_opened` / `bookmark_search`; trung vị `time_to_open_ms` | Analytics + T3 |
| M3 | Đổi trạng thái nhanh trên thẻ (C1) có được dùng? | Tương tác | Tỷ lệ `status_changed` theo `entry=card` | card / (card + detail) | Analytics + T4 |
| M4 | Nhắc nhở có đưa người dùng quay lại? | Tương tác | Tỷ lệ mở từ nhắc; tỷ lệ cấp quyền | `reminder_opened` / `reminder_set`; `notification_permission.granted` | Analytics |
| M5 | Lấy metadata có đáng tin? | Độ tin cậy | Tỷ lệ lỗi theo nguồn | `metadata_failed` / số lần gọi, tách `source`, `code` | Analytics + log backend |
| M6 | API có đủ nhanh? | Hiệu năng | Thời gian phản hồi p50 / p95 | `durationMs` trong log | Log backend |
| M7 | App có ổn định? | Độ tin cậy | Crash-free users, số crash | Crashlytics | Crashlytics |
| M8 | Người dùng có quay lại? | Duy trì | Người dùng quay lại sau ≥ 1 ngày | Báo cáo Retention / số ngày hoạt động | Analytics |

## 3. Kết quả

| # | Mục tiêu đặt trước | Kết quả | n | Đạt? |
|---|---|---|---:|---|
| M1 | ≥ 90% | | | |
| M2 | ≥ 80% mở được; < 30 s | | | |
| M3 | > 50% qua thẻ | | | |
| M4 | ≥ 50% | | | |
| M5 | < 20% (trừ Facebook, ghi riêng) | | | |
| M6 | p95 < 5 s | | | |
| M7 | 0 crash trong buổi test | | | |
| M8 | — (chỉ quan sát) | | | |

> Mục tiêu đặt **trước** khi thu số liệu. Sửa lại nếu nhóm thống nhất mức khác, ghi lý do.

Ảnh dashboard / export: `monitoring-evidence/` (đặt tên `M1-save-funnel.png`…).

## 4. Diễn giải

Viết cho từng metric quan trọng theo khung sau:

### M_ — ______
- **Kết quả:**
- **Ý nghĩa:** (đối chiếu với quan sát user test, ví dụ "khớp với việc 2/5 người tìm nút Lưu lâu")
- **Hành động:** (giữ / sửa / theo dõi thêm, link `improvements.md`)

## 5. Hạn chế

- Số người dùng ít (n = __), thời gian thu ngắn (__ ngày) → chỉ là chỉ báo, không kết luận thống kê.
- Retention tuần 2 (đã đặt trong Business Canvas) **không đo được** trước hạn nộp 25/12.
- Firebase Analytics có độ trễ (dashboard thường cập nhật sau vài giờ); DebugView dùng cho kiểm tra, không phải số liệu thật.
- Một phần dữ liệu đến từ buổi test có hướng dẫn, khác với dùng tự nhiên.
- Thiết bị tắt mạng có thể gửi event muộn hoặc mất event.
- ______

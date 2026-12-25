# Monitoring và metric sử dụng

> Dùng cho đề 4.3 (10 điểm) và báo cáo mục 2.6. Đề yêu cầu ít nhất **1 khía cạnh tương tác người dùng** và **1 khía cạnh độ tin cậy kỹ thuật**, có **giải thích, diễn giải và hạn chế**. Chỉ chụp dashboard là không đủ.

## 1. Công cụ

| Công cụ | Dùng để | Cấu hình |
|---|---|---|
| Firebase Analytics | Event hành vi (bảng ở `docs/decisions.md` mục 7) | Project `savecue-ec421`, app `com.savecue.app`; tham số phải đăng ký custom definitions: [firebase-custom-definitions.md](firebase-custom-definitions.md) |
| Firebase Crashlytics | Crash, lỗi nghiêm trọng | Cùng project `savecue-ec421`; báo cáo crash gửi ở lần mở app tiếp theo |
| UptimeRobot | Uptime của API `/health`, mỗi 5 phút; đồng thời giữ server Render không ngủ (xem I-01 trong [improvements.md](improvements.md)) | Monitor HTTP(s) `https://savecue-metadata.onrender.com/health`, báo email khi sập. Đo từ châu Âu nên thời gian phản hồi cao hơn người dùng ở Việt Nam: dùng cho uptime, không dùng cho M6 |
| Log backend (host `savecue-metadata.onrender.com`) | Mã trả về, thời gian xử lý `/metadata` (`metadata_resolved`, `durationMs`) | Chờ số liệu từ thành viên backend |
| Quan sát user test | Bổ sung cho số liệu (đề cho phép) | `user-testing/` |

**Quyền riêng tư:** event không chứa URL, tiêu đề hay alias, chỉ `source` (kiểm tra ở TC-AN-10).

**Khoảng thời gian thu:** Analytics 21–25/12/2026; Crashlytics 19–25/12/2026; người dùng quay lại 18–24/12/2026. Phiên bản APK kiểm thử: 1.0.0 (1), EAS preview, commit `459cd55`. Báo cáo Analytics có 19 người dùng; chưa xác định số thiết bị vật lý hoặc lọc riêng phiên bản.

> Số liệu tổng hợp chưa lọc riêng người dùng nội bộ. DebugView chỉ dùng làm minh chứng kiểm thử, không cộng vào số liệu tổng hợp.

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

### 3.1. Số liệu tổng hợp

Trong khoảng 21–25/12/2026, Analytics ghi nhận 873 sự kiện, 19 người dùng hoạt động, 19 người dùng mới và 45,95 sự kiện/người dùng hoạt động. Có 38 sự kiện `session_start`. Cả 11 loại sự kiện nghiệp vụ đã xuất hiện.

| Sự kiện | Số lượt | Số người dùng |
|---|---:|---:|
| bookmark_search | 81 | 10 |
| content_opened | 70 | 13 |
| save_success | 66 | 14 |
| status_changed | 61 | 13 |
| share_received | 52 | 13 |
| reminder_set | 30 | 11 |
| reminder_opened | 15 | 9 |
| notification_permission | 9 | 8 |
| metadata_failed | 4 | 1 |
| search_result_opened | 4 | 3 |
| save_failed | 2 | 2 |

Minh chứng: [Báo cáo sự kiện](monitoring-evidence/firebase-events-overview.webp), [Tổng quan người dùng](monitoring-evidence/firebase-active-users.webp).

### 3.2. Đối chiếu mục tiêu M1–M8

| # | Mục tiêu đặt trước | Kết quả | n | Đạt? |
|---|---|---|---|---|
| M1 | ≥ 90% | 66/(66+2) = 97,06%; chưa tách theo entry | 68 event lưu | Đạt sơ bộ trên event ghi nhận |
| M2 | ≥ 80% mở được; < 30 s | 4/81 = 4,94% theo tỷ số event (không phải tỷ lệ hoàn thành, xem mục 4); chưa có trung vị thời gian | 81 search, 4 open | Chưa đánh giá được: cách ghi event làm tỷ số thấp hơn thực tế |
| M3 | > 50% qua thẻ | 61 lượt đổi trạng thái; chưa phân loại card/detail | 61 event | Chưa xác định |
| M4 | ≥ 50% | 15/30 = 50%; chưa có tỷ lệ cấp quyền | 30 set, 15 open | Đạt sơ bộ theo tỷ số event |
| M5 | < 20% (trừ Facebook, ghi riêng) | 4 lỗi từ 1 người dùng; thiếu tổng lượt gọi và phân loại nguồn | 4 event lỗi | Chưa xác định |
| M6 | p95 < 5 s | Chưa có p50/p95 từ log backend | Chưa có | Pending |
| M7 | 0 crash trong buổi test | Dashboard 100% crash-free users và sessions (19–25/12); chưa thấy dữ liệu crash | Chưa có mẫu số Crashlytics | Tín hiệu tích cực; chưa xác minh riêng buổi test |
| M8 | — (chỉ quan sát) | 18 người dùng mới, 6 người dùng quay lại (18–24/12) | 6 returning users | Đã quan sát; chưa xác minh quay lại sau ≥ 1 ngày |

Giữ nguyên mục tiêu đặt trước. n trong bảng là số event hoặc người dùng tùy metric, không phải số người tham gia user test.

### 3.3. Kiểm thử hệ thống monitoring

| Giai đoạn | Kết quả | Minh chứng |
|---|---|---|
| MON-A – Môi trường | PASS | [EAS build](monitoring-evidence/E01a-build-environment.webp) |
| MON-B – Bookmark | PASS | [Bookmark events](monitoring-evidence/E02-bookmark-events.webp) |
| MON-C – Search & Status | PASS | [Search events](monitoring-evidence/E03-search-status-events.webp) |
| MON-D – Reminder | PASS | [Thông báo Android](monitoring-evidence/E04a-android-notification.webp), [Reminder events](monitoring-evidence/E04b-reminder-events.webp) |
| MON-E – Error Monitoring | FAIL ban đầu; retest I-10 xác minh tracking validation và hồi quy; tiêu chí phụ chưa đủ minh chứng | [Trước sửa](monitoring-evidence/E07a-error-monitoring.webp), [UI sau sửa](monitoring-evidence/I10-01-validation-after.webp), [save_failed](monitoring-evidence/I10-02-save-failed-reason.webp), [save_success](monitoring-evidence/I10-03-save-success-regression.webp) |
| MON-F – Crashlytics | Pending kiểm thử chủ động fatal/non-fatal | [Dashboard](monitoring-evidence/firebase-crashlytics.webp) |
| MON-G – Tổng hợp | Đã tổng hợp dữ liệu hiện có | [Events](monitoring-evidence/firebase-events-overview.webp) |

MON-E: UI từ chối chuỗi sai định dạng nhưng không ghi nhận save_failed trong lần thử. URL đúng định dạng nhưng không truy cập được vẫn có thể được lưu theo thiết kế local-first; không đồng nhất lỗi truy cập với lỗi lưu. Báo cáo tổng hợp có save_failed và metadata_failed, chứng minh event đã được tiếp nhận ở một số trường hợp, không chứng minh lỗi thiếu tracking đã được sửa. Lỗi này (MON-BUG-01) đã được sửa trong v1.0.1 (backlog A7, SaveCue-Android #14) và đã kiểm lại trên DebugView ngày 25/12: `save_failed` lúc 15:33:46 và 15:33:52, quan sát `reason=invalid_url`; `save_success` lúc 15:37:02 với `entry=manual` khi lưu `https://example.com`. Người kiểm thử xác nhận hoàn thành bước bổ sung, nhưng chưa có ảnh riêng `save_failed.entry` hoặc đối chiếu số lần nhấn để xác minh chống trùng. APK trên máy Thịnh thuộc v1.0.1 hoặc mới hơn: DebugView ghi nhận `save_failed` với `reason=invalid_url`, hành vi được bổ sung từ bản sửa A7 trong v1.0.1. File APK v1.0.1 đã kiểm tra cũng có `versionName=1.0.0`, `versionCode=1`, nên hai giá trị này không phân biệt được các bản phát hành. Xem I-10 trong [improvements.md](improvements.md).

## 4. Diễn giải

### M1 — Lưu nội dung
- **Kết quả:** 66 lượt lưu thành công, 2 lượt lỗi ghi nhận; 14/19 người dùng có event lưu thành công (73,68%). Có 52 lượt nhận chia sẻ.
- **Ý nghĩa:** Luồng lưu được sử dụng; tỷ lệ 97,06% có thể cao hơn thực tế do thiếu tracking validation. Không dùng số share_received làm mẫu số của mọi lượt lưu.
- **Hành động:** Đã bổ sung tracking ở nhánh validation và xác minh chức năng chính qua I-10. Tiếp tục phân tích theo entry khi có dữ liệu mới; không tính lại M1 lịch sử từ DebugView.

### M2 — Tìm lại nội dung
- **Kết quả:** 81 lượt tìm, 4 lượt mở kết quả; 70 lượt mở nội dung từ mọi luồng.
- **Ý nghĩa:** Tìm kiếm được sử dụng. Tỷ số 4,94% không phải tỷ lệ hoàn thành tác vụ và có thể thấp hơn thực tế, do cách ghi event (đối chiếu `HomeScreen.tsx` của SaveCue-Android):
  - `bookmark_search` được ghi mỗi khi từ khóa hoặc bộ lọc ngừng thay đổi, nên một lần tìm có gõ, sửa và bật bộ lọc sinh nhiều event (mẫu số bị thổi lên).
  - `search_result_opened` chỉ được ghi khi bấm **"Chi tiết"** trên thẻ kết quả. Bấm "Mở" để mở thẳng nội dung, hoặc đổi trạng thái ngay trong kết quả, không được tính (tử số bị thiếu). 70 lượt `content_opened` ghi nhận từ mọi luồng, không xác định được bao nhiêu lượt đến từ tìm kiếm.
- **Hành động:** Bản sau ghi `search_result_opened` cả khi mở nội dung từ kết quả tìm, và gom các event tìm trong một phiên thành một lượt; đăng ký `time_to_open_ms`. Trước đó, đánh giá khả năng tìm lại bằng task T3 của user test thay vì tỷ số này.

### M3 — Đổi trạng thái
- **Kết quả:** 61 lượt từ 13 người dùng (68,42% tổng người dùng), trung bình 4,7 lượt/người thực hiện.
- **Ý nghĩa:** Tính năng được sử dụng nhưng chưa biết tỷ lệ thao tác trực tiếp trên thẻ.
- **Hành động:** Đăng ký entry và đối chiếu T4. [Chi tiết status_changed](monitoring-evidence/firebase-status-changed.webp).

### M4 — Nhắc nhở
- **Kết quả:** 30 lượt đặt từ 11 người dùng, 15 lượt mở từ 9 người dùng; 9 event quyền thông báo từ 8 người dùng.
- **Ý nghĩa:** Có tương tác quay lại qua reminder. Tỷ số 50% không phải tỷ lệ giao thông báo hay tỷ lệ mở theo từng lịch nhắc; có thể có lịch sửa, hủy hoặc chưa đến hạn.
- **Hành động:** Retest I-04 ngày 25/12 trên Xiaomi 2211133C (Android 15, API 35): 3/3 lời nhắc quan sát đúng phút 15:18, 15:19, 15:20; foreground là thông báo trong app, background và lock screen là thông báo hệ thống. I-05 xác minh một phần nội dung. Xem [improvements.md](improvements.md) và [test-report.md](test-report.md). Không thay đổi M4 lịch sử; tiếp tục theo dõi granted.

### M5–M6 — Độ tin cậy và hiệu năng API
- **Kết quả:** 4 event metadata_failed từ một người dùng. Chưa có tổng lượt gọi, phân loại Facebook hoặc p50/p95. Uptime: UptimeRobot báo Up 100%, 0 sự cố từ 23/12 ([log](test-evidence/2026-12-23-apk-size-and-api-uptime.txt), chưa có ảnh chụp); `/health` trả 200 ở các lần kiểm 23–25/12 ([log 25/12](test-evidence/2026-12-25-apk-v1.0.1-static-check.txt)).
- **Ý nghĩa:** Đã quan sát lỗi kỹ thuật, nhưng không thể tính tỷ lệ lỗi hoặc kết luận API đạt mục tiêu hiệu năng.
- **Hành động:** Thành viên backend bổ sung log cùng kỳ, phân loại nguồn/mã lỗi, thời gian xử lý và ảnh chụp UptimeRobot.

### M7 — Độ ổn định
- **Kết quả:** Crashlytics hiển thị 100% crash-free users và sessions; biểu đồ Trends chưa có dữ liệu crash. [Minh chứng](monitoring-evidence/firebase-crashlytics.webp).
- **Ý nghĩa:** Tín hiệu ổn định ban đầu trong phạm vi dữ liệu dashboard, không chứng minh ứng dụng không thể crash.
- **Hành động:** Kiểm thử chủ động fatal/non-fatal trên bản kiểm thử riêng khi có điều kiện; không đưa nút gây crash vào APK phát hành.

### M8 — Người dùng quay lại
- **Kết quả:** 18 người dùng mới và 6 người dùng quay lại trong 18–24/12. [Minh chứng](monitoring-evidence/firebase-retention.webp).
- **Ý nghĩa:** Có dấu hiệu sử dụng lặp lại; hai nhóm có thể trùng nhau, không tính 6/18 thành retention rate. Khoảng thời gian khác báo cáo Events.
- **Hành động:** Theo dõi cohort theo ngày và tuần 2 sau khi đủ thời gian.

## 5. Hạn chế

- Mẫu Analytics nhỏ (19 người dùng, 5 ngày lịch); chưa tách người dùng nội bộ, chưa xác định số thiết bị vật lý hoặc lọc riêng phiên bản APK.
- Retention tuần 2 chưa đo được trước hạn nộp. Chỉ số returning users chưa chứng minh khoảng cách ít nhất một ngày.
- Analytics có độ trễ, ngày 25/12 có thể chưa đầy đủ; thiết bị offline có thể gửi event muộn hoặc mất event.
- DebugView là minh chứng kiểm thử, không phải dữ liệu hành vi tự nhiên. Một phần dữ liệu tổng hợp có thể đến từ kiểm thử có hướng dẫn.
- Tại thời điểm kiểm tra, danh sách phương diện tùy chỉnh trống (0/0). [Minh chứng](monitoring-evidence/firebase-custom-definitions-before.webp). Chưa có dữ liệu tổng hợp entry, granted, reason và time_to_open_ms; cần kiểm tra riêng tab chỉ số tùy chỉnh. Đăng ký mới không hồi tố báo cáo lịch sử; chưa xác nhận đã cấu hình hoặc thu được dữ liệu sau cải tiến.
- MON-E: tracking validation đã sửa và xác minh chức năng chính, hồi quy; tiêu chí phụ chưa đủ minh chứng. M1 lịch sử giữ nguyên, có thể cao hơn thực tế. APK retest thuộc v1.0.1 hoặc mới hơn dựa trên event `save_failed` với `reason=invalid_url` của bản sửa A7; cùng version giữa các release làm hạn chế phân tách Analytics/Crashlytics. MON-F chưa kiểm thử chủ động. M5/M6 chờ log backend.
- M2 bị ảnh hưởng bởi cách ghi event (mục 4, M2): tỷ số tìm → mở có thể thấp hơn thực tế, không phải cận dưới đã chứng minh. Chưa có đối chiếu định lượng với kết quả T3/T4 của user test trong bản cập nhật này.
- Các tham số nghiệp vụ được thiết kế không chứa URL, tiêu đề hay alias; ảnh minh chứng cần rà soát thông tin cá nhân trước khi công khai.

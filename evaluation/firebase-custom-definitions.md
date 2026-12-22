# Đăng ký custom definitions trên Firebase Analytics

Firebase chỉ hiện **tổng số lần** của mỗi sự kiện. Muốn tách theo tham số (ví dụ `save_failed` do
`invalid_url` hay `error`, `metadata_failed` ở nguồn nào), từng tham số phải được đăng ký thành
custom dimension hoặc custom metric.

> **Hạn chót: trước buổi user test 24/12.** Firebase chỉ tính tham số **từ lúc đăng ký trở đi**,
> không tính ngược cho dữ liệu cũ.

- Project Firebase: `savecue-ec421`. Console: https://console.firebase.google.com/project/savecue-ec421
- Người làm cần quyền **Editor** trở lên. Viewer chỉ xem được, không tạo được.
- Nguồn sự kiện và tham số: `src/analytics/events.ts` trong repo SaveCue-Android.

## Cách làm

1. Firebase Console → **Analytics** → **Custom definitions**.
2. Tab **Custom dimensions** → **Create custom dimension**:
   - *Dimension name*: cột "Tên hiển thị" bên dưới.
   - *Scope*: **Event**.
   - *Event parameter*: gõ **đúng từng ký tự** như cột "Event parameter".
3. Tab **Custom metrics** → **Create custom metric**, làm tương tự và chọn đơn vị theo bảng.

## Custom dimensions (Scope: Event)

| # | Tên hiển thị | Event parameter | Giá trị | Có trong sự kiện | Dùng cho |
|---|---|---|---|---|---|
| 1 | Source | `source` | youtube, tiktok, facebook, web, device | share_received, save_success, metadata_failed, content_opened | M1, M5 |
| 2 | Entry | `entry` | share, manual / card, detail | save_success, save_failed, status_changed | M1, M3 |
| 3 | Fail reason | `reason` | invalid_url, no_url, error | save_failed | M1 |
| 4 | Metadata error | `code` | mã HTTP (422, 504…), timeout, network, unknown | metadata_failed | M5 |
| 5 | Status from | `from` | UNREAD, IN_PROGRESS, DONE | status_changed | M3 |
| 6 | Status to | `to` | UNREAD, IN_PROGRESS, DONE | status_changed | M3 |
| 7 | Opened in | `opened_in` | app, browser, failed | content_opened | (phụ) |
| 8 | Has query | `has_query` | 1 / 0 | bookmark_search | M2 |
| 9 | Has filter | `has_filter` | 1 / 0 | bookmark_search | M2 |
| 10 | Has alias | `has_alias` | 1 / 0 | save_success | (phụ) |
| 11 | Permission granted | `granted` | 1 / 0 | notification_permission | M4 |

Giá trị true/false được app gửi dưới dạng số 1/0, vì Firebase không nhận kiểu boolean.

## Custom metrics (Scope: Event)

| # | Tên hiển thị | Event parameter | Đơn vị | Có trong sự kiện | Dùng cho |
|---|---|---|---|---|---|
| 1 | Result count | `result_count` | Standard | bookmark_search | M2 |
| 2 | Time to open | `time_to_open_ms` | Milliseconds | search_result_opened | M2 |
| 3 | Tag count | `tag_count` | Standard | save_success | (phụ) |

## Kiểm tra sau khi đăng ký

- [ ] Đủ 11 dimension và 3 metric trong Custom definitions, tên tham số không sai chính tả.
- [ ] Bật DebugView cho máy test:
      `adb shell setprop debug.firebase.analytics.app com.savecue.app`
- [ ] Trên APK mới: lưu 1 link qua Chia sẻ, lưu 1 link thủ công, tìm kiếm rồi mở 1 kết quả,
      đổi trạng thái 1 bookmark.
- [ ] Trong DebugView, các sự kiện `save_success`, `bookmark_search`, `search_result_opened` và
      `status_changed` hiện ra kèm đúng tên tham số như bảng.
- [ ] Tắt debug: `adb shell setprop debug.firebase.analytics.app .none.`
- [ ] Chụp màn hình Custom definitions và DebugView, lưu vào `monitoring-evidence/`
      (`custom-definitions.png`, `debugview-events.png`).

## Lưu ý khi đọc số liệu

- Báo cáo **Events** chậm tới 24 giờ. Dữ liệu ngày 24/12 có thể đến 25/12 mới đủ. **Realtime** và
  **DebugView** thì gần như tức thì.
- Không có sự kiện đếm số lần *gọi* API metadata, nên M5 chỉ có tử số (`metadata_failed`). Mẫu số
  lấy từ số lần lưu link (`save_success` có `source` khác `device`) hoặc từ log backend.
- App không gửi URL, tiêu đề, alias hay nội dung tìm kiếm; chỉ gửi các tham số trong bảng.
- Sự kiện `reminder_set`, `reminder_opened` và `notification_permission` chỉ có dữ liệu khi tính
  năng nhắc nhở được làm xong.

| Người làm | Ngày | Ghi chú |
|---|---|---|
| | | |

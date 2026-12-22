# Test case thủ công

> Viết theo các màn hình trên nhánh `Android-UI` (22/12): Home, AddBookmark, BookmarkDetail, EditBookmark, TagManagement, Notification, Settings.
> Dữ liệu test: xem [test-data.md](test-data.md). Khi có bản code mới, rà lại các bước.

**Thông tin lần chạy**

| | |
|---|---|
| Phiên bản APK | v______ (commit `______`) |
| Thiết bị 1 | ______ · Android __ · API __ |
| Thiết bị 2 | ______ · Android __ · API __ |
| Backend | URL ______ |
| Người test | ______ |
| Ngày | ______ |

**Kết quả:** `Đạt` · `Lỗi` (ghi link issue) · `Chặn` (không test được, ghi lý do) · `Bỏ qua` (tính năng để sau)

**Mức ưu tiên:** `P1` luồng chính, bắt buộc đạt trước khi phát hành · `P2` quan trọng · `P3` phụ

---

## 1. Lưu nội dung

| Mã | Ưu tiên | Kịch bản | Các bước | Mong đợi | Thực tế | Kết quả | Issue |
|---|---|---|---|---|---|---|---|
| TC-SAVE-01 | P1 | Lưu từ YouTube qua Chia sẻ | Mở YouTube → video L02 → Chia sẻ → SaveCue → Lưu | App mở màn hình thêm, URL đúng, nguồn YouTube, có tiêu đề/thumbnail; lưu xong hiện trên Home trạng thái "Chưa xem" | | | |
| TC-SAVE-02 | P1 | Lưu từ TikTok link rút gọn | Chia sẻ L05 sang SaveCue | Nguồn nhận là TikTok (không phải web) | | | |
| TC-SAVE-03 | P1 | Lưu từ Facebook | Chia sẻ L06 | Lưu được; nếu không lấy được tiêu đề vẫn lưu với tên dự phòng | | | |
| TC-SAVE-04 | P1 | Lưu từ Chrome | Chrome → L08 → Chia sẻ → SaveCue | Tiêu đề tiếng Việt hiển thị đúng dấu | | | |
| TC-SAVE-05 | P1 | Nhập URL tay | Home → Thêm → dán L01 → "Lấy thông tin liên kết" → Lưu | Lưu thành công | | | |
| TC-SAVE-06 | P2 | Text có URL ở giữa | Chia sẻ X01 | Lấy đúng URL | | | |
| TC-SAVE-07 | P2 | Text nhiều URL | Chia sẻ X02 | Lấy URL đầu tiên | | | |
| TC-SAVE-08 | P1 | Text không có URL | Chia sẻ X03 | Báo lỗi rõ ràng, không lưu, không crash | | | |
| TC-SAVE-09 | P2 | Chỉ nhập tên miền | Nhập X04 | Chấp nhận, URL thành `https://vnexpress.net` | | | |
| TC-SAVE-10 | P1 | URL sai | Nhập X05 / X06 → Lưu | Hiện "Vui lòng nhập tên miền hoặc liên kết hợp lệ.", không lưu | | | |
| TC-SAVE-11 | P2 | Lưu kèm alias + tag | Nhập alias T01, chọn/tạo tag → Lưu | Alias và tag hiện trên thẻ và chi tiết | | | |
| TC-SAVE-12 | P2 | Lưu không alias/tag | Bỏ trống alias/tag → Lưu | Lưu được (alias/tag là tùy chọn) | | | |
| TC-SAVE-13 | P2 | Lưu trùng URL | Lưu L01 lần 2 | Hành vi theo quyết định của nhóm (cảnh báo/cho phép): ______ | | | |
| TC-SAVE-14 | P3 | Lưu ảnh từ thư viện | Thêm → "Chọn ảnh" → F01 | Lưu được, nguồn "Thiết bị" (nếu giữ tính năng) | | | |
| TC-SAVE-15 | P3 | Lưu file PDF | Thêm → chọn F02 | Lưu được; F03 có thông báo nếu quá lớn | | | |
| TC-SAVE-16 | P2 | Hủy giữa chừng | Mở màn hình thêm → bấm Quay lại | Không tạo bookmark | | | |

## 2. Metadata và mạng

| Mã | Ưu tiên | Kịch bản | Các bước | Mong đợi | Thực tế | Kết quả | Issue |
|---|---|---|---|---|---|---|---|
| TC-NET-01 | P1 | Lưu khi mất mạng | Bật chế độ máy bay → lưu L01 | Vẫn lưu được; tiêu đề dự phòng; có thông báo không lấy được thông tin | | | |
| TC-NET-02 | P2 | Có mạng lại | Sau TC-NET-01, tắt máy bay → mở lại app | Tiêu đề/thumbnail được bổ sung (nếu có cơ chế thử lại) hoặc người dùng tự sửa được | | | |
| TC-NET-03 | P2 | Trang chặn / không có metadata | Lưu L09 | Hiện "Bạn vẫn có thể lưu với tiêu đề đã nhập…", lưu được | | | |
| TC-NET-04 | P2 | Mạng chậm | Giới hạn mạng (Developer options hoặc 3G yếu) → lưu L08 | Có trạng thái loading; không treo quá ~10 giây | | | |
| TC-NET-05 | P2 | Server tắt / ngủ | Lưu khi backend không phản hồi | Báo lỗi, vẫn cho lưu | | | |
| TC-NET-06 | P3 | Thumbnail lỗi | Bookmark có thumbnail không tải được | Hiện "Không tải được ảnh thu nhỏ", không vỡ layout | | | |

## 3. Danh sách, tìm kiếm, lọc

| Mã | Ưu tiên | Kịch bản | Các bước | Mong đợi | Thực tế | Kết quả | Issue |
|---|---|---|---|---|---|---|---|
| TC-LIST-01 | P1 | Danh sách trống | Cài mới, mở app | Hiện EmptyState có hướng dẫn thêm nội dung | | | |
| TC-LIST-02 | P1 | Danh sách có dữ liệu | Lưu 5+ bookmark | Mới nhất ở trên; thẻ hiện tiêu đề/alias, nguồn, trạng thái | | | |
| TC-SRCH-01 | P1 | Tìm theo tiêu đề | Gõ một từ trong tiêu đề | Ra đúng kết quả | | | |
| TC-SRCH-02 | P1 | Tìm không dấu | Có bookmark T01 → gõ `nau an` | Ra "Nấu ăn cuối tuần" | | | |
| TC-SRCH-03 | P2 | Tìm theo tag | Gõ tên tag | Ra bookmark có tag đó | | | |
| TC-SRCH-04 | P2 | Tìm có chữ `đ` | Gõ `do an` | Ra bookmark tag "Đồ án" | | | |
| TC-SRCH-05 | P2 | Không có kết quả | Gõ `zzzzzz` | Hiện trạng thái không có kết quả, không phải màn hình trống lỗi | | | |
| TC-FLT-01 | P1 | Lọc theo trạng thái | Chọn "Chưa xem" / "Đang xem" / "Đã xem" | Chỉ hiện đúng trạng thái | | | |
| TC-FLT-02 | P2 | Lọc theo nguồn | Chọn YouTube / Facebook / Thiết bị | Chỉ hiện đúng nguồn | | | |
| TC-FLT-03 | P2 | Lọc theo loại | "Bài viết", "Tệp / PDF" | Đúng loại | | | |
| TC-FLT-04 | P2 | Kết hợp tìm + lọc | Gõ từ khóa + chọn trạng thái | Kết quả thỏa cả hai | | | |

## 4. Chi tiết, sửa, trạng thái, xóa

| Mã | Ưu tiên | Kịch bản | Các bước | Mong đợi | Thực tế | Kết quả | Issue |
|---|---|---|---|---|---|---|---|
| TC-DET-01 | P1 | Mở chi tiết | Bấm vào thẻ | Hiện đủ thông tin | | | |
| TC-DET-02 | P1 | Mở lại nội dung | Chi tiết → mở nội dung YouTube | Mở bằng app YouTube (nếu cài), không thì trình duyệt | | | |
| TC-DET-03 | P2 | Mở file đã bị xóa khỏi máy | Lưu F02 → xóa file trong máy → mở | Hiện "Không thể mở nội dung" | | | |
| TC-DET-04 | P3 | Chia sẻ lại link | Chi tiết → Chia sẻ | Mở bảng chia sẻ Android | | | |
| TC-STS-01 | P1 | Đổi trạng thái trên thẻ (C1) | Home → đổi nhanh trạng thái trên thẻ | Đổi ngay, bộ lọc cập nhật | | | |
| TC-STS-02 | P1 | Đổi trạng thái trong chi tiết | Chi tiết → Đang xem → Đã xem | Lưu lại sau khi thoát và mở lại app | | | |
| TC-EDIT-01 | P1 | Sửa alias, tag | Chi tiết → Sửa → đổi alias, tag → Lưu → xác nhận | Hiện "Xác nhận lưu thay đổi?"; sau khi lưu dữ liệu đổi đúng | | | |
| TC-EDIT-02 | P2 | Hủy sửa | Sửa → đổi gì đó → Quay lại | Hiện "Hủy chỉnh sửa?"; chọn "Tiếp tục chỉnh sửa" giữ nguyên; chọn "Rời khỏi" không lưu | | | |
| TC-EDIT-03 | P2 | Xóa alias | Xóa trắng alias → Lưu | Hiện lại tiêu đề gốc | | | |
| TC-DEL-01 | P1 | Xóa có xác nhận – hủy | Chi tiết → Xóa → Hủy | Bookmark còn nguyên | | | |
| TC-DEL-02 | P1 | Xóa có xác nhận – đồng ý | Chi tiết → Xóa → Xác nhận | Biến mất khỏi danh sách | | | |
| TC-DEL-03 | P2 | Xóa bookmark đang có nhắc | Đặt nhắc 2 phút → xóa bookmark → chờ | Không có thông báo hiện ra | | | |

## 5. Thẻ (tag)

| Mã | Ưu tiên | Kịch bản | Các bước | Mong đợi | Thực tế | Kết quả | Issue |
|---|---|---|---|---|---|---|---|
| TC-TAG-01 | P2 | Tạo tag | Cài đặt → Quản lý thẻ → nhập tên → Thêm | Tag mới xuất hiện | | | |
| TC-TAG-02 | P2 | Tag rỗng | Nhập khoảng trắng → Thêm | "Tên thẻ không được để trống." | | | |
| TC-TAG-03 | P2 | Tag quá dài | Nhập 31 ký tự (T03) | "Tên thẻ chỉ được tối đa 30 ký tự."; 30 ký tự thì được | | | |
| TC-TAG-04 | P2 | Tag trùng | Nhập `đồ án ` khi đã có `Đồ án` | "Thẻ đã tồn tại" | | | |
| TC-TAG-05 | P2 | Đổi tên tag | Đổi tên → Lưu | Các bookmark gắn tag đó đổi theo | | | |
| TC-TAG-06 | P2 | Xóa tag | Xóa thẻ → xác nhận | Tag bị gỡ khỏi các bookmark, bookmark vẫn còn | | | |

## 6. Nhắc nhở và thông báo

| Mã | Ưu tiên | Kịch bản | Các bước | Mong đợi | Thực tế | Kết quả | Issue |
|---|---|---|---|---|---|---|---|
| TC-REM-01 | P1 | Xin quyền lần đầu (Android 13+) | Cài mới → đặt nhắc lần đầu | Hiện hộp thoại xin quyền thông báo lúc này (không phải lúc mở app) | | | |
| TC-REM-02 | P1 | Nhắc khi app đang mở | Đặt nhắc sau 2 phút, để app mở | Thông báo hiện đúng giờ (± 1–2 phút) | | | |
| TC-REM-03 | P1 | Nhắc khi app chạy nền | Đặt nhắc → bấm Home | Thông báo hiện | | | |
| TC-REM-04 | P1 | Nhắc khi app đã tắt hẳn | Đặt nhắc → vuốt tắt app khỏi đa nhiệm | Thông báo vẫn hiện | | | |
| TC-REM-05 | P1 | Bấm thông báo | Bấm vào thông báo | Mở đúng chi tiết bookmark đó | | | |
| TC-REM-06 | P2 | Sau khi khởi động lại máy | Đặt nhắc 10 phút → khởi động lại | Thông báo vẫn hiện | | | |
| TC-REM-07 | P1 | Từ chối quyền | Từ chối quyền → đặt nhắc | Có giải thích và nút mở Cài đặt; app không crash | | | |
| TC-REM-08 | P2 | Bật lại quyền | Cài đặt → "Quyền thông báo" → bật | Đặt nhắc hoạt động bình thường | | | |
| TC-REM-09 | P2 | Giờ nhắc trong quá khứ | Chọn giờ đã qua | Báo "Thời gian nhắc không hợp lệ" | | | |
| TC-REM-10 | P2 | Sửa / tắt nhắc | Đổi giờ nhắc; tắt nhắc | Chỉ thông báo theo giờ mới; tắt thì không còn | | | |
| TC-REM-11 | P2 | Màn hình Thông báo | Sau khi có nhắc → tab Thông báo | Hiện trong mục "Nhắc riêng"; đánh dấu đã đọc được | | | |
| TC-REM-12 | P3 | Máy Xiaomi/Oppo tiết kiệm pin | Lặp TC-REM-04 trên máy có tối ưu pin | Ghi nhận kết quả (giới hạn đã biết nếu lỗi) | | | |

## 7. Vòng đời app, dữ liệu, giao diện

| Mã | Ưu tiên | Kịch bản | Các bước | Mong đợi | Thực tế | Kết quả | Issue |
|---|---|---|---|---|---|---|---|
| TC-LC-01 | P1 | Dữ liệu còn sau khi tắt app | Lưu 3 bookmark → tắt hẳn app → mở lại | Còn đủ 3, đúng trạng thái/tag | | | |
| TC-LC-02 | P1 | Dữ liệu còn sau khởi động lại máy | Khởi động lại → mở app | Còn đủ dữ liệu | | | |
| TC-LC-03 | P2 | Chia sẻ khi app đang mở màn hình khác | Đang ở Chi tiết → sang YouTube chia sẻ | Mở đúng màn hình thêm với URL mới | | | |
| TC-LC-04 | P2 | Đang nhập dở thì chuyển app | Nhập alias → bấm Home → quay lại | Không mất dữ liệu đang nhập / không crash | | | |
| TC-UI-01 | P2 | Xoay màn hình | Xoay ngang ở Home, Thêm, Chi tiết | Không vỡ layout (hoặc khóa dọc có chủ đích) | | | |
| TC-UI-02 | P2 | Cỡ chữ hệ thống lớn | Cài đặt Android → cỡ chữ lớn nhất | Chữ không bị cắt, nút vẫn bấm được | | | |
| TC-UI-03 | P2 | Màn hình nhỏ / lớn | Test trên máy ≤ 5.5" và ≥ 6.5" | Hiển thị đủ | | | |
| TC-UI-04 | P2 | Tràn viền (Android 15) | Mở các màn hình | Không bị thanh trạng thái/điều hướng che nội dung | | | |
| TC-UI-05 | P3 | Tiêu đề rất dài | Lưu L10 | Tiêu đề cắt gọn, không đẩy vỡ thẻ | | | |
| TC-UI-06 | P3 | Chế độ tối | Bật dark mode hệ thống | Đọc được chữ (hoặc ghi giới hạn) | | | |
| TC-UI-07 | P3 | Tính năng chưa có | Cài đặt → "Nhắc tự động" | Hiện thông báo chưa hỗ trợ, không crash | | | |

## 8. Analytics (kiểm tra bằng Firebase DebugView)

Bật: `adb shell setprop debug.firebase.analytics.app com.savecue.app`

| Mã | Thao tác | Event mong đợi | Tham số kiểm tra | Thực tế | Kết quả |
|---|---|---|---|---|---|
| TC-AN-01 | Chia sẻ vào app | `share_received` | `source` | | |
| TC-AN-02 | Lưu thành công | `save_success` | `source`, `entry`, `has_alias`, `tag_count` | | |
| TC-AN-03 | Lưu lỗi (URL sai) | `save_failed` | `reason=invalid_url` | | |
| TC-AN-04 | Metadata lỗi | `metadata_failed` | `source`, `code` | | |
| TC-AN-05 | Tìm kiếm | `search` | `has_query`, `result_count` | | |
| TC-AN-06 | Đổi trạng thái trên thẻ | `status_changed` | `entry=card` | | |
| TC-AN-07 | Mở nội dung | `content_opened` | `opened_in` | | |
| TC-AN-08 | Đặt nhắc / mở từ nhắc | `reminder_set`, `reminder_opened` | — | | |
| TC-AN-09 | Quyền thông báo | `notification_permission` | `granted` | | |
| TC-AN-10 | **Quyền riêng tư** | Mọi event | **Không có URL đầy đủ, tiêu đề, alias** | | |
| TC-AN-11 | Crash thử (bản debug) | Crashlytics nhận crash | — | | |

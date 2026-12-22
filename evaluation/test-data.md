# Dữ liệu test

Gửi các dòng dưới đây vào Zalo/ghi chú trên máy test để chia sẻ sang SaveCue. Thay link thật trước khi test, kiểm tra link còn mở được.

## Link theo nguồn

| Mã | Nguồn | Dạng | Link |
|---|---|---|---|
✓ = đã gọi thử qua API `/metadata` ngày 22/12, trả 200 (xem `api-tests.md`). Các dòng trống: lấy bằng cách bấm Chia sẻ → Sao chép liên kết trong app tương ứng.

| Mã | Nguồn | Dạng | Link |
|---|---|---|---|
| L01 | YouTube | `youtube.com/watch?v=` | ✓ `https://www.youtube.com/watch?v=jNQXAC9IVRw` |
| L02 | YouTube | `youtu.be/...?si=...` (link khi bấm Chia sẻ) | ✓ `https://youtu.be/jNQXAC9IVRw?si=abc` (nên thay bằng link copy thật từ app YouTube) |
| L03 | YouTube | Shorts `youtube.com/shorts/...` | |
| L04 | TikTok | `www.tiktok.com/@user/video/...` | ✓ `https://www.tiktok.com/@tiktok/video/7106594312292453675` (không có thumbnail) |
| L05 | TikTok | rút gọn `vm.tiktok.com/...` hoặc `vt.tiktok.com/...` | |
| L06 | Facebook | `facebook.com/share/...` hoặc `fb.watch/...` | |
| L07 | Facebook | trang / bài viết | ✓ `https://www.facebook.com/facebook` |
| L08 | Web | bài báo tiếng Việt có dấu | ✓ `https://tuoitre.vn` hoặc `https://dantri.com.vn` (**không dùng VnExpress**: chặn IP máy chủ, xem api-tests N3) |
| L09 | Web | trang không có ảnh / ít metadata | ✓ `https://example.com` |
| L10 | Web | link rất dài, có nhiều query string | `https://www.google.com/search?q=c%C3%B4ng+th%E1%BB%A9c+n%E1%BA%A5u+ph%E1%BB%9F+b%C3%B2+ngon&utm_source=test&utm_medium=qa&fbclid=abc123` |
| L11 | Web | trang chậm (test timeout) | `https://httpbin.org/delay/9` |

## Đoạn text chia sẻ

| Mã | Nội dung | Mong đợi |
|---|---|---|
| X01 | `Xem cái này hay lắm https://youtu.be/xxxx?si=abc nha` | Lấy đúng URL ở giữa câu |
| X02 | `https://a.com https://b.com` | Lấy URL đầu tiên |
| X03 | `Hôm nay trời đẹp quá` | Báo không có liên kết |
| X04 | `vnexpress.net` | Nhận như tên miền, tự thêm `https://` |
| X05 | `htp:/sai-dinh-dang` | Báo URL không hợp lệ |
| X06 | (chuỗi rỗng / chỉ khoảng trắng) | Báo lỗi, không lưu |

## Alias / tag mẫu

| Mã | Giá trị | Dùng để |
|---|---|---|
| T01 | alias `Nấu ăn cuối tuần`, tag `nấu ăn` | Test tìm không dấu: gõ `nau an` |
| T02 | tag `Đồ án`, `đồ án ` (có khoảng trắng) | Test trùng tag, viết hoa/thường |
| T03 | tag 30 ký tự / 31 ký tự | Test giới hạn tối đa 30 ký tự |
| T04 | alias có emoji `🍜 Phở` | Test ký tự đặc biệt |

## Ảnh / file (nếu tính năng được giữ, xem ghi chú Q4)

| Mã | File |
|---|---|
| F01 | Ảnh JPG từ thư viện |
| F02 | File PDF nhỏ (< 1 MB) |
| F03 | File PDF lớn (> 20 MB) |

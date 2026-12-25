# Báo cáo kiểm thử — SaveCue v1.0.0

> Tóm tắt này dùng cho báo cáo mục 2.5. Chi tiết: [test-cases.md](test-cases.md), [api-tests.md](api-tests.md), [user-testing/summary.md](user-testing/summary.md), [báo cáo monitoring của SaveCue-Android](https://github.com/SaveCue-Team/SaveCue-Android/blob/main/docs/monitoring/monitoring-test-report.md).

## 1. Chiến lược kiểm thử

| Loại | Phạm vi | Công cụ | Lý do |
|---|---|---|---|
| Unit/integration test – app | Domain (URL, nguồn, bỏ dấu, tên file), SQLite migration và repository, store Zustand, share intake, mở nội dung, metadata client, nhắc nhở, analytics | Jest | Logic nghiệp vụ dễ sai với dữ liệu biên |
| Unit/route test – backend | detector, sanitize, chặn SSRF, safeFetch, trích HTML, route `/metadata` | Vitest | Backend nhận URL bất kỳ, cần bảo đảm an toàn |
| CI | Kiểm tra file cấm, lint, typecheck, test mỗi PR | GitHub Actions | Chặn lỗi và lộ bí mật trước khi merge |
| Test API thủ công | 16 case trên local và server Render | curl | Kiểm contract, lỗi mạng, rate limit |
| Kiểm tra monitoring | Event, tham số, lỗi, Crashlytics | Firebase DebugView, máy thật | Bảo đảm số liệu đánh giá là đúng |
| User test | 7 người ngoài nhóm | Google Form (SUS + U1–U7) | Đề 4.2 |

## 2. Môi trường

| | |
|---|---|
| APK | v1.0.0, EAS build `cd356b36`, commit `459cd55`, 41,75 MB |
| Backend | `https://savecue-metadata.onrender.com` (Render, Singapore) |
| Máy test | ______ · Android __ · API __ |
| Máy test 2 / emulator | ______ · Android 13 · API 33 |
| Máy chạy test tự động | Windows 11, Node v26.14.0 |

## 3. Kết quả

### Test tự động

Chạy ngày 24/12/2026 trên `main` của hai repo.

| Bộ test | Repo / commit | Số suite | Số test | Đạt | Coverage (lines / branches) | Log | CI |
|---|---|---:|---:|---:|---|---|---|
| App (Jest) | `SaveCue-Android` @ `ae5d16b` | 22 | 197 | 197 | 77,2% / 63,8% | [log](test-evidence/2026-12-24-android-jest.txt) | [ci.yml](https://github.com/SaveCue-Team/SaveCue-Android/blob/main/.github/workflows/ci.yml) |
| API (Vitest) | `SaveCue` @ `ce4d866` | 6 | 46 | 46 | chưa đo | [log](test-evidence/2026-12-24-api-vitest.txt) | [ci.yml](../.github/workflows/ci.yml) |

- So với 22/12 (105 test app, 30 test API): thêm test cho nhắc nhở (6 suite), analytics và Crashlytics (3 suite), file và tag, cùng các case API cho 504 và rate limit.
- Coverage app giảm từ 93,6% xuống 77,2% vì đã tính thêm code nhắc nhở, analytics và lớp nối với UI. Các màn hình vẫn chưa có test.
- Typecheck (`tsc --noEmit`) và lint: 0 lỗi (lint còn 2 cảnh báo).

### Test thủ công

| Nhóm | Kết quả | Nguồn |
|---|---|---|
| API (local + server) | Phần lớn đạt. 2 lỗi đã sửa và kiểm lại (API-13, API-14b). 1 case không tái hiện được (API-16) | [api-tests.md](api-tests.md), [log](test-evidence/2026-12-22-api-manual-production.txt) |
| Lưu từ YouTube qua Chia sẻ, mở nội dung | Đạt | Monitoring MON-B |
| Tìm kiếm, đổi trạng thái | Đạt | Monitoring MON-C |
| Đặt nhắc, nhận thông báo ngoài app, mở từ thông báo | Đạt | Monitoring MON-D |
| Ghi nhận lỗi lưu (`save_failed`) | **Lỗi**, xem MON-BUG-01 | Monitoring MON-E |
| Crashlytics | Chưa xác minh | Monitoring MON-F |
| User test (lưu, alias/tag, tìm, đánh dấu, nhắc, mở từ thông báo, xóa) | 7 người tham gia và điền form, SUS trung bình 63,9; form không ghi tỉ lệ hoàn thành từng task. Lỗi phát hiện ghi ở bảng dưới | [user-testing/summary.md](user-testing/summary.md) |

Bảng chi tiết trong [test-cases.md](test-cases.md) chưa được chạy lại đầy đủ từng dòng trên bản v1.0.0. Các luồng chính được kiểm qua phiên monitoring và user test ở trên.

### Lỗi phát hiện

| Mã | Mô tả ngắn | Mức độ | Trạng thái | PR / Issue |
|---|---|---|---|---|
| API-14b | Vượt được rate limit bằng header `X-Forwarded-For` giả, do `trustProxy: true` | Trung bình | **Đã sửa, đã kiểm lại trên server** | SaveCue #18 |
| API-13 | API trả 422 thay vì 504 khi trang nguồn chậm, lệch contract `decisions.md` mục 6 | Thấp | **Đã sửa, đã kiểm lại trên server** | SaveCue #18 |
| — | CI `npm audit` lỗi: `cheerio` kéo theo `parse5` có lỗ hổng DoS (GHSA-wp8c-jm64-5g84) | Cao | **Đã sửa**: thay bằng `htmlparser2`, audit 0 lỗ hổng | SaveCue #18 |
| I-04 | Thông báo nhắc đến trễ khoảng 1 phút (thiếu quyền exact alarm) | Trung bình | Đã sửa, chờ kiểm lại trên máy | SaveCue-Android #11 |
| MON-BUG-01 | Nhập URL sai ở màn hình Thêm không ghi event `save_failed`. Nguyên nhân: form kiểm tra URL rồi dừng (`AddBookmarkScreen.tsx`, `analyzeUrl`) trước khi gọi hàm lưu có tracking | Thấp | Mở | # |
| UT-01 | Nút "Thêm" nổi che nút trên thẻ cuối danh sách (3/7 người) | Trung bình | Mở, ứng viên I-06 | # |
| UT-04 | Mở từ thông báo không tự đánh dấu đã xem; mở lại thông báo cũ báo "không tìm thấy nội dung" | Trung bình | Mở | # |
| UT-05 | Trên một số máy chỉ nhận thông báo khi mở app | Trung bình | Mở (nghi do tối ưu pin của hãng máy) | # |
| UT-06 | Tag có ký tự đặc biệt/emoji lưu được nhưng không hiện trên thẻ | Thấp | Mở | # |

## 4. Kiểm tra bản phát hành (đề 3.6)

Kiểm ngày 24/12/2026.

- [x] Link tải APK mở được khi chưa đăng nhập GitHub: [SaveCue-v1.0.0.apk](https://github.com/SaveCue-Team/SaveCue-Android/releases/download/v1.0.0/SaveCue-v1.0.0.apk) (tải ẩn danh được đủ 41.752.076 byte)
- [ ] Tải về, cài trên Android 13 (API 33) thành công: máy ______
- [x] Tag release `v1.0.0` khớp commit của source code nộp: `459cd55`, cùng commit với EAS build `cd356b36`
- [x] App gọi backend đã deploy, không phụ thuộc máy của nhóm: profile preview/production dùng `https://savecue-metadata.onrender.com`
- [x] Backend `/health` trả 200 (0,97 s). Kiểm lại vào ngày nộp
- [x] Không có keystore, mật khẩu, `.env`, `google-services.json`, `android/` trong cả hai repo (đã kiểm bằng `git ls-tree`; CI cũng chặn các file này)
- [x] README có hướng dẫn build và chạy ([SaveCue-Android README](https://github.com/SaveCue-Team/SaveCue-Android#readme))

Ảnh chụp: `test-evidence/`, [ảnh monitoring](https://github.com/SaveCue-Team/SaveCue-Android/tree/main/docs/monitoring/evidence).

## 5. Giới hạn đã biết

| Giới hạn | Ảnh hưởng | Hướng xử lý |
|---|---|---|
| Một số trang chặn IP máy chủ (VnExpress, Spiderum) | Không tự lấy được tiêu đề/ảnh; bookmark vẫn lưu được | Người dùng đặt alias; bản sau có thể cho app tự đọc tiêu đề khi server thất bại |
| TikTok không trả thumbnail | Thẻ TikTok không có ảnh | Hiển thị ảnh thay thế theo nguồn |
| Render gói free ngủ sau 15 phút không có request | Lần gọi đầu chậm, có thể quá timeout 10 s của app | UptimeRobot gọi `/health` mỗi 5 phút (I-01) |
| Màn hình chưa có test tự động | Lỗi giao diện chỉ phát hiện được khi test tay | Thêm test component cho màn hình chính ở bản sau |
| Crashlytics chưa được xác minh nhận lỗi thật | Chưa chứng minh được phần theo dõi crash | Kiểm thử non-fatal trên bản build riêng |

# Báo cáo kiểm thử — SaveCue v______

> Tóm tắt này dùng cho báo cáo mục 2.5. Chi tiết: [test-cases.md](test-cases.md), [api-tests.md](api-tests.md).

## 1. Chiến lược kiểm thử

| Loại | Phạm vi | Công cụ | Lý do |
|---|---|---|---|
| Unit test tự động – app | `src/utils/` (chuẩn hóa URL, nhận diện nguồn, tag, nhắc nhở), validation | Jest | Logic nghiệp vụ thuần, dễ sai với dữ liệu biên |
| Unit/route test – backend | detector, sanitize, chặn SSRF, safeFetch, route `/metadata` | Vitest | Backend nhận URL bất kỳ từ người dùng, cần bảo đảm an toàn |
| CI | Lint + test mỗi PR | GitHub Actions | Chặn lỗi trước khi merge |
| Test thủ công | Luồng MVP, lỗi mạng, quyền, vòng đời app, giao diện | Máy thật + emulator API 33 | Share Intent, thông báo, quyền khó tự động hóa |
| Kiểm tra analytics | Event + tham số + quyền riêng tư | Firebase DebugView | Bảo đảm số liệu đánh giá là đúng |
| User test | 5+ người ngoài nhóm | Xem `user-testing/` | Đề 4.2 |

## 2. Môi trường

| Thiết bị | Android | API | Ghi chú |
|---|---|---:|---|
| | 13 | 33 | Bắt buộc theo đề |
| | | | |
| Emulator | 13 | 33 | |

## 3. Kết quả

### Test tự động

Chạy ở local ngày 22/12/2026 (Node v26.14.0, Windows 11). Chạy lại trên commit của bản phát hành và cập nhật bảng này.

| Bộ test | Repo / commit | Số suite | Số test | Đạt | Coverage (lines / branches) | Log | Link CI |
|---|---|---:|---:|---:|---|---|---|
| App (Jest) | `SaveCue-Android` @ `4cc606e` | 10 | 105 | 105 | 93,6% / 86,4% | [log](test-evidence/2026-12-22-android-jest.txt) | Chưa có CI |
| API (Vitest) | `SaveCue` nhánh `feature/metadata-api-ci` @ `29658d4` | 5 | 30 | 30 | chưa đo | [log](test-evidence/2026-12-22-api-vitest.txt) | Có workflow, chưa merge |

Phạm vi test app: `urlParser`, `normalize` (bỏ dấu), `sourceDetector`, migration SQLite, repository SQLite, repository giả, `shareHandler`, `openContent`, `metadataApi`, store Zustand.

Chưa có test cho: lên lịch thông báo nhắc, các màn hình (nhánh `Android-UI` chưa có test).

Typecheck (`tsc --noEmit`) trên `SaveCue-Android` báo 2 lỗi, đều ở file mẫu của Expo (`animated-icon.web.tsx`, `constants/theme.ts`, import CSS). Sẽ hết khi thay giao diện mẫu.

### Test thủ công

| Nhóm | Tổng | Đạt | Lỗi | Chặn | Bỏ qua |
|---|---:|---:|---:|---:|---:|
| Lưu nội dung | | | | | |
| Metadata, mạng | | | | | |
| Danh sách, tìm, lọc | | | | | |
| Chi tiết, sửa, xóa | | | | | |
| Tag | | | | | |
| Nhắc nhở | | | | | |
| Vòng đời, giao diện | | | | | |
| Analytics | | | | | |
| API | | | | | |
| **Tổng** | | | | | |

### Lỗi phát hiện

| Issue | Mô tả ngắn | Mức độ | Trạng thái | Sửa ở PR |
|---|---|---|---|---|
| — | Vượt được rate limit bằng header `X-Forwarded-For` giả, do `trustProxy: true` (API-14b) | Trung bình | **Đã sửa, đã kiểm lại trên server** | #18 |
| — | API trả 422 thay vì 504 khi trang nguồn chậm, lệch contract `decisions.md` mục 6 (API-13) | Thấp | **Đã sửa, đã kiểm lại trên server** | #18 |
| — | CI `npm audit` lỗi: `cheerio` kéo theo `parse5` có lỗ hổng DoS (GHSA-wp8c-jm64-5g84), chưa có bản vá trong `cheerio` | Cao | **Đã sửa**: thay bằng `htmlparser2`, audit 0 lỗ hổng | #18 |
| # | | | | |

## 4. Kiểm tra bản phát hành (đề 3.6)

- [ ] Link tải APK mở được khi chưa đăng nhập GitHub: ______
- [ ] Tải về, cài trên Android 13 (API 33) thành công: máy ______
- [ ] Tag release `v______` khớp commit của source code nộp
- [ ] App gọi backend đã deploy, không phụ thuộc máy của nhóm
- [ ] Backend `/health` trả 200 vào ngày nộp
- [ ] Không có keystore, mật khẩu, `.env`, `google-services.json` trong repo
- [ ] README có hướng dẫn build và chạy

Ảnh chụp: `test-evidence/`.

## 5. Giới hạn đã biết

| Giới hạn | Ảnh hưởng | Hướng xử lý |
|---|---|---|
| Một số trang chặn IP máy chủ (VnExpress, Spiderum) | Không tự lấy được tiêu đề/ảnh; bookmark vẫn lưu được | Người dùng đặt alias; bản sau có thể cho app tự đọc tiêu đề khi server thất bại |
| TikTok không trả thumbnail | Thẻ TikTok không có ảnh | Hiển thị ảnh thay thế theo nguồn |
| Render gói free ngủ sau 15 phút không có request | Lần gọi đầu chậm, có thể quá timeout 10 s của app → metadata `FAILED`, app tự thử lại lần mở sau | UptimeRobot gọi `/health` mỗi 5 phút |
| | | |

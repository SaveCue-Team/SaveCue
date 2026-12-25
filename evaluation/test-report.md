# Báo cáo kiểm thử — SaveCue v1.0.1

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
| APK | **v1.0.2**, EAS build `3b326165`, commit `61d4fc3`, 41,81 MB (bản sửa N1–N5 sau test Samsung) |
| APK trước | v1.0.1, EAS build `d7df34b3`, commit `871abeb`, 41,81 MB (bản sửa backlog A1–A9, B1–B5) |
| APK đầu tiên | v1.0.0, EAS build `cd356b36`, commit `459cd55`, 41,75 MB (dùng cho user test 24/12) |
| Backend | `https://savecue-metadata.onrender.com` (Render, Singapore) |
| Máy test | Xiaomi 2211133C · Android 15 · API 35 · thiết bị vật lý, ADB |
| Máy test 2 | Samsung · Android 13 · API 33 · thiết bị vật lý; kết quả do người kiểm thử xác nhận |
| Máy chạy test tự động | Windows 11, Node v26.14.0 |

## 3. Kết quả

### Test tự động

Chạy lại ngày 25/12/2026 trên `main` của hai repo, sau khi merge bản sửa v1.0.1.

| Bộ test | Repo / commit | Số suite | Số test | Đạt | Coverage (lines / branches) | Log | CI |
|---|---|---:|---:|---:|---|---|---|
| App (Jest) | `SaveCue-Android` @ `871abeb` | 27 | 236 | 236 | 70,7% / 61,3% | [log](test-evidence/2026-12-25-android-jest.txt) | [ci.yml](https://github.com/SaveCue-Team/SaveCue-Android/blob/main/.github/workflows/ci.yml) |
| API (Vitest) | `SaveCue` @ `dfb893a` | 7 | 55 | 55 | chưa đo | [log](test-evidence/2026-12-25-api-vitest.txt) | [ci.yml](../.github/workflows/ci.yml) |

- So với 24/12 (197 test app, 46 test API; log [app](test-evidence/2026-12-24-android-jest.txt), [API](test-evidence/2026-12-24-api-vitest.txt)): thêm test cho đọc thông báo sau khi mở lại app, xóa khi đang tải lại, tên tạm từ URL (A2, A3, A9), lọc, xóa thẻ đang dùng, tự lấy metadata khi chia sẻ (B1–B4) và bỏ tiêu đề trang đăng nhập FB/IG (A6). Lines giảm 77,2% → 70,7% vì thêm nhiều code màn hình (bộ lọc, form thêm).
- So với 22/12 (105 test app, 30 test API): thêm test cho nhắc nhở (6 suite), analytics và Crashlytics (3 suite), file và tag, cùng các case API cho 504 và rate limit.
- Coverage app giảm từ 93,6% xuống 77,2% vì đã tính thêm code nhắc nhở, analytics và lớp nối với UI. Các màn hình vẫn chưa có test.
- Typecheck (`tsc --noEmit`) và lint: 0 lỗi (lint còn 1 cảnh báo).

### Test thủ công

| Nhóm | Kết quả | Nguồn |
|---|---|---|
| API (local + server) | Phần lớn đạt. 2 lỗi đã sửa và kiểm lại (API-13, API-14b). 1 case không tái hiện được (API-16) | [api-tests.md](api-tests.md), [log](test-evidence/2026-12-22-api-manual-production.txt) |
| Lưu từ YouTube qua Chia sẻ, mở nội dung | Đạt | Monitoring MON-B |
| Tìm kiếm, đổi trạng thái | Đạt | Monitoring MON-C |
| Đặt nhắc, nhận thông báo ngoài app, mở từ thông báo | Đạt | Monitoring MON-D |
| Ghi nhận lỗi lưu (`save_failed`) | FAIL ban đầu; retest 25/12 xác minh tracking validation và hồi quy lưu hợp lệ; tiêu chí phụ chưa có minh chứng độc lập | MON-E, I-10 trong [improvements.md](improvements.md) |
| Retest I-04 / I-05 | I-04 PASS 3/3 theo phút; I-05 xác minh một phần | [Lịch nhắc](monitoring-evidence/I04-01-reminder-scheduled.webp), [foreground](monitoring-evidence/I04-02-foreground.webp), [background](monitoring-evidence/I04-03-background.webp), [lock screen](monitoring-evidence/I04-04-lockscreen.webp) |
| Crashlytics | Chưa xác minh chủ động fatal/non-fatal | Monitoring MON-F |
| APK v1.0.1 (kiểm tĩnh) | Đạt: gọi đúng API production, có chuỗi giao diện mới của A2–A8 và B1–B4, **cùng chứng chỉ ký với v1.0.0** nên cài đè được. | [log](test-evidence/2026-12-25-apk-v1.0.1-static-check.txt) |
| Tiêu đề FB/IG trang đăng nhập (A6) | Đạt trên production: link FB/IG bị bắt đăng nhập trả 422, app dùng tên tạm | [log](test-evidence/2026-12-25-apk-v1.0.1-static-check.txt) |
| User test (lưu, alias/tag, tìm, đánh dấu, nhắc, mở từ thông báo, xóa) | 7 người tham gia và điền form, SUS trung bình 63,9; form không ghi tỉ lệ hoàn thành từng task. Lỗi phát hiện ghi ở bảng dưới | [user-testing/summary.md](user-testing/summary.md) |

Bảng chi tiết trong [test-cases.md](test-cases.md) chưa được chạy lại đầy đủ từng dòng trên bản v1.0.0. Các luồng chính được kiểm qua phiên monitoring và user test ở trên.

### Retest Reminder và Monitoring (25/12/2026)

APK trên máy Thịnh thuộc v1.0.1 hoặc mới hơn: DebugView ghi nhận `save_failed` với `reason=invalid_url`, hành vi được bổ sung từ bản sửa A7 trong v1.0.1. File APK v1.0.1 đã kiểm tra cũng có `versionName=1.0.0`, `versionCode=1`, nên hai giá trị này không phân biệt được các bản phát hành. Các case I04-TC01–TC03 dưới đây được kiểm trên Xiaomi Android 15; kết quả Samsung Android 13 được ghi riêng bên dưới.

| Case | Mong đợi | Quan sát | Kết quả |
|---|---|---|---|
| I04-TC01 | YouTube 15:18, foreground | Thông báo trong app lúc 15:18 | PASS |
| I04-TC02 | Facebook 15:19, background | Thông báo hệ thống lúc 15:19 | PASS |
| I04-TC03 | Web 15:20, lock screen | Tiêu đề Web trong nhóm thông báo lúc 15:20 | PASS |
| I-05 | Nội dung nhận biết bookmark | Tiêu đề khác nhau, tiếng Việt, nguồn Facebook; tag, fallback và điều hướng chưa đủ bằng chứng | Xác minh một phần |
| I-10 validation | URL sai bị từ chối và có `save_failed` | UI báo lỗi; event 15:33:46 và 15:33:52, quan sát `reason=invalid_url` | PASS chức năng chính |
| I-10 hồi quy | Lưu `https://example.com` có `save_success` | 15:37:02, `entry=manual` | PASS tracking |

I-04 đo theo phút, không đo theo giây; foreground chỉ xác minh thông báo trong app. I-10: người kiểm thử xác nhận các bước bổ sung đã hoàn thành, nhưng chưa có ảnh riêng `save_failed.entry` (manual/share), đối chiếu số lần nhấn với số event hoặc toàn bộ tham số. Không suy ra các tiêu chí phụ đã được xác minh độc lập.

Minh chứng I-10: [UI](monitoring-evidence/I10-01-validation-after.webp), [save_failed](monitoring-evidence/I10-02-save-failed-reason.webp), [save_success](monitoring-evidence/I10-03-save-success-regression.webp).

### Kiểm thử trên Samsung Android 13 (25/12/2026)

Kết quả do người kiểm thử xác nhận; không gán ảnh Xiaomi Android 15 làm minh chứng cho Samsung. Chưa ghi nhận model Samsung cụ thể trong báo cáo.

| Hạng mục | Kết quả |
|---|---|
| Cài đè v1.0.1 lên v1.0.0, giữ dữ liệu | PASS — dữ liệu cũ còn nguyên |
| A1, A3, A4, A7 | PASS |
| B1–B5 | PASS |
| Thời điểm nhận nhắc | PASS theo phút — thông báo đến đúng 15:24 |
| Alias trong thông báo | Không hiển thị alias trong lượt test; bản sửa cập nhật alias sau khi đặt nhắc là N1, đã sửa trong v1.0.2 (PR `fix/backlog-n1-n5`); retest trên v1.0.2: PASS, xem mục dưới |

A8: màn giới thiệu hiện sau khi cài đè. A9 chưa được kiểm riêng trên Samsung.

### Kiểm thử v1.0.2 trên Samsung Android 13 (25/12/2026)

Cài v1.0.2 đè lên v1.0.1, dữ liệu còn nguyên; Thông tin ứng dụng hiện "Phiên bản 1.0.2" ([ảnh](test-evidence/v1.0.2-samsung/S13-01-version-1.0.2.webp)). Kiểm tĩnh APK: [log](test-evidence/2026-12-25-apk-v1.0.2-static-check.txt). Máy hỏng nút nên không chụp được thông báo hệ thống; các mục không có ảnh là do người kiểm thử xác nhận.

| Hạng mục | Kết quả | Ảnh |
|---|---|---|
| N1 — sửa alias sau khi đặt nhắc, thông báo hiện alias mới | PASS | — |
| N2 — link không có tiêu đề hiện "Bookmark Facebook 3" | PASS | [ảnh](test-evidence/v1.0.2-samsung/S13-02-n2-placeholder-title.webp) |
| N3 — ẩn mục chưa dùng được | PASS | — |
| N4 — bỏ nhãn "Nhắc riêng" trên thẻ thông báo | PASS | — |
| N5 — ô tạo thẻ hiện trên bàn phím | PASS | — |
| A2 — tắt hẳn app rồi mở lại, thông báo vẫn "đã xem" | PASS | — |
| A5 — xóa bookmark thì thông báo của nó mất | PASS | — |
| A1 — thẻ cuối không bị nút "+" che | PASS | [ảnh](test-evidence/v1.0.2-samsung/S13-03-a1-last-card-visible.webp) |
| B2 — xóa thẻ đang dùng có cảnh báo số bookmark | PASS | [danh sách](test-evidence/v1.0.2-samsung/S13-04-b2-tag-usage.webp), [hộp thoại](test-evidence/v1.0.2-samsung/S13-05-b2-delete-confirm.webp) |

### Lỗi phát hiện

| Mã | Mô tả ngắn | Mức độ | Trạng thái | PR / Issue |
|---|---|---|---|---|
| API-14b | Vượt được rate limit bằng header `X-Forwarded-For` giả, do `trustProxy: true` | Trung bình | **Đã sửa, đã kiểm lại trên server** | SaveCue #18 |
| API-13 | API trả 422 thay vì 504 khi trang nguồn chậm, lệch contract `decisions.md` mục 6 | Thấp | **Đã sửa, đã kiểm lại trên server** | SaveCue #18 |
| — | CI `npm audit` lỗi: `cheerio` kéo theo `parse5` có lỗ hổng DoS (GHSA-wp8c-jm64-5g84) | Cao | **Đã sửa**: thay bằng `htmlparser2`, audit 0 lỗ hổng | SaveCue #18 |
| I-04 | Thông báo nhắc đến trễ khoảng 1 phút (thiếu quyền exact alarm) | Trung bình | Đã sửa; retest PASS 3/3 theo phút | SaveCue-Android #11 |
| MON-BUG-01 | Nhập URL sai ở màn hình Thêm không ghi event `save_failed`. Nguyên nhân: form kiểm tra URL rồi dừng (`AddBookmarkScreen.tsx`, `analyzeUrl`) trước khi gọi hàm lưu có tracking | Thấp | Đã sửa (A7); xác minh tracking chính và hồi quy, tiêu chí phụ chưa đủ minh chứng | SaveCue-Android #14 |
| UT-01 | Nút "Thêm" nổi che nút trên thẻ cuối danh sách (3/7 người) | Trung bình | Đã sửa (A1, I-06); PASS trên Samsung Android 13 | SaveCue-Android #14 |
| UT-04 | Mở từ thông báo không tự đánh dấu đã xem; mở lại thông báo cũ báo "không tìm thấy nội dung" | Trung bình | Đã sửa (A2, A3, A5; I-07); A2, A3, A5 PASS trên Samsung Android 13 | SaveCue-Android #14 |
| QA-A3 | Xóa bookmark ngay sau khi metadata về thì không có phản ứng: lần ghi bị từ chối "đang xử lý" và lỗi bị bỏ qua | Trung bình | Đã sửa (A3); test tái hiện được lỗi, retest PASS trên Samsung Android 13 | SaveCue-Android #14 |
| QA-A9 | Bài FB lưu với tiêu đề là mã cuối URL, tiêu đề thật từ server bị bỏ qua | Thấp | Đã sửa (A9); bookmark cũ giữ tên cũ | SaveCue-Android #15 |
| QA-A6 | FB/IG trả tiêu đề trang đăng nhập ("Facebook", "Đăng nhập hoặc đăng ký…") | Thấp | **Đã sửa, đã kiểm trên production** | SaveCue #27, #29 |
| UT-05 | Trên một số máy chỉ nhận thông báo khi mở app | Trung bình | Mở (nghi do tối ưu pin của hãng máy) | # |
| UT-06 | Tag có ký tự đặc biệt/emoji lưu được nhưng không hiện trên thẻ | Thấp | Mở | # |

## 4. Kiểm tra bản phát hành (đề 3.6)

Bổ sung cho v1.0.2 ngày 25/12/2026:

- [x] GitHub Release [`v1.0.2`](https://github.com/SaveCue-Team/SaveCue-Android/releases/tag/v1.0.2) (tag trên `61d4fc3`, bản Latest): [SaveCue-v1.0.2.apk](https://github.com/SaveCue-Team/SaveCue-Android/releases/download/v1.0.2/SaveCue-v1.0.2.apk) tải ẩn danh được, SHA-256 khớp file build EAS `3b326165`
- [x] `versionName` 1.0.2, cùng chứng chỉ ký với v1.0.0/v1.0.1; cài đè v1.0.1 trên Samsung Android 13 giữ dữ liệu
- [x] APK dùng `https://savecue-metadata.onrender.com`, chế độ `api-only` ([log](test-evidence/2026-12-25-apk-v1.0.2-static-check.txt))

Kiểm ngày 24/12/2026 cho v1.0.0. Bổ sung cho v1.0.1 ngày 25/12/2026:

- [x] GitHub Release [`v1.0.1`](https://github.com/SaveCue-Team/SaveCue-Android/releases/tag/v1.0.1) (tag trên `871abeb`, là bản Latest, không phải pre-release): `/releases/latest` trỏ tới v1.0.1; [SaveCue-v1.0.1.apk](https://github.com/SaveCue-Team/SaveCue-Android/releases/download/v1.0.1/SaveCue-v1.0.1.apk) tải ẩn danh được đủ 41.813.988 byte, sha256 `f1e237ec…5269ec` khớp file build (kiểm 25/12)
- [x] Cài v1.0.1 đè lên v1.0.0 trên Samsung Android 13, dữ liệu cũ còn nguyên (người kiểm thử xác nhận)
- [x] APK v1.0.1 dùng `https://savecue-metadata.onrender.com`, chế độ `api-only` (kiểm trong bundle)
- [x] Backend `/health` 200 (0,96 s, 25/12 14:10)

v1.0.0:

- [x] Link tải APK mở được khi chưa đăng nhập GitHub: [SaveCue-v1.0.0.apk](https://github.com/SaveCue-Team/SaveCue-Android/releases/download/v1.0.0/SaveCue-v1.0.0.apk) (tải ẩn danh được đủ 41.752.076 byte)
- [x] Cài trên Samsung Android 13 (API 33): đã xác nhận cài đè giữ dữ liệu khi nâng từ v1.0.0 lên v1.0.1 ngày 25/12; không ghi nhận đây là lượt cài mới v1.0.0 riêng biệt
- [x] Tag release `v1.0.0` khớp commit của source code nộp: `459cd55`, cùng commit với EAS build `cd356b36`
- [x] App gọi backend đã deploy, không phụ thuộc máy của nhóm: profile preview/production dùng `https://savecue-metadata.onrender.com`
- [x] Backend `/health` trả 200 (0,97 s). Kiểm lại vào ngày nộp
- [x] Không có keystore, mật khẩu, `.env`, `google-services.json`, `android/` trong cả hai repo (đã kiểm bằng `git ls-tree`; CI cũng chặn các file này)
- [x] README có hướng dẫn build và chạy ([SaveCue-Android README](https://github.com/SaveCue-Team/SaveCue-Android#readme))

Ảnh chụp: `test-evidence/`, [ảnh monitoring](https://github.com/SaveCue-Team/SaveCue-Android/tree/main/docs/monitoring/evidence).

## 5. Giới hạn đã biết

| Giới hạn | Ảnh hưởng | Hướng xử lý |
|---|---|---|
| Facebook/Instagram thường bắt đăng nhập với máy chủ; cùng một link lúc trả tiêu đề, lúc không. Facebook chặn IP của Render: cùng link chạy server trên máy cá nhân thì trả tiêu đề thật | Bài FB/IG hay chỉ có tên tạm "Bookmark Facebook n" (N2); người dùng nên đặt alias. Khi lấy được, tiêu đề đã bỏ số lượt xem và "\| Facebook" (SaveCue #34) | C9: Meta oEmbed hoặc lấy tiêu đề từ nội dung chia sẻ |
| Một số trang chặn IP máy chủ (VnExpress, Spiderum) | Không tự lấy được tiêu đề/ảnh; bookmark vẫn lưu được | Người dùng đặt alias; bản sau có thể cho app tự đọc tiêu đề khi server thất bại |
| TikTok không trả thumbnail | Thẻ TikTok không có ảnh | Hiển thị ảnh thay thế theo nguồn |
| Render gói free ngủ sau 15 phút không có request | Lần gọi đầu chậm, có thể quá timeout 10 s của app | UptimeRobot gọi `/health` mỗi 5 phút (I-01) |
| Màn hình mới có ít test (form Thêm, thẻ, bộ lọc) | Lỗi giao diện chủ yếu phát hiện khi test tay | Thêm test cho màn hình chính ở bản sau |
| APK v1.0.1 hiện phiên bản `1.0.0` trong app (`app.json` chưa đổi); `versionCode` vẫn là 1 ở cả ba bản vì profile `preview` không tự tăng | Khó phân biệt v1.0.0 và v1.0.1 trong Analytics/Crashlytics | Đã đổi `version` thành 1.0.2 từ v1.0.2; bật `autoIncrement` cho profile `preview` ở bản sau |
| Crashlytics chưa được xác minh nhận lỗi thật | Chưa chứng minh được phần theo dõi crash | Kiểm thử non-fatal trên bản build riêng |

# Đánh giá và cải tiến

> Dùng cho đề 4.4 (10 điểm). Đề chấm khả năng **thu bằng chứng → diễn giải → cải tiến → kiểm lại**, không chấm số lời khen hay lượt tải.

## 1. Đánh giá tổng quan

| Khía cạnh | Kết luận | Bằng chứng chính |
|---|---|---|
| Hữu ích | 13/19 người dùng có event mở nội dung; 11/19 đặt nhắc. Đây là tín hiệu sử dụng, chưa chứng minh hiệu quả tìm lại nội dung. | U1–U4, phỏng vấn, M2, M4 |
| Dễ dùng | 66 lượt lưu thành công, 61 lượt đổi trạng thái; chưa đủ dữ liệu để kết luận về khả năng sử dụng, cần đối chiếu SUS và task. | SUS, tỷ lệ hoàn thành task, M1, M3 |
| Độ tin cậy | Crashlytics hiển thị 100% crash-free users/sessions (19–25/12); chưa kiểm thử chủ động fatal/non-fatal. Có 4 event lỗi metadata. | M5, M6, M7, test-report |
| Đạt mục tiêu sản phẩm? | Các luồng lưu, tìm, đổi trạng thái, mở nội dung và nhắc đã có event thực tế; chưa đủ dữ liệu kết luận toàn bộ mục tiêu. | So với 4 năng lực MVP trong README |

## 2. Danh sách vấn đề

I-06 đến I-08: vấn đề từ user test (24/12) và QA, đã sửa trong v1.0.1. I-09 đến I-11: phát hiện từ Monitoring.

| # | Vấn đề | Nguồn bằng chứng | Mức độ | Quyết định | Issue |
|---|---|---|---|---|---|
| I-01 | API trên Render ngủ, request đầu tiên mất 12–60 s | Đo `/health`, lịch chạy workflow keepalive | Cao | Đã sửa (UptimeRobot) | — |
| I-02 | Vượt rate limit bằng header `X-Forwarded-For` giả; trang nguồn chậm trả 422 thay vì 504 | api-tests.md N4, N2 | Trung bình | Đã sửa (SaveCue PR #18) | — |
| I-03 | APK 116 MB | Phân tích APK bằng `unzip -lv` | Trung bình | Đã sửa (SaveCue-Android PR #8) | — |
| I-04 | Thông báo nhắc đến trễ khoảng 1 phút | Test trên máy thật (TC-REM) | Trung bình | Đã sửa; kiểm lại đạt 3/3 theo phút (SaveCue-Android PR #11) | — |
| I-05 | Thông báo nhắc giống nhau cho mọi bookmark, tiếng Anh | Test trên máy thật | Trung bình | Đã sửa nội dung ban đầu (SaveCue-Android PR #11); lỗi alias sau khi đặt nhắc đã sửa trong v1.0.2 (N1, SaveCue-Android #18), PASS trên Samsung Android 13 | — |
| I-06 | Nút "+" nổi che nút "Chi tiết" của thẻ cuối danh sách | UT-01 (3/7: P1, P3, P6), góp ý | Trung bình | Đã sửa trong v1.0.1 (SaveCue-Android #14); A1 PASS trên Samsung Android 13 | — |
| I-07 | Thông báo luôn hiện "chưa xem" sau khi mở lại app; bấm thông báo hoặc xóa bookmark có lúc không phản ứng; thông báo của bookmark đã xóa vẫn còn | UT-04 (1/7), QA | Trung bình | Đã sửa trong v1.0.1 (SaveCue-Android #14); A2, A3, A4, A5 PASS trên Samsung Android 13 | — |
| I-08 | Bài Facebook/Instagram có tiêu đề sai ("Facebook", "Đăng nhập…", hoặc mã cuối URL) | Thử API production, ảnh chụp QA 25/12 | Thấp | Đã sửa: backend SaveCue #27, #29 (đã deploy); app SaveCue-Android #15 | — |
| I-09 | Chưa đăng ký Custom Definitions trước khi thu dữ liệu | M2, M3; [ảnh cấu hình](monitoring-evidence/firebase-custom-definitions-before.webp) | Trung bình | Đề xuất cấu hình; chưa xác nhận hoàn tất | Chưa tạo |
| I-10 | URL sai định dạng bị UI chặn nhưng không có event `save_failed` trong lượt test | MON-E; [ảnh validation](monitoring-evidence/E07a-error-monitoring.webp) | Trung bình | Đã sửa (backlog A7, SaveCue-Android #14); đã quan sát tracking và hồi quy trên APK đang test | — |
| I-11 | Chưa xác minh đường truyền báo cáo fatal/non-fatal | MON-F; [Crashlytics](monitoring-evidence/firebase-crashlytics.webp) | Trung bình | Pending kiểm thử chủ động | Chưa tạo |

## 3. Cải tiến đã thực hiện

Ít nhất **1** mục đầy đủ. I-01 đến I-05 là cải tiến kỹ thuật phát hiện khi QA và monitoring (22–23/12).
Cải tiến từ kết quả user test: copy khung ở cuối mục này.

### I-01 — API không còn ngủ khi người dùng lưu link

| | |
|---|---|
| **Vấn đề** | Lần lưu link đầu tiên sau một lúc không dùng phải chờ lâu; metadata có thể quá thời gian chờ 10 s của app nên bookmark thành `FAILED` |
| **Bằng chứng trước khi sửa** | `/health` mất **12,7 s** (23/12, khoảng 11:10). Workflow GitHub "Keep API awake" (cron 10 phút) chỉ chạy **3 lần trong khoảng 9 giờ**, 2 lần lỗi (curl exit 22 sau 32 s) |
| **Nguyên nhân** | Render gói free cho server ngủ sau 15 phút không có request từ bên ngoài (health check nội bộ của Render không tính). GitHub giãn lịch cron rất mạnh với repo ít hoạt động |
| **Giải pháp** | Monitor UptimeRobot gọi `/health` mỗi 5 phút (gói free). Bỏ log `/health` để log `/metadata` dễ đọc khi phân tích (PR #22) |
| **Thực hiện** | UptimeRobot (tài khoản nhóm), PR #22 (`e0c3e66`) |
| **Cách kiểm lại** | Đo `/health` từ Việt Nam; xem uptime của UptimeRobot trong thời gian đánh giá |
| **Kết quả sau khi sửa** | `/health` **0,33–0,51 s** (5 lần), `/metadata` YouTube 0,71 s; UptimeRobot Up 100%, 0 sự cố |
| **Ảnh trước / sau** | `test-evidence/2026-12-23-apk-size-and-api-uptime.txt`; trạng thái UptimeRobot ghi trong log này (chưa có ảnh chụp) |
| **Người phụ trách** | QA và đánh giá |

### I-02 — Rate limit và mã lỗi của `/metadata`

| | |
|---|---|
| **Vấn đề** | (1) Đổi header `X-Forwarded-For` là vượt được giới hạn 30 request/phút. (2) Trang nguồn chậm trả 422 thay vì 504 như contract, làm lệch `metadata_failed.code` |
| **Bằng chứng trước khi sửa** | API-14b: 33/33 request có header giả đều 200. API-13: 422 sau 4,8 s ([api-tests.md](api-tests.md), N2, N4) |
| **Nguyên nhân** | `trustProxy: true` lấy IP do client tự đặt; lỗi timeout của undici nằm trong `cause` nên không được nhận ra |
| **Giải pháp** | `TRUST_PROXY_HOPS` (mặc định 1, đúng với Render); nhận diện timeout theo chuỗi `cause` |
| **Thực hiện** | PR #18, kèm 3 test mới |
| **Cách kiểm lại** | Chạy lại API-13, API-14b, API-14c trên server thật |
| **Kết quả sau khi sửa** | API-13: **504** sau 4,7 s. API-14b: 15/40 request bị **429**. API-14c (không header): 0/40 bị chặn nhầm |
| **Ảnh trước / sau** | `test-evidence/2026-12-22-api-manual-production.txt` → `2026-12-22-api-fix-verification.txt` |
| **Người phụ trách** | QA và đánh giá, Backend |

### I-03 — Giảm dung lượng APK

| | |
|---|---|
| **Vấn đề** | APK 116 MB: tải lâu và tốn dung lượng với người test dùng 4G |
| **Bằng chứng trước khi sửa** | 101 MB là thư viện native **không nén** cho 4 loại CPU; riêng x86 và x86_64 chiếm 56 MB |
| **Nguyên nhân** | Cấu hình mặc định build cả 4 ABI và lưu `.so` không nén |
| **Giải pháp** | `expo-build-properties`: chỉ build arm64-v8a, armeabi-v7a, x86_64; nén thư viện native (`useLegacyPackaging`). Không bật R8 vì có rủi ro crash khi chạy |
| **Thực hiện** | SaveCue-Android PR #8 |
| **Cách kiểm lại** | Đo APK của bản build tiếp theo; cài thử trên điện thoại |
| **Kết quả sau khi sửa** | **41,8 MB** (giảm 64%), khớp ước tính 42 MB |
| **Ảnh trước / sau** | `test-evidence/2026-12-23-apk-size-and-api-uptime.txt` |
| **Người phụ trách** | QA và đánh giá |

### I-04 — Thông báo nhắc đúng giờ

| | |
|---|---|
| **Vấn đề** | Thông báo nhắc đến trễ khoảng 1 phút |
| **Bằng chứng trước khi sửa** | Test trên máy thật với build `c34df614`. Manifest không có quyền báo thức chính xác |
| **Nguyên nhân** | Không có quyền này, `expo-notifications` dùng `setAndAllowWhileIdle`; Android được phép dồn và lùi thông báo để tiết kiệm pin (Android 14+ từ chối `SCHEDULE_EXACT_ALARM` mặc định) |
| **Giải pháp** | Khai báo `USE_EXACT_ALARM` (Android 13+) và `SCHEDULE_EXACT_ALARM` (Android 12) |
| **Thực hiện** | SaveCue-Android PR #11 (`0e21388`), build `3b289400` |
| **Cách kiểm lại** | Đặt trước 3 lời nhắc cách nhau 1 phút; lần lượt quan sát trong app, tại Home Android và màn hình khóa. Tiêu chí: xuất hiện trong đúng phút đã hẹn. |
| **Kết quả sau khi sửa** | **PASS 3/3 theo phút** (25/12/2026): YouTube 15:18, Facebook 15:19, Web 15:20. Foreground xác minh thông báo trong app; background và lock screen xác minh thông báo hệ thống. Không đo độ trễ theo giây. |
| **Ảnh trước / sau** | [Lịch nhắc](monitoring-evidence/I04-01-reminder-scheduled.webp), [foreground](monitoring-evidence/I04-02-foreground.webp), [background](monitoring-evidence/I04-03-background.webp), [lock screen](monitoring-evidence/I04-04-lockscreen.webp). |
| **Người phụ trách** | QA và đánh giá, Nhắc nhở và monitoring |

**Chi tiết retest I-04 (25/12/2026)**

Thiết bị Xiaomi 2211133C, Android 15 (API 35), thiết bị vật lý. APK trên máy Thịnh thuộc v1.0.1 hoặc mới hơn: DebugView ghi nhận `save_failed` với `reason=invalid_url`, hành vi được bổ sung từ bản sửa A7 trong v1.0.1. File APK v1.0.1 đã kiểm tra cũng có `versionName=1.0.0`, `versionCode=1`, nên hai giá trị này không phân biệt được các bản phát hành. Không suy rộng kết quả sang Android 13 hoặc các thiết bị khác.

| Test case | Nguồn | Giờ hẹn | Giờ quan sát | Kết quả |
|---|---|---|---|---|
| I04-TC01 — Foreground | YouTube | 15:18 | 15:18 | PASS — thông báo trong app |
| I04-TC02 — Background | Facebook | 15:19 | 15:19 | PASS — thông báo hệ thống |
| I04-TC03 — Lock screen | Web | 15:20 | 15:20 | PASS — tiêu đề Web trong nhóm thông báo hệ thống |

Ảnh chứng minh thông báo đã hiện trong phút hẹn, không xác định chính xác thời điểm hệ thống phát thông báo. TC01 không xác minh banner native khi app đang mở.

### I-05 — Thông báo nhắc cho biết nhắc xem gì

| | |
|---|---|
| **Vấn đề** | Mọi thông báo đều là "SaveCue Reminder / It is time to revisit your saved content.", tiếng Anh, không biết là bookmark nào |
| **Bằng chứng trước khi sửa** | Test trên máy thật; ảnh hưởng tới M4 (`reminder_opened` / `reminder_set`) |
| **Nguyên nhân** | Nội dung thông báo cố định trong `notificationService.ts` |
| **Giải pháp** | Tiêu đề = alias hoặc tên nội dung; nội dung = "Đến giờ xem lại · nguồn · #tag"; kênh Android "Nhắc xem lại" |
| **Thực hiện** | SaveCue-Android PR #11 (`38947d6`), 4 test mới; lỗi cập nhật alias/tag sau khi đặt nhắc: **đã sửa trong v1.0.2**, N1 của [SaveCue-Android #18](https://github.com/SaveCue-Team/SaveCue-Android/pull/18) |
| **Cách kiểm lại** | Đặt nhắc cho bookmark có alias và tag; so với user test (T5/T6) |
| **Kết quả sau khi sửa** | Xác minh một phần: ảnh trước đó hiển thị “Cs2” và “Đến giờ xem lại · YouTube”; retest 25/12 hiển thị “Zzzzz”, “Đến giờ xem lại · Facebook”, tiêu đề YouTube trong app và tiêu đề Web trên màn hình khóa. Nội dung tiếng Việt và phân biệt bookmark đạt trong phiên Xiaomi; chưa xác minh tag, fallback đầy đủ, nguồn Web trong thông báo mở rộng và điều hướng khi nhấn. Trên Samsung Android 13, nhắc đến đúng 15:24 nhưng không hiện alias. Lỗi cập nhật alias sau khi đặt nhắc đã sửa trong v1.0.2 (N1, SaveCue-Android #18); **retest v1.0.2 trên Samsung: PASS**, thông báo hiện alias mới sau khi sửa (người kiểm thử xác nhận; không chụp được thông báo hệ thống do máy hỏng nút). |
| **Ảnh trước / sau** | [Thông báo YouTube trước retest](monitoring-evidence/E04a-android-notification.webp), [Facebook](monitoring-evidence/I04-03-background.webp), [YouTube trong app](monitoring-evidence/I04-02-foreground.webp), [Web trên màn hình khóa](monitoring-evidence/I04-04-lockscreen.webp). Chưa có ảnh trước sửa trong bộ minh chứng này. |
| **Người phụ trách** | QA và đánh giá, Nhắc nhở và monitoring |

### I-06 — Nút "+" không còn che thẻ cuối danh sách

| | |
|---|---|
| **Vấn đề** | Nút "+" nổi ở góc dưới che nút "Chi tiết" và nút xóa của thẻ cuối cùng |
| **Bằng chứng trước khi sửa** | User test 24/12: **3/7** người (P1, P3, P6) nêu ở câu hỏi mở; góp ý thêm cùng nội dung ([user-testing/summary.md](user-testing/summary.md), UT-01) |
| **Nguyên nhân** | Danh sách chỉ có `padding: spacing.lg`, không chừa chỗ cho nút nổi cao 58 px (`HomeScreen.tsx`, style `content`) |
| **Giải pháp** | Thêm `paddingBottom: 58 + spacing.lg * 2` để thẻ cuối cuộn lên trên nút |
| **Thực hiện** | SaveCue-Android PR #14 (backlog A1), v1.0.0 → v1.0.1 |
| **Cách kiểm lại** | Lưu ≥ 5 bookmark, cuộn xuống cuối, bấm được "Chi tiết" của thẻ cuối mà không chạm nút "+" |
| **Kết quả sau khi sửa** | Code đã có trong APK v1.0.1; A1 PASS trên Samsung Android 13 theo xác nhận của người kiểm thử. |
| **Ảnh trước / sau** | _(chụp màn hình cuối danh sách trên v1.0.0 và v1.0.1)_ |
| **Người phụ trách** | UI (maianh183), QA và đánh giá |

### I-07 — Thông báo trong app giữ trạng thái và luôn có phản hồi

| | |
|---|---|
| **Vấn đề** | (1) Thông báo đã đọc lại thành "chưa xem" sau khi tắt mở app. (2) Bấm thông báo hoặc bấm xóa bookmark có lúc không có phản ứng gì. (3) Xóa bookmark nhưng thông báo trên thanh trạng thái vẫn còn, bấm vào báo "không tồn tại" |
| **Bằng chứng trước khi sửa** | UT-04 (1/7): "mở từ thông báo không tự đánh dấu đã xem; mở lại thông báo cũ báo không tìm thấy nội dung". QA tái hiện cả 3 ý trên v1.0.0 |
| **Nguyên nhân** | (1) Trạng thái đã đọc chỉ nằm trong bộ nhớ (`new Set()` trong `coreBindings.ts`). (2) `LibraryStore.write()` từ chối ghi khi danh sách đang tải lại sau khi metadata về ("Đang xử lý dữ liệu"), và màn hình bỏ qua lỗi đó. (3) Khi xóa chỉ hủy lịch chưa đến giờ, không gỡ thông báo đã hiện |
| **Giải pháp** | (1) Lưu id đã đọc bằng `expo-sqlite/kv-store` (P-28). (2) Ghi thì đợi lần tải đang chạy xong (P-30); lỗi còn lại hiện bằng hộp thoại; bấm thông báo của bookmark đã xóa thì báo rõ "Bookmark của thông báo này đã bị xóa". (3) Gọi `dismissNotificationAsync` khi xóa |
| **Thực hiện** | SaveCue-Android PR #14 (backlog A2, A3, A4, A5), 4 test mới; một test **thất bại khi bỏ bản sửa** của (2) |
| **Cách kiểm lại** | Đọc 1 thông báo → tắt hẳn app → mở lại: vẫn là đã đọc. Lưu link rồi xóa ngay khi thẻ vừa có tiêu đề: xóa được. Đợi thông báo nhắc hiện → xóa bookmark: thông báo mất |
| **Kết quả sau khi sửa** | Unit test 236/236 đạt ([log](test-evidence/2026-12-25-android-jest.txt)); chuỗi giao diện mới có trong APK ([log](test-evidence/2026-12-25-apk-v1.0.1-static-check.txt)). Kiểm trên Samsung Android 13: A3 và A4 PASS theo xác nhận của người kiểm thử; A2 (giữ trạng thái đã đọc sau khi tắt hẳn app) và A5 (gỡ thông báo khi xóa bookmark) PASS trên v1.0.2. |
| **Ảnh trước / sau** | _(tab Thông báo trước / sau khi mở lại app)_ |
| **Người phụ trách** | Core (danghuyenvu), Nhắc nhở và monitoring (Thịnh), QA và đánh giá |

### I-08 — Tiêu đề bài Facebook/Instagram

| | |
|---|---|
| **Vấn đề** | Bài FB/IG lưu với tiêu đề "Facebook", "Đăng nhập hoặc đăng ký để xem", hoặc mã cuối URL như "1Bwxg9HByr" |
| **Bằng chứng trước khi sửa** | Gọi `/metadata` production 25/12: link FB/IG trả 200 với tiêu đề trang đăng nhập. Ảnh chụp QA: thẻ FB có tiêu đề "1Bwxg9HByr" trong khi server trả được tiêu đề thật |
| **Nguyên nhân** | (1) FB/IG trả trang đăng nhập cho máy chủ. (2) App lưu tên tạm lấy từ URL như tiêu đề thật; `COALESCE(title, ?)` giữ tiêu đề đã có nên tiêu đề lấy về bị bỏ qua |
| **Giải pháp** | (1) Backend nhận ra tiêu đề trang đăng nhập (chỉ với domain FB/IG, khớp từ đầu chuỗi) và trả 422 `NO_METADATA`. (2) App không lưu tên tạm (`title = null`), giao diện vẫn hiện tên tạm (P-31) |
| **Thực hiện** | SaveCue PR #27, #29 (9 test, đã deploy Render); SaveCue-Android PR #15 (2 test) |
| **Cách kiểm lại** | Gọi lại `/metadata` production; lưu link FB công khai trên APK v1.0.1 |
| **Kết quả sau khi sửa** | Production 25/12: FB/IG trang đăng nhập → **422**, YouTube vẫn 200 ([log](test-evidence/2026-12-25-apk-v1.0.1-static-check.txt)). Bookmark lưu trước bản sửa giữ tên cũ. FB vẫn không ổn định: cùng một link lúc trả tiêu đề, lúc bắt đăng nhập (C9) |
| **Ảnh trước / sau** | _(thẻ FB "1Bwxg9HByr" trước / sau)_ |
| **Người phụ trách** | QA và đánh giá, Backend |

### I-09 — Bổ sung cấu hình phân tích tham số Analytics (đề xuất)

- **Trước cải tiến:** 873 event, 19 người dùng (21–25/12), trong đó 61 `status_changed`, 81 `bookmark_search`, 4 `search_result_opened`. Danh sách phương diện tùy chỉnh trống; không phân loại được `entry` lịch sử hoặc tính thời gian tìm lại từ báo cáo hiện có.
- **Giải pháp:** đăng ký phương diện sự kiện `entry`, `reason`, `granted`, `source`, `from`, `to`, `opened_in`, `code`; chỉ số `time_to_open_ms` (mili giây), `result_count`, `tag_count`. Không cần build APK.
- **Kiểm lại:** chụp cấu hình sau khi tạo, phát sinh event mới ngoài DebugView và kiểm tra báo cáo sau thời gian xử lý. Không áp dụng hồi tố.
- **Kết quả:** chưa xác nhận đã cấu hình hoặc có dữ liệu mới; không tính là cải tiến đã xác minh.
- **Minh chứng:** [trước cấu hình](monitoring-evidence/firebase-custom-definitions-before.webp), [báo cáo sự kiện](monitoring-evidence/firebase-events-overview.webp).

### I-10 — Bổ sung tracking lỗi validation

- **Trước cải tiến:** nhập chuỗi sai định dạng, UI báo yêu cầu liên kết hợp lệ nhưng không quan sát được `save_failed` trong lượt kiểm thử. Báo cáo tổng hợp vẫn có 2 event `save_failed` từ các lượt khác; không kết luận event này hoàn toàn không hoạt động.
- **Nguyên nhân (đã xác nhận trong code):** form kiểm tra URL ở `AddBookmarkScreen.tsx` rồi dừng, không tới hàm lưu có gọi `trackSaveFailure` (MON-BUG-01).
- **Giải pháp:** ghi nhận `save_failed` với `entry` phù hợp và `reason=invalid_url` khi thao tác lưu bị từ chối, tránh ghi trùng hoặc ghi theo từng ký tự. Không gửi URL thô. URL đúng định dạng nhưng không truy cập được vẫn có thể lưu theo thiết kế local-first; lỗi metadata là sự kiện riêng.
- **Kiểm lại:** nhập URL sai, nhấn lưu, xác minh UI từ chối và DebugView nhận đúng một event; kiểm tra lại luồng lưu hợp lệ.
- **Thực hiện:** backlog A7, SaveCue-Android PR #14: khi bấm Lưu với URL sai, gọi `trackSaveFailure(new InvalidUrlError(), entry)`; màn mở từ Chia sẻ truyền `entry="share"`. Có trong APK v1.0.1.
- **Kết quả:** **Đã kiểm lại ngày 25/12/2026:** UI từ chối URL sai; DebugView ghi `save_failed` lúc 15:33:46 và 15:33:52, với `reason=invalid_url` quan sát được. Lưu `https://example.com` ghi `save_success` lúc 15:37:02, `entry=manual` (PASS hồi quy tracking). Người kiểm thử xác nhận hoàn thành các bước bổ sung, nhưng chưa cung cấp ảnh riêng của `save_failed.entry` hoặc số lần nhấn để đối chiếu chống trùng. APK trên máy Thịnh thuộc v1.0.1 hoặc mới hơn: DebugView ghi nhận `save_failed` với `reason=invalid_url`, hành vi được bổ sung từ bản sửa A7 trong v1.0.1. File APK v1.0.1 đã kiểm tra cũng có `versionName=1.0.0`, `versionCode=1`, nên hai giá trị này không phân biệt được các bản phát hành. Kết luận: đã xác minh lỗi tracking chính và hồi quy; các tiêu chí phụ chưa có minh chứng độc lập. M1 lịch sử = 66/(66+2) = 97,06% giữ nguyên, có thể cao hơn thực tế; không gộp event DebugView mới vào số liệu lịch sử.
- **Minh chứng:** Trước: [UI validation](monitoring-evidence/E07a-error-monitoring.webp), [báo cáo event](monitoring-evidence/firebase-events-overview.webp). Sau: [UI từ chối URL](monitoring-evidence/I10-01-validation-after.webp), [save_failed và reason](monitoring-evidence/I10-02-save-failed-reason.webp), [save_success hồi quy](monitoring-evidence/I10-03-save-success-regression.webp).

### I-11 — Xác minh Crashlytics chủ động (đề xuất)

- **Hiện trạng:** 100% crash-free users và sessions trong 19–25/12; chưa có bằng chứng test fatal/non-fatal đầu cuối.
- **Giải pháp và kiểm lại:** trên development build riêng, tạo non-fatal có kiểm soát và fatal test, mở lại app, kiểm tra báo cáo đúng loại lỗi/phiên bản. Không đưa nút gây lỗi vào APK phát hành hoặc trộn lỗi thử nghiệm với dữ liệu người dùng.
- **Kết quả:** Pending; không suy ra Crashlytics phát hiện mọi lỗi từ dashboard 100%.
- **Minh chứng:** [Crashlytics](monitoring-evidence/firebase-crashlytics.webp).

### I-__ — ______ (khung cho cải tiến từ user test)

| | |
|---|---|
| **Vấn đề** | |
| **Bằng chứng trước khi sửa** | Ví dụ: 3/5 người không tự làm được T_; câu nói của P_; metric M_ = __% |
| **Nguyên nhân** | |
| **Giải pháp** | |
| **Thực hiện** | PR #__, commit `____`, phiên bản v__ → v__ |
| **Cách kiểm lại** | Test lại với __ người / chạy lại TC-__ / so sánh metric |
| **Kết quả sau khi sửa** | Ví dụ: 2/2 người tự làm được; TC-__ đạt |
| **Ảnh trước / sau** | `test-evidence/I-__-before.png`, `I-__-after.png` |
| **Người phụ trách** | |

## 4. Vấn đề còn lại và ưu tiên phát hành sau

Mỗi mục phải có issue trên GitHub kèm hướng giải quyết.

| Ưu tiên | Vấn đề | Issue | Đề xuất giải pháp | Lý do ưu tiên |
|---|---|---|---|---|
| 1 | Từ chối quyền thông báo khi **tạo** bookmark có giờ nhắc thì cả bookmark không được lưu; thông báo lỗi bằng tiếng Anh | # | Lưu bookmark trước, báo riêng lỗi nhắc bằng tiếng Việt kèm nút mở Cài đặt | Người dùng mất dữ liệu vừa nhập |
| 2 | Một số trang (VnExpress, Spiderum) chặn IP máy chủ nên không có tiêu đề tự động (N3) | # | Gợi ý người dùng đặt alias; thử lấy metadata từ phía app khi server bị chặn | Gặp thường với báo Việt Nam |
| 3 | TikTok không có thumbnail (N1) | # | Dùng ảnh mặc định theo nguồn | Chỉ ảnh hưởng hiển thị |
| 4 | Đổi alias/tag sau khi đặt nhắc thì thông báo vẫn hiện tên cũ | [SaveCue-Android #18](https://github.com/SaveCue-Team/SaveCue-Android/pull/18) | **Đã sửa trong v1.0.2** — N1: lên lịch lại thông báo khi sửa bookmark có `remindAt` | PASS trên Samsung Android 13 (v1.0.2) |
| 5 | Trong sheet chia sẻ của YouTube, SaveCue chỉ hiện sau khi bấm "Khác/More" | # | Hướng dẫn trên landing page hoặc lần mở app đầu tiên | Do YouTube dùng sheet riêng, app không đổi được |
| 6 | Thiếu Custom Definitions (I-09) | Chưa tạo | Cấu hình và xác minh event mới | Đo M2/M3 chính xác hơn |
| 7 | Hoàn thiện minh chứng phụ I-10 | — | Lưu ảnh `entry` của `save_failed`, đối chiếu số lần nhấn với số event | Tracking chính đã xác minh; không suy ra M1 lịch sử đã hết sai lệch |
| 8 | Chưa kiểm thử Crashlytics chủ động (I-11) | Chưa tạo | Test trên build riêng | Xác minh khả năng thu lỗi |

## 5. Bảo trì

| Nội dung | Kế hoạch |
|---|---|
| Theo dõi crash | Kiểm tra Crashlytics (project `savecue-ec421`) hằng ngày trong thời gian đánh giá |
| Backend | UptimeRobot gọi `/health` mỗi 5 phút, báo email khi sập. Render free: 750 giờ/tháng, đủ cho 1 service chạy liên tục. Workflow "Keep API awake" chỉ là dự phòng; tắt sau khi chấm điểm |
| Quy trình phát hành | Merge PR vào `main` (CI: lint, typecheck, test) → `eas build --profile preview` từ `main` → đính APK vào GitHub Release của SaveCue-Android |
| Quản lý phiên bản | Tăng version/versionCode phù hợp khi phát hành; ghi commit và EAS Build ID, tách phạm vi dữ liệu theo bản phát hành khi có thể. Không thay đổi dữ liệu lịch sử. |
| Kênh nhận góp ý | ______ (landing page) |

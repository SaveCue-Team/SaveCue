# Đánh giá và cải tiến

> Dùng cho đề 4.4 (10 điểm). Đề chấm khả năng **thu bằng chứng → diễn giải → cải tiến → kiểm lại**, không chấm số lời khen hay lượt tải.

## 1. Đánh giá tổng quan

| Khía cạnh | Kết luận | Bằng chứng chính |
|---|---|---|
| Hữu ích | | U1–U4, phỏng vấn, M2, M4 |
| Dễ dùng | | SUS, tỷ lệ hoàn thành task, M1, M3 |
| Độ tin cậy | | M5, M6, M7, test-report |
| Đạt mục tiêu sản phẩm? | | So với 4 năng lực MVP trong README |

## 2. Danh sách vấn đề

Từ I-06 trở đi: vấn đề phát hiện trong user test (24/12) và Firebase.

| # | Vấn đề | Nguồn bằng chứng | Mức độ | Quyết định | Issue |
|---|---|---|---|---|---|
| I-01 | API trên Render ngủ, request đầu tiên mất 12–60 s | Đo `/health`, lịch chạy workflow keepalive | Cao | Đã sửa (UptimeRobot) | — |
| I-02 | Vượt rate limit bằng header `X-Forwarded-For` giả; trang nguồn chậm trả 422 thay vì 504 | api-tests.md N4, N2 | Trung bình | Đã sửa (SaveCue PR #18) | — |
| I-03 | APK 116 MB | Phân tích APK bằng `unzip -lv` | Trung bình | Đã sửa (SaveCue-Android PR #8) | — |
| I-04 | Thông báo nhắc đến trễ khoảng 1 phút | Test trên máy thật (TC-REM) | Trung bình | Đã sửa, chờ kiểm lại trên máy (SaveCue-Android PR #11) | — |
| I-05 | Thông báo nhắc giống nhau cho mọi bookmark, tiếng Anh | Test trên máy thật | Trung bình | Đã sửa, chờ kiểm lại trên máy (SaveCue-Android PR #11) | — |
| I-06 | | UT-__, M__, TC-__ | | Sửa trong v__ | # |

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
| **Ảnh trước / sau** | `test-evidence/2026-12-23-apk-size-and-api-uptime.txt`; ảnh UptimeRobot: `monitoring-evidence/api-uptime-uptimerobot.png` (chụp sau user test) |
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
| **Cách kiểm lại** | Đặt nhắc sau 2–3 phút, tắt màn hình, ghi giờ thông báo đến (TC-REM) |
| **Kết quả sau khi sửa** | _(điền sau khi test trên máy)_ |
| **Ảnh trước / sau** | _(ảnh thông báo kèm giờ)_ |
| **Người phụ trách** | QA và đánh giá, Nhắc nhở và monitoring |

### I-05 — Thông báo nhắc cho biết nhắc xem gì

| | |
|---|---|
| **Vấn đề** | Mọi thông báo đều là "SaveCue Reminder / It is time to revisit your saved content.", tiếng Anh, không biết là bookmark nào |
| **Bằng chứng trước khi sửa** | Test trên máy thật; ảnh hưởng tới M4 (`reminder_opened` / `reminder_set`) |
| **Nguyên nhân** | Nội dung thông báo cố định trong `notificationService.ts` |
| **Giải pháp** | Tiêu đề = alias hoặc tên nội dung; nội dung = "Đến giờ xem lại · nguồn · #tag"; kênh Android "Nhắc xem lại" |
| **Thực hiện** | SaveCue-Android PR #11 (`38947d6`), 4 test mới |
| **Cách kiểm lại** | Đặt nhắc cho bookmark có alias và tag; so với user test (T5/T6) |
| **Kết quả sau khi sửa** | _(điền sau khi test trên máy)_ |
| **Ảnh trước / sau** | _(ảnh thông báo trước / sau)_ |
| **Người phụ trách** | QA và đánh giá, Nhắc nhở và monitoring |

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
| 4 | Đổi alias/tag sau khi đặt nhắc thì thông báo vẫn hiện tên cũ | # | Lên lịch lại thông báo khi sửa bookmark có `remindAt` | Ít gặp |
| 5 | Trong sheet chia sẻ của YouTube, SaveCue chỉ hiện sau khi bấm "Khác/More" | # | Hướng dẫn trên landing page hoặc lần mở app đầu tiên | Do YouTube dùng sheet riêng, app không đổi được |

## 5. Bảo trì

| Nội dung | Kế hoạch |
|---|---|
| Theo dõi crash | Kiểm tra Crashlytics (project `savecue-ec421`) hằng ngày trong thời gian đánh giá |
| Backend | UptimeRobot gọi `/health` mỗi 5 phút, báo email khi sập. Render free: 750 giờ/tháng, đủ cho 1 service chạy liên tục. Workflow "Keep API awake" chỉ là dự phòng; tắt sau khi chấm điểm |
| Quy trình phát hành | Merge PR vào `main` (CI: lint, typecheck, test) → `eas build --profile preview` từ `main` → đính APK vào GitHub Release của SaveCue-Android |
| Kênh nhận góp ý | ______ (landing page) |

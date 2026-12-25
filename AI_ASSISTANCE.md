# AI Assistance — SaveCue

> Áp dụng cho cả hai repo: [SaveCue](https://github.com/SaveCue-Team/SaveCue) (tài liệu, backend `/metadata`, đánh giá) và [SaveCue-Android](https://github.com/SaveCue-Team/SaveCue-Android) (ứng dụng).
> Mỗi thành viên tự điền phần việc của mình. Mức AI của từng PR cũng ghi trong mô tả PR.

## 1. Mức hỗ trợ AI

| Mức | Ý nghĩa |
|---|---|
| **L0** | Không dùng AI |
| **L1** | AI để tra cứu, giải thích, gợi ý nhỏ; người viết gần như toàn bộ |
| **L2** | AI viết nháp code/tài liệu; người đọc kỹ, chỉnh sửa, chạy test và chịu trách nhiệm |
| **L3** | AI viết phần lớn; người chủ yếu nêu yêu cầu, kiểm tra kết quả và chạy test |

## 2. Công cụ

| Công cụ | Ai dùng | Dùng cho |
|---|---|---|
| Claude Code (Claude Opus) | QA và đánh giá | Code backend, CI/build, sửa lỗi Android, tài liệu đánh giá, phân tích số liệu |
| ChatGPT | Nhắc nhở và monitoring | Thiết kế MVP, sinh code TypeScript/Jest, hướng dẫn Firebase, Expo/EAS, phân tích số liệu và soạn báo cáo |

## 3. Phần việc dùng AI

### QA và đánh giá (kèm logo, poster)

| Phần việc | Repo / PR | Mức | AI làm gì | Người làm gì |
|---|---|---|---|---|
| Bộ tài liệu đánh giá: test case, test data, kịch bản và form user test, mẫu monitoring/improvements | SaveCue #15 | L2 | Soạn khung và nội dung theo đề A3 | Chọn phạm vi, sửa theo app thật, dùng trong buổi test |
| Script tạo Google Form từ `questionnaire.md` | SaveCue #15 | L3 | Viết Apps Script | Chạy, kiểm tra form |
| Gộp backend `/metadata` vào repo, CI backend | SaveCue #16 | L3 | Viết code, test, workflow | Review, deploy lên Render |
| Sửa rate limit `X-Forwarded-For`, trả 504 khi timeout, thay `cheerio` | SaveCue #18 | L3 | Phát hiện qua test API, viết bản sửa và test | Duyệt, kiểm lại trên server |
| Kết quả test API local/production, kiểm lại bản sửa | SaveCue #19, #20 | L2 | Chạy curl, ghi log và bảng kết quả | Rà kết quả, quyết định mức độ lỗi |
| Hướng dẫn đăng ký custom definitions trên Firebase | SaveCue #21 | L2 | Liệt kê tham số từ code analytics | Chuyển cho người phụ trách Firebase |
| Ẩn log `/health` trên Render | SaveCue #22 | L3 | Viết bản sửa | Kiểm tra log Render sau deploy |
| Cập nhật monitoring, improvements, số đo APK/API | SaveCue #23 | L2 | Đo, viết nháp | Thiết lập UptimeRobot, xác nhận số liệu |
| Tổng hợp user test (SUS, U1–U7, vấn đề) | SaveCue #24 | L2 | Xuất CSV ẩn danh, tính điểm, viết nháp | Tổ chức buổi test, thu form, duyệt nhận định |
| Báo cáo kiểm thử, file này | SaveCue #25 | L2 | Chạy lại test, kiểm bản phát hành, viết nháp | Điền máy test, duyệt |
| EAS Build, CI app, phát hành APK | SaveCue-Android #1, #5, #6 | L3 | Viết `eas.json`, `ci.yml`, `app.config.js`, sửa lint, dọn file mẫu | Đăng nhập EAS, chạy build, tải lên secret |
| Gộp nhánh monitoring (giải quyết conflict) | SaveCue-Android #4 | L3 | Giải quyết conflict, chạy test | Review |
| Giảm dung lượng APK 116 → 41,8 MB | SaveCue-Android #8 | L3 | Phân tích APK, cấu hình build | Cài thử APK |
| Bấm thẻ mở nội dung, dọn Cài đặt | SaveCue-Android #9 | L3 | Viết bản sửa | Test trên máy |
| Icon ứng dụng từ logo | SaveCue-Android #10 | L2 | Script sinh các cỡ icon từ SVG | **Thiết kế logo (L0)**, duyệt icon |
| Nội dung thông báo theo bookmark, quyền exact alarm | SaveCue-Android #11 | L3 | Viết code và test | Đề xuất yêu cầu, test thông báo trên máy |
| Đồng bộ README và proposals | SaveCue-Android #12 | L2 | Viết nháp | Duyệt |
| Cập nhật user test lên 7 người, backlog sửa lỗi 25/12 | SaveCue #26, #28 | L2 | Tính lại SUS, đối chiếu góp ý với code, viết nháp backlog | Thu form, chốt mục sửa ngay và người phụ trách |
| Không trả tiêu đề trang đăng nhập Facebook/Instagram; bỏ số lượt xem và "\| Facebook" khỏi tiêu đề | SaveCue #27, #29, #34 | L3 | Thử API production, viết bản sửa và test | Phát hiện lỗi từ ảnh chụp, kiểm lại trên production |
| Sửa backlog A1–A9 (nút "+", trạng thái đã đọc, thông báo, onboarding, `save_failed`, tên tạm) | SaveCue-Android #14, #15 | L3 | Viết code, test tái hiện lỗi, ghi proposals | Tái hiện lỗi, test trên Samsung Android 13 |
| Gộp B1–B5 với A9 (giải quyết conflict) | SaveCue-Android #16 | L3 | Giải quyết conflict, sửa test | Review, test trên máy |
| Sửa góp ý test máy N1–N5 (lên lịch lại nhắc khi đổi alias, tên tạm "Bookmark Facebook 3", ẩn nút chưa dùng, ô thẻ trên bàn phím) | SaveCue-Android #18 | L3 | Viết code và test | Đưa góp ý, chọn cách đánh số, test trên máy |
| Build và phát hành v1.0.1, v1.0.2; kiểm tĩnh APK | SaveCue-Android releases; SaveCue #30, #31, #36 | L2 | Chạy EAS build, kiểm bundle và chứng chỉ ký, viết nháp kết quả | Tạo GitHub Release, cài và test trên máy, chụp ảnh minh chứng |
| Rà tài liệu monitoring, khai báo AI repo Android | SaveCue #32; SaveCue-Android #17 | L2 | Đối chiếu số liệu với code, viết nháp | Duyệt, chuyển góp ý cho người phụ trách |
| Poster A0 ([PDF](https://drive.google.com/file/d/1jMYD-mBDtI4ppfXp1bddFdgL_cZwuenh/view?usp=sharing)) | — | L2 | Viết nháp nội dung chữ; kiểm tra 3 mã QR quét đúng link | Thiết kế bố cục và đồ họa trên Figma, chỉnh nội dung, chọn hình |

### Android core

| Phần việc | Repo / PR | Mức | AI làm gì | Người làm gì |
|---|---|---|---|---|
| | | | | |

### Android UI

| Phần việc | Repo / PR | Mức | AI làm gì | Người làm gì |
|---|---|---|---|---|
| | | | | |

### Backend và DevOps

| Phần việc | Repo / PR | Mức | AI làm gì | Người làm gì |
|---|---|---|---|---|
| Chốt API contract `POST /metadata` và cấu trúc dữ liệu (`docs/decisions.md`) | SaveCue, `bb2dc7a` (PR #16) | L1 | Gợi ý phương án stateless proxy, mã lỗi HTTP và các rủi ro SSRF cần chặn | Đối chiếu yêu cầu local-first của app, chốt contract `200/400/422/429/504` với nhóm |
| Hiện thực Backend Metadata Core (`api/src/app.ts`, `routes/`, `services/`, `config.ts`, `errors.ts`) | SaveCue, `bb2dc7a` (PR #16) | L2 | Viết nháp/sinh khung Fastify, Zod validation, LRU cache, semaphore giới hạn đồng thời, trích xuất oEmbed và HTML | Xác định kiến trúc phân lớp, đọc kiểm tra và chỉnh sửa luồng xử lý, chạy typecheck/build và xác minh response |
| Lớp bảo mật SSRF và làm sạch dữ liệu (`api/src/security/ipGuard.ts`, `safeFetch.ts`, `sanitize.ts`) | SaveCue, `bb2dc7a` (PR #16) | L3 | Sinh phần lớn mã kiểm tra IP public (`ipaddr.js`), `safeDnsLookup`, kiểm soát redirect thủ công, giới hạn stream `</head>` và sanitize UTF-8 | Đặt yêu cầu bảo mật (chặn private IP, metadata cloud, `javascript:`), rà soát kết quả và kiểm chứng qua test |
| Bộ unit/integration test Backend (`tests/api/`, 5 suite — 30 test ban đầu) | SaveCue, `bb2dc7a` (PR #16) | L3 | Sinh phần lớn test Vitest + Supertest và mock `fetchImpl` cho các luồng lỗi `400/422/429/504` | Chạy `vitest`, `typecheck:tests`, `npm audit --omit=dev` và kiểm tra độ phủ các kịch bản lỗi |
| Thiết lập Github Actions CI (`.github/workflows/ci.yml`, `.gitignore`) | SaveCue, `bb2dc7a`, `29658d4` (PR #16) | L2 | Viết nháp workflow 3 job (`repo-hygiene`, `api-ci`, `app-ci`) và gợi ý cách truyền `outputs` giữa job | Phát hiện lỗi `hashFiles` ở job-level khi chạy CI thật, sửa sang `needs.repo-hygiene.outputs`, bổ sung regex chặn secret (`ios/`, `GoogleService-Info.plist`) và kiểm tra CI xanh |

### Nhắc nhở và monitoring

| Phần việc | Repo / PR | Mức | AI làm gì | Người làm gì |
|---|---|---|---|---|
| Xác định phạm vi MVP Reminder và Monitoring | SaveCue-Android | L2 | Đề xuất roadmap, event schema, luồng xử lý và giới hạn | Chọn phạm vi theo benchmark, đối chiếu kiến trúc nhóm |
| Firebase Analytics và Crashlytics | SaveCue-Android, `src/analytics/` | L3 | Sinh phần lớn code service, event types, helper tracking, wrapper metadata và mở nội dung | Tích hợp SDK, cấu hình Firebase, áp dụng code, chạy test và xác minh event trên thiết bị |
| Local Reminder | SaveCue-Android, `src/reminder/`, PR #13 | L3 | Sinh phần lớn code quyền, lập lịch/hủy, service, xử lý notification response và tích hợp store/UI | Áp dụng code, xử lý tích hợp, chạy test, kiểm tra thông báo trên Android thật |
| Unit test và integration test | SaveCue-Android, `__tests__/analytics/`, `__tests__/reminder/` | L3 | Sinh mock, test case và code kiểm thử | Chạy Jest, typecheck, lint; cung cấp log thực tế; kiểm tra lỗi và sửa theo kết quả |
| Môi trường và phát hành | SaveCue-Android, `app.json`, `package.json` | L1 | Hướng dẫn xử lý dependency, Android SDK, Gradle, EAS và Git | Cấu hình máy, cài thư viện, chạy build, kiểm thử APK và commit |
| Kiểm thử Monitoring và phân tích M1–M8 | SaveCue, `monitoring.md`, `monitoring-test-report.md` | L2 | Soạn quy trình, tính toán số liệu, diễn giải và viết nháp báo cáo | Thao tác trên app, thu ảnh DebugView/Analytics/Crashlytics, cung cấp số liệu và rà soát kết luận |
| Cập nhật tài liệu cải tiến và khai báo AI | SaveCue, `improvements.md`, `AI_ASSISTANCE.md` | L2 | Soạn nội dung bổ sung từ bằng chứng và kết quả đã cung cấp | Xác nhận mức AI, trạng thái kiểm thử và duyệt trước khi commit |

Các đoạn code đáng kể do AI sinh tập trung ở `src/analytics/`, `src/reminder/`, các test tương ứng và phần tích hợp vào API, store, root layout, HomeScreen. Mức L3 được khai báo cho các phần AI viết phần lớn, không đồng nghĩa toàn bộ dự án do AI thực hiện. Các PR chưa xác định số được tham chiếu theo đường dẫn mã nguồn; thành viên bổ sung liên kết PR/commit nếu cần.

## 4. Cách nhóm kiểm soát phần AI viết

- Mọi thay đổi đi qua PR, có 1 người review trước khi merge.
- Code chỉ được coi là xong khi lint, typecheck và test chạy đạt trên máy và trên CI. Tính năng native (share intent, thông báo) được test trên máy Android thật.
- Kết luận đánh giá (mức độ lỗi, vấn đề ưu tiên, cải tiến) do thành viên quyết định dựa trên số liệu; AI chỉ tính toán và viết nháp.
- Không đưa dữ liệu cá nhân của người test (tên, số điện thoại) cho AI hoặc vào repo; kết quả được ẩn danh thành P1…P5.
- Không đưa keystore, `.env`, `google-services.json` vào repo; CI chặn các file này.

## 5. Giới hạn đã gặp khi dùng AI

- AI có thể dùng API cũ của Expo/React Native; nhóm đối chiếu với tài liệu Expo SDK 58 và chạy build thật để kiểm.
- AI không tự kiểm được hành vi trên máy thật (share intent, giờ thông báo); các phần này luôn được test tay.
- Một số đề xuất của AI khác `docs/decisions.md`; nhóm ghi vào `proposals.md` và quyết định trước khi chuyển thành quyết định chính thức.

- Trong phần Monitoring, AI bỏ sót bước đăng ký Custom Definitions trước khi thu dữ liệu. Nhóm phát hiện khi phân tích M2/M3; dữ liệu lịch sử không tự được phân loại hồi tố. Không suy diễn kết quả thiếu bằng chứng.

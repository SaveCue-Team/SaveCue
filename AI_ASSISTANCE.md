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
| ______ | ______ | ______ |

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
| Báo cáo kiểm thử, file này | SaveCue (PR này) | L2 | Chạy lại test, kiểm bản phát hành, viết nháp | Điền máy test, duyệt |
| EAS Build, CI app, phát hành APK | SaveCue-Android #1, #5, #6 | L3 | Viết `eas.json`, `ci.yml`, `app.config.js`, sửa lint, dọn file mẫu | Đăng nhập EAS, chạy build, tải lên secret |
| Gộp nhánh monitoring (giải quyết conflict) | SaveCue-Android #4 | L3 | Giải quyết conflict, chạy test | Review |
| Giảm dung lượng APK 116 → 41,8 MB | SaveCue-Android #8 | L3 | Phân tích APK, cấu hình build | Cài thử APK |
| Bấm thẻ mở nội dung, dọn Cài đặt | SaveCue-Android #9 | L3 | Viết bản sửa | Test trên máy |
| Icon ứng dụng từ logo | SaveCue-Android #10 | L2 | Script sinh các cỡ icon từ SVG | **Thiết kế logo (L0)**, duyệt icon |
| Nội dung thông báo theo bookmark, quyền exact alarm | SaveCue-Android #11 | L3 | Viết code và test | Đề xuất yêu cầu, test thông báo trên máy |
| Đồng bộ README và proposals | SaveCue-Android #12 | L2 | Viết nháp | Duyệt |
| Poster A0 | — | ______ | ______ | ______ |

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
| | | | | |

### Nhắc nhở và monitoring

| Phần việc | Repo / PR | Mức | AI làm gì | Người làm gì |
|---|---|---|---|---|
| | | | | |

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

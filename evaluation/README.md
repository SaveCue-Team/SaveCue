# Evaluation — Kiểm thử và đánh giá SaveCue (A3)

Thư mục gom mọi bằng chứng kiểm thử và đánh giá cho báo cáo mục **2.5 Testing and Deployment** và **2.6 Product Evaluation**, ứng với đề A3 mục 3.5, 4.2–4.5.

```
evaluation/
├── README.md                    # file này: tiến độ, liên kết với rubric
├── test-data.md                 # link và đoạn text mẫu để test
├── test-cases.md                # test case thủ công + kết quả
├── api-tests.md                 # test web service /metadata
├── test-report.md               # tóm tắt kết quả kiểm thử
├── test-evidence/               # ảnh chụp, video ngắn khi test
├── user-testing/
│   ├── consent-form.md          # phiếu đồng ý
│   ├── task-script.md           # kịch bản buổi test + các task
│   ├── observation-template.md  # phiếu quan sát (copy cho từng người)
│   ├── questionnaire.md         # nội dung Google Form (SUS + câu hỏi)
│   ├── notes/                   # P1.md … P5.md (ẩn danh)
│   └── summary.md               # tổng hợp kết quả user test
├── monitoring.md                # số liệu Firebase + phân tích
├── firebase-custom-definitions.md # đăng ký tham số event trên Firebase (trước user test)
├── monitoring-evidence/         # ảnh dashboard, export số liệu
└── improvements.md              # vấn đề → bằng chứng → sửa → kiểm lại
```

Mẫu báo lỗi: [.github/ISSUE_TEMPLATE/bug_report.md](../.github/ISSUE_TEMPLATE/bug_report.md)

---

## Liên kết với rubric A3

| Đề A3 | Điểm | File |
|---|---:|---|
| 3.5 Testing and QA | trong 10 | `test-cases.md`, `api-tests.md`, `test-report.md`, test tự động trong repo |
| 3.6 APK chạy trên Android 13 (API 33) | trong 10 | `test-report.md` mục "Kiểm tra bản phát hành" |
| 4.2 User testing ≥ 5 người ngoài nhóm | 12 | `user-testing/` |
| 4.3 Monitoring và metric | 10 | `monitoring.md`, `monitoring-evidence/` |
| 4.4 Đánh giá và cải tiến | 10 | `improvements.md` + GitHub Issues |
| 4.5 Bằng chứng | — | toàn bộ thư mục, đã ẩn danh |

---

## Tiến độ

### Làm được trước khi có APK
- [ ] Điền `test-data.md`, gửi link mẫu vào máy test
- [ ] Rà `test-cases.md`, bổ sung theo bản code mới nhất
- [x] Chạy `npm test` của API và app ở local; test API thủ công ở local
- [ ] Chạy lại `api-tests.md` trên server đã deploy
- [ ] Cài emulator Android 13 (API 33)
- [ ] Chốt với người làm monitoring: danh sách event + Firebase có trong APK trước user test
- [ ] Tạo Google Form từ `questionnaire.md`
- [ ] Tuyển 5–6 người ngoài nhóm, chốt giờ test
- [ ] Viết sẵn phần "mục đích" và "hạn chế" trong `monitoring.md`

### Cần APK hoặc Firebase
- [ ] Phiên bản APK test: `v______` · link: ______
- [ ] Chạy toàn bộ test case, điền kết quả thực tế, tạo issue cho lỗi
- [ ] Tải và cài APK trên Android 13 từ link phát hành
- [ ] User test P1–P5
- [ ] Thu số liệu Firebase, viết phân tích
- [ ] Sửa ít nhất 1 vấn đề, kiểm lại, ghi vào `improvements.md`
- [ ] Tạo issue cho các vấn đề còn lại

---

## Ghi chú QA khi đọc code (22/12)

Đã đọc cả 4 repo trong tổ chức. Cần nhóm xác nhận. Kết quả xác nhận cũng phải ghi vào báo cáo mục 2.1 (đã làm / làm một phần / để sau).

| Repo / nhánh | Có gì |
|---|---|
| `SaveCue-Android` (`main` @ `4cc606e`) | SQLite + migration, `expo-share-intent`, urlParser, normalize, sourceDetector, mở nội dung, store Zustand, 105 test Jest. **Giao diện vẫn là màn hình mẫu Expo.** |
| `SaveCue` nhánh `Android-UI` | Đủ màn hình, trạng thái loading/empty/error, đặt nhắc. **Chạy bằng dữ liệu giả.** |
| `SaveCue` nhánh `feature/metadata-api-ci` | API `/metadata` + CI, 30 test. PR #14 đã đóng nhưng **chưa merge vào `main`.** |
| `SaveCueAPI` | API `/bookmarks` demo từ A2, không phải API app đang gọi |
| `SaveCue-LandingPage` | Còn nội dung A2 ("Đang thiết kế", link prototype) |

| # | Quan sát | Ảnh hưởng | Phụ trách |
|---|---|---|---|
| Q1 | Giao diện (`Android-UI`, dữ liệu giả) và lõi (`SaveCue-Android`, SQLite + Share) chưa được ghép | Chưa có app hoàn chỉnh để test và phát hành; đề 3.1 không tính UI dùng dữ liệu dựng sẵn | Android core + Android UI |
| Q2 | Chưa repo nào có Firebase / Sentry | Đề 4.3 bắt buộc; phải có trong APK **trước** buổi user test | Nhắc nhở và monitoring |
| Q3 | Chưa có release, APK, CI cho app, `AI_ASSISTANCE.md` | Đề 3.6, mục 5.3, mục 6 | Backend và DevOps + cả nhóm |
| Q4 | Nhánh UI có chọn ảnh/file (`expo-document-picker`, `expo-image-picker`) trong khi `decisions.md` C-02 ghi hoãn F08 | Cập nhật `decisions.md` hoặc báo cáo cho khớp | Android UI |
| Q5 | Cài đặt → "Nhắc tự động", "Nhắc riêng theo lịch" hiện "Chức năng này sẽ được triển khai ở công đoạn tiếp theo" | Ghi là tính năng để sau; người dùng thử có thể bấm nhầm | Android UI |
| Q6 | API trả 422 thay vì 504 khi trang nguồn chậm (API-13) | Lệch contract, lệch metric `metadata_failed.code` | Backend và DevOps |
| Q7 | Chưa xác định URL backend đã deploy (`savecue.id.vn` không phản hồi khi kiểm tra 22/12) | Đề 3.6: backend phải đang chạy | Backend và DevOps |
| Q8 | Issue #1–#10 trên repo `SaveCue` vẫn mở | GitHub Project phải phản ánh trạng thái thật | Cả nhóm |

## Đã làm (22/12)

- [x] Chạy 105 test Jest của `SaveCue-Android`: **105/105 đạt**, coverage dòng 93,6%
- [x] Chạy 30 test Vitest của API: **30/30 đạt**
- [x] Test thủ công API ở local: 15/16 case chạy, 14 đạt, 1 lệch contract (API-13)
- [x] Lưu log vào `test-evidence/`

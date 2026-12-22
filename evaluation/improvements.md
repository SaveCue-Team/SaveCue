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

| # | Vấn đề | Nguồn bằng chứng | Mức độ | Quyết định | Issue |
|---|---|---|---|---|---|
| I-01 | | UT-__, M__, TC-__ | | Sửa trong v__ | # |
| I-02 | | | | Để sau | # |

## 3. Cải tiến đã thực hiện

Ít nhất **1** mục đầy đủ. Copy khung này cho mỗi cải tiến.

### I-__ — ______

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
| 1 | | # | | |
| 2 | | # | | |
| 3 | | # | | |

## 5. Bảo trì

| Nội dung | Kế hoạch |
|---|---|
| Theo dõi crash | Kiểm tra Crashlytics ______ |
| Backend | Kiểm tra `/health` ______; hạn của gói host miễn phí ______ |
| Quy trình phát hành | Tag `vX.Y.Z` → CI build APK → GitHub Release |
| Kênh nhận góp ý | ______ (landing page) |

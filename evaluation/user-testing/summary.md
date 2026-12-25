# Tổng hợp user test

> Dữ liệu gốc: Google Sheet user test, xuất ẩn danh ra [results.csv](results.csv). Mã người tham gia đánh lại P1…P7 theo thứ tự nộp form (trên form có 2 người cùng nhập mã "P2").

## 1. Thông tin chung

| | |
|---|---|
| Ngày test | 23–24/12/2026 |
| Số người (ngoài nhóm) | 7: 6 sinh viên, 1 vừa học vừa làm. Cả 7 đồng ý cho dùng câu trả lời ẩn danh |
| APK | EAS build `cd356b36` (main `459cd55`) |
| Cách làm | Làm các task trong [task-script.md](task-script.md), rồi điền Google Form ([questionnaire.md](questionnaire.md)) |
| Hay lưu nội dung từ | Trình duyệt 7/7, YouTube 4/7, Facebook 3/7, TikTok 1/7 |

## 2. Kết quả chính

| Chỉ số | P1 | P2 | P3 | P4 | P5 | P6 | P7 | Trung bình |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| **SUS (0–100)** | 67,5 | 72,5 | 52,5 | 85 | 47,5 | 55 | 67,5 | **63,9** (trung vị 67,5) |
| U1 Gom nội dung một chỗ | 3 | 4 | 3 | 4 | 4 | 4 | 4 | 3,7 |
| U2 Tìm lại nhanh hơn | 4 | 4 | 2 | 1 | 3 | 5 | 3 | 3,1 |
| U3 Nhắc giúp nhớ xem lại | 3 | 4 | 1 | 3 | 3 | 5 | 3 | 3,1 |
| U4 Alias/tag đáng công | 3 | 2 | 3 | 4 | 3 | 4 | 3 | 3,1 |
| U5 Thông báo không phiền | 4 | 2 | 3 | 3 | 3 | 5 | 3 | 3,3 |
| U6 Yên tâm riêng tư | 3 | 3 | 3 | 3 | 3 | 5 | 3 | 3,3 |
| U7 Hài lòng chung | 3 | 4 | 1 | 3 | 3 | 4 | 3 | 3,0 |
| Giới thiệu cho bạn (0–10) | 7 | 3 | 2 | 10 | 6 | 8 | 10 | 6,6 |

- SUS cách tính chuẩn: câu lẻ (điểm − 1), câu chẵn (5 − điểm), tổng × 2,5. Mốc trung bình thường dùng là 68, nên **63,9 là hơi dưới trung bình**. Điểm chênh nhiều giữa các người (47,5–85). Với n = 7 đây chỉ là chỉ báo.
- U1–U7 thang 1–5. Điểm cao nhất là **U1 (gom một chỗ, 3,7)**: đúng giá trị cốt lõi của app. Thấp nhất là U7 (hài lòng chung, 3,0).
- Muốn dùng tiếp trong tuần tới: **Có 3 · Có thể 4 · Không 0**.

## 3. Vấn đề phát hiện

| # | Vấn đề | Ai gặp | Số người | Xử lý |
|---|---|---|---:|---|
| UT-01 | Nút "Thêm" nổi che nút trên thẻ cuối danh sách, không bấm được | P1, P3 ("overlap các nút"), P6 (đề xuất cho kéo nút nổi đi chỗ khác) | 3/7 | Ứng viên I-06 (thêm khoảng trống cuối danh sách) |
| UT-02 | Giao diện rối, màu chói, thanh tìm kiếm chiếm nhiều chỗ | P1, P3 | 2/7 | Issue # |
| UT-03 | Chưa có chế độ tối | P2, P4 | 2/7 | Để sau (Issue #) |
| UT-04 | Mở từ thông báo không tự đánh dấu đã xem; mở lại thông báo cũ báo "không tìm thấy nội dung" | P1 | 1/7 | Issue # |
| UT-05 | Trên một số máy chỉ nhận thông báo khi mở app | P3 | 1/7 | Issue # (nghi do tối ưu pin của hãng máy) |
| UT-06 | Tag có ký tự đặc biệt/emoji lưu được nhưng không hiện trên thẻ | P1 | 1/7 | Issue # |
| UT-07 | Lưu trùng link không có cảnh báo | P1 | 1/7 | Đã có đề xuất trong proposals.md |
| UT-08 | Không xóa được nhiều mục cùng lúc; không lưu được file ghi âm | P3, P1 | 1/7 mỗi ý | Để sau |
| UT-09 | Khó tìm lại một lời nhắc khi đã lưu nhiều; muốn sắp xếp theo trạng thái | P6 | 1/7 | Để sau |

## 4. Nhận xét tiêu biểu

- Tính năng hữu ích nhất: **tag** (P1, P3, P4), **gom nội dung nhiều app vào một chỗ** (P2), **nhắc nhở** (P6), **lưu** (P7).
- "Tags. Vì có thể phân loại nội dung học tập hoặc giải trí… cụ thể hơn để tìm" — P1
- "Gom bookmark của nhiều ứng dụng vào 1 chỗ. Vì nó tiện" — P2
- "Tính năng nhắc nhở, hữu ích cho nhiều việc" — P6
- "Giao diện hơi loạn mắt, chưa nhấn mạnh trọng tâm… nên cải thiện bố cục." — P1
- "Máy tôi phải vào app thì mới thông báo nên nó vô dụng." — P3

## 5. Giới hạn

Mẫu nhỏ (n = 7), hầu hết là sinh viên, mẫu thuận tiện. Chỉ dùng trong một buổi nên chưa đo được thói quen lâu dài. Form không ghi thời gian làm từng task.

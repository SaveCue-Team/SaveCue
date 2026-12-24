# Tổng hợp user test

> Dữ liệu gốc: Google Sheet user test, xuất ẩn danh ra [results.csv](results.csv). Mã người tham gia đánh lại P1…P5 theo thứ tự nộp form.

## 1. Thông tin chung

| | |
|---|---|
| Ngày test | 23–24/12/2026 |
| Số người (ngoài nhóm) | 5, đều là sinh viên, cả 5 đồng ý cho dùng câu trả lời ẩn danh |
| APK | EAS build `cd356b36` (main `459cd55`) |
| Cách làm | Làm các task trong [task-script.md](task-script.md), rồi điền Google Form ([questionnaire.md](questionnaire.md)) |
| Hay lưu nội dung từ | Trình duyệt 5/5, YouTube 3/5, Facebook 2/5, TikTok 1/5 |

## 2. Kết quả chính

| Chỉ số | P1 | P2 | P3 | P4 | P5 | Trung bình |
|---|---:|---:|---:|---:|---:|---:|
| **SUS (0–100)** | 67,5 | 72,5 | 52,5 | 85 | 47,5 | **65,0** (trung vị 67,5) |
| U1 Gom nội dung một chỗ | 3 | 4 | 3 | 4 | 4 | 3,6 |
| U2 Tìm lại nhanh hơn | 4 | 4 | 2 | 1 | 3 | 2,8 |
| U3 Nhắc giúp nhớ xem lại | 3 | 4 | 1 | 3 | 3 | 2,8 |
| U4 Alias/tag đáng công | 3 | 2 | 3 | 4 | 3 | 3,0 |
| U5 Thông báo không phiền | 4 | 2 | 3 | 3 | 3 | 3,0 |
| U6 Yên tâm riêng tư | 3 | 3 | 3 | 3 | 3 | 3,0 |
| U7 Hài lòng chung | 3 | 4 | 1 | 3 | 3 | 2,8 |
| Giới thiệu cho bạn (0–10) | 7 | 3 | 2 | 10 | 6 | 5,6 |

- SUS cách tính chuẩn: câu lẻ (điểm − 1), câu chẵn (5 − điểm), tổng × 2,5. Mốc trung bình thường dùng là 68, nên **65,0 là hơi dưới trung bình**. Với n = 5 đây chỉ là chỉ báo.
- U1–U7 thang 1–5. Điểm cao nhất là **U1 (gom một chỗ, 3,6)**: đúng giá trị cốt lõi của app. Thấp nhất là U2, U3, U7 (2,8).
- Muốn dùng tiếp trong tuần tới: **Có 2 · Có thể 3 · Không 0**.

## 3. Vấn đề phát hiện

| # | Vấn đề | Ai gặp | Số người | Xử lý |
|---|---|---|---:|---|
| UT-01 | Nút "Thêm" nổi che nút trên thẻ cuối danh sách, không bấm được | P1, P3 ("overlap các nút") | 2/5 | Ứng viên I-06 (thêm khoảng trống cuối danh sách) |
| UT-02 | Giao diện rối, màu chói, thanh tìm kiếm chiếm nhiều chỗ | P1, P3 | 2/5 | Issue # |
| UT-03 | Chưa có chế độ tối | P2, P4 | 2/5 | Để sau (Issue #) |
| UT-04 | Mở từ thông báo không tự đánh dấu đã xem; mở lại thông báo cũ báo "không tìm thấy nội dung" | P1 | 1/5 | Issue # |
| UT-05 | Trên một số máy chỉ nhận thông báo khi mở app | P3 | 1/5 | Issue # (nghi do tối ưu pin của hãng máy) |
| UT-06 | Tag có ký tự đặc biệt/emoji lưu được nhưng không hiện trên thẻ | P1 | 1/5 | Issue # |
| UT-07 | Lưu trùng link không có cảnh báo | P1 | 1/5 | Đã có đề xuất trong proposals.md |
| UT-08 | Không xóa được nhiều mục cùng lúc; không lưu được file ghi âm | P3, P1 | 1/5 mỗi ý | Để sau |

## 4. Nhận xét tiêu biểu

- Tính năng hữu ích nhất: **tag** (P1, P3, P4) và **gom nội dung nhiều app vào một chỗ** (P2).
- "Tags. Vì có thể phân loại nội dung học tập hoặc giải trí… cụ thể hơn để tìm" — P1
- "Gom bookmark của nhiều ứng dụng vào 1 chỗ. Vì nó tiện" — P2
- "Giao diện hơi loạn mắt, chưa nhấn mạnh trọng tâm… nên cải thiện bố cục." — P1
- "Máy tôi phải vào app thì mới thông báo nên nó vô dụng." — P3

## 5. Giới hạn

Mẫu nhỏ (n = 5), toàn sinh viên, mẫu thuận tiện. Chỉ dùng trong một buổi nên chưa đo được thói quen lâu dài. Form không ghi thời gian làm từng task.

# Bảng hỏi sau khi dùng thử (nội dung Google Form)

> Chỉ gửi cho người **đã dùng app** trong buổi test (đề 4.2). Không hỏi tên, email, số điện thoại. Tắt "Thu thập địa chỉ email" trong Google Form.

## Phần A — Thông tin buổi test

1. **Mã người tham gia** (nhóm điền giúp, ví dụ P3) — *Trả lời ngắn, bắt buộc*
2. **Bạn đồng ý cho nhóm dùng câu trả lời ẩn danh trong báo cáo môn học?** — *Bắt buộc* · Đồng ý / Không đồng ý

## Phần B — System Usability Scale (SUS)

Thang 1–5: **1 = Hoàn toàn không đồng ý**, **5 = Hoàn toàn đồng ý**. Dạng *Lưới trắc nghiệm* hoặc 10 câu *Thang tuyến tính*, giữ nguyên thứ tự.

| # | Câu |
|---|---|
| S1 | Tôi nghĩ tôi sẽ muốn dùng ứng dụng này thường xuyên. |
| S2 | Tôi thấy ứng dụng phức tạp một cách không cần thiết. |
| S3 | Tôi thấy ứng dụng dễ sử dụng. |
| S4 | Tôi nghĩ tôi cần người hỗ trợ kỹ thuật mới dùng được ứng dụng này. |
| S5 | Tôi thấy các chức năng trong ứng dụng được kết hợp tốt với nhau. |
| S6 | Tôi thấy ứng dụng có quá nhiều điểm không nhất quán. |
| S7 | Tôi nghĩ hầu hết mọi người sẽ học cách dùng ứng dụng này rất nhanh. |
| S8 | Tôi thấy ứng dụng rất rườm rà, khó dùng. |
| S9 | Tôi cảm thấy rất tự tin khi dùng ứng dụng. |
| S10 | Tôi cần học nhiều thứ trước khi có thể dùng được ứng dụng này. |

**Cách tính điểm SUS (0–100)**
- Câu lẻ (S1, S3, S5, S7, S9): điểm − 1
- Câu chẵn (S2, S4, S6, S8, S10): 5 − điểm
- Cộng 10 câu, nhân **2,5**

Google Sheets (đặt 10 câu ở cột C:L):
```
=((C2-1)+(5-D2)+(E2-1)+(5-F2)+(G2-1)+(5-H2)+(I2-1)+(5-J2)+(K2-1)+(5-L2))*2.5
```
Tham khảo: ~68 là mức trung bình; với n = 5 chỉ nên coi là chỉ báo, không kết luận thống kê.

## Phần C — Hữu ích và hài lòng

Thang 1–5.

| # | Câu |
|---|---|
| U1 | SaveCue giúp tôi gom nội dung từ nhiều ứng dụng vào một chỗ. |
| U2 | Tôi tìm lại nội dung đã lưu nhanh hơn so với cách tôi đang dùng. |
| U3 | Tính năng nhắc giúp tôi nhớ xem lại nội dung. |
| U4 | Việc gắn tên gợi nhớ / thẻ là đáng công bỏ ra. |
| U5 | Thông báo nhắc **không** gây phiền. |
| U6 | Tôi yên tâm về quyền riêng tư khi dùng SaveCue. |
| U7 | Nhìn chung, tôi hài lòng với SaveCue. |

8. **Bạn có giới thiệu SaveCue cho bạn bè không?** — Thang 0–10 (NPS, tùy chọn)
9. **Trong tuần tới bạn có muốn tiếp tục dùng SaveCue không?** — Có / Có thể / Không

## Phần D — Câu hỏi mở

10. Tính năng nào hữu ích nhất với bạn? Vì sao?
11. Lúc nào bạn thấy khó hoặc bối rối khi dùng?
12. Có gì khiến bạn **không** muốn dùng SaveCue?
13. Bạn muốn thêm hoặc sửa gì?

## Phần E — Hồ sơ (tùy chọn, không định danh)

14. Bạn là: Sinh viên / Vừa học vừa làm / Khác
15. Bạn hay lưu nội dung từ (chọn nhiều): YouTube / TikTok / Facebook / Trình duyệt / Khác
16. Cách bạn đang lưu nội dung (chọn nhiều): Nút Lưu trong app gốc / Chụp màn hình / Gửi tin nhắn cho bản thân / Ghi chú / Không lưu

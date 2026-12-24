# Kịch bản user test

**Mục tiêu:** kiểm tra người dùng có **tự** lưu, tìm lại, theo dõi trạng thái và nhận nhắc xem lại được không (đề 3: "without assistance from the development team").

**Người tham gia:** ≥ 5 sinh viên ngoài nhóm, có dùng YouTube/TikTok/Facebook. Không chọn người đã xem demo hoặc đã góp ý thiết kế.

**Vai trò trong buổi test**
- **Người điều phối:** đọc kịch bản, giao task, không chỉ cách làm.
- **Người ghi chép:** ghi nhanh lỗi/câu nói đáng chú ý vào sheet user test.

## Chuẩn bị (trước mỗi buổi)

- [ ] Máy test đã cài APK `v______`, **dữ liệu trống** (gỡ cài lại hoặc xóa dữ liệu app)
- [ ] Đã đăng nhập YouTube/TikTok/Facebook hoặc mở sẵn các link trong Zalo/ghi chú
- [ ] Tắt các thông báo khác (Không làm phiền nhưng cho phép SaveCue)
- [ ] Bật quay màn hình (nếu được đồng ý)
- [ ] Phiếu đồng ý, phiếu quan sát, link Google Form
- [ ] Đồng hồ bấm giờ

Nếu người tham gia dùng máy riêng: gửi link APK, hướng dẫn cài như trên landing page (đây cũng là test hướng dẫn cài đặt).

## Lời mở đầu (đọc cho người tham gia)

> "Cảm ơn bạn đã tham gia. Hôm nay mình thử một ứng dụng tên SaveCue. Mình đang kiểm tra ứng dụng chứ không kiểm tra bạn, nên chỗ nào khó là lỗi của ứng dụng. Trong lúc làm, bạn vừa làm vừa nói ra suy nghĩ của mình nhé, ví dụ 'mình đang tìm nút lưu'. Mình sẽ không hướng dẫn trong lúc bạn làm, nhưng nếu bạn bí quá thì cứ nói 'bỏ qua'."

## Các task

Đọc từng task, **không dùng tên nút trong app** khi giao task.

| # | Task (đọc cho người tham gia) | Thành công khi | Tối đa | Metric liên quan |
|---|---|---|---|---|
| T1 | "Bạn thấy video YouTube này hay và muốn để dành xem sau. Hãy lưu nó vào SaveCue." | Bookmark xuất hiện trong danh sách | 3 phút | Lưu thành công, `save_success` |
| T2 | "Lưu thêm video TikTok này, đặt tên gợi nhớ là 'Công thức nấu ăn' và gắn một thẻ tùy bạn." | Có alias + ít nhất 1 tag | 3 phút | `has_alias`, `tag_count` |
| T3 | (Nhóm đã có sẵn ~8 bookmark mẫu) "Tìm lại video về nấu ăn mà bạn vừa lưu." | Mở được đúng bookmark | 2 phút | Thời gian tìm, `search_result_opened` |
| T4 | "Bạn đã xem xong video YouTube lúc nãy. Hãy đánh dấu cho ứng dụng biết." | Trạng thái "Đã xem" | 2 phút | `status_changed` (kiểm chứng C1) |
| T5 | "Hãy nhờ ứng dụng nhắc bạn xem lại video TikTok sau 2 phút nữa." | Đặt được nhắc (kể cả cấp quyền) | 3 phút | `reminder_set`, `notification_permission` |
| T6 | (Khi thông báo hiện) "Hãy xem lại nội dung từ thông báo vừa nhận." | Mở đúng bookmark từ thông báo | 2 phút | `reminder_opened` |
| T7 | "Bạn không cần bài báo này nữa. Hãy xóa nó." | Bookmark bị xóa | 2 phút | — |

> Thứ tự T5 → T7 → T6 giúp chờ thông báo mà không phí thời gian.
> T3 cần dữ liệu mẫu: thêm trước 8 bookmark (có 1 bookmark tiêu đề có dấu "Nấu ăn…") **sau** khi người tham gia làm xong T1–T2, hoặc dùng máy test thứ hai đã có dữ liệu.

**Mức hoàn thành ghi trong phiếu**
- **S** – tự làm được
- **SH** – làm được sau gợi ý (ghi rõ gợi ý gì)
- **F** – không làm được / bỏ qua

Gợi ý chỉ được đưa ra sau khi người tham gia bí > 1 phút hoặc tự xin, và phải ghi lại.

## Sau các task

1. Mời làm Google Form ([questionnaire.md](questionnaire.md)), khoảng 5 phút.
2. Phỏng vấn ngắn (ghi nguyên văn nếu được):
   - "Phần nào bạn thấy dễ hoặc thích nhất?"
   - "Lúc nào bạn thấy khó hoặc bối rối?"
   - "Hiện tại bạn lưu nội dung bằng cách nào? SaveCue có thay được cách đó không, vì sao?"
   - "Nếu được sửa một thứ trong ứng dụng, bạn sửa gì?"
   - "Bạn có muốn dùng tiếp trong tuần tới không?"
3. Cảm ơn. Nếu đồng ý dùng tiếp, để APK trên máy họ (số liệu retention).

## Sau buổi test (nhóm)

- [ ] Xuất Google Sheet ra CSV, xóa tên/số điện thoại, đổi thành P1…P5, lưu vào `user-testing/results.csv`
- [ ] Đổi tên video/ảnh theo mã P#, lưu ngoài repo (Drive của nhóm, chia sẻ giới hạn)
- [ ] Ghi lỗi mới thành issue, label `found-in-user-test`

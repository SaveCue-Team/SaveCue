# Backlog sửa lỗi và góp ý — 25/12/2026

> Tổng hợp từ: user test ([user-testing/summary.md](user-testing/summary.md), UT-01…UT-09), góp ý thêm của người dùng, lỗi QA tự phát hiện, báo cáo monitoring ([SaveCue-Android](https://github.com/SaveCue-Team/SaveCue-Android/blob/main/docs/monitoring/monitoring-test-report.md)) và thử API production.
> Đối chiếu code trên `SaveCue-Android` @ `ae5d16b`. Cập nhật cột **Trạng thái** khi làm xong.
> **25/12 chiều:** A1–A9 và B1–B5 đã merge vào `main` (`871abeb`) và có trong APK `v1.0.1` (EAS `d7df34b3`). Unit test 236/236 đạt; APK đã kiểm tĩnh ([log](test-evidence/2026-12-25-apk-v1.0.1-static-check.txt)). Đã kiểm trên Samsung Android 13: cài đè giữ dữ liệu, A1, A3, A4, A7 và B1–B5 PASS. Nhắc đến đúng 15:24 nhưng không hiện alias; lỗi cập nhật alias sau khi đặt nhắc đã sửa trong v1.0.2 (N1, PR `fix/backlog-n1-n5`), chờ retest. "Chờ QA máy" chỉ áp dụng cho các mục chưa được xác nhận riêng.
> **25/12 tối:** góp ý từ lượt test Samsung được sửa thành N1–N5 (mục D), merge ở SaveCue-Android #18 và phát hành **v1.0.2** (EAS `3b326165`, commit `61d4fc3`, [log](test-evidence/2026-12-25-apk-v1.0.2-static-check.txt)). Trên v1.0.2: N1–N5, A2, A5 PASS trên Samsung Android 13.

**Phụ trách theo vai trò:** UI = maianh183 · Core = danghuyenvu · Nhắc nhở & Monitoring = Thịnh (HacvaVang) · Backend/DevOps · QA

**Trạng thái:** `Chưa làm` · `Cần tái hiện` · `Cần làm rõ` · `Đang làm` · `Chờ QA máy` (đã merge, chưa kiểm trên điện thoại) · `Xong` · `Để sau`

## A. Nên sửa ngay (trước 23:59 25/12)

Các mục Android gom vào **1 PR, build 1 lần** (`v1.0.1`). A6 là backend, chỉ cần deploy lại Render.

| # | Vấn đề | Bằng chứng | Nguyên nhân / cách sửa | Công sức | Build lại APK | Người xử lý | QA kiểm lại | Trạng thái |
|---|---|---|---|---|---|---|---|---|
| A1 | Nút "+" che nút trên thẻ cuối danh sách | UT-01 (3/7), góp ý | Danh sách chỉ có `padding: spacing.lg` (`src/screens/HomeScreen.tsx`, style `content`). Thêm `paddingBottom` bằng chiều cao nút | Rất nhỏ | Có | UI – maianh183 | Cuộn xuống cuối, bấm được "Chi tiết" → **I-06** | **Xong** · PASS trên Samsung Android 13 (25/12, người kiểm thử xác nhận) |
| A2 | Thông báo luôn hiện "chưa xem" sau khi tắt và mở lại app | QA | Trạng thái đã đọc chỉ lưu trong bộ nhớ (`readNotifications = new Set()`, `src/data/coreBindings.ts`). Lưu bằng `expo-sqlite/kv-store` (có sẵn, không thêm thư viện) | Nhỏ | Có | Core – danghuyenvu (hoặc Thịnh) | Đọc → tắt app → mở lại, vẫn là đã đọc → **I-07** | **Xong** · Android #14; PASS trên Samsung Android 13 (v1.0.2, tắt hẳn app rồi mở lại vẫn "đã xem") |
| A3 | Bấm thông báo hoặc bấm xóa bookmark có lúc không có phản ứng | QA, UT-04 | Lỗi bị bỏ qua, không báo cho người dùng (`handlePressNotification`, `handleDeleteBookmark` trong `HomeScreen.tsx`). Nghi do lỗi "Đang xử lý dữ liệu. Vui lòng đợi." khi app đang tải (`libraryStore.ts`). Sửa: hiện lỗi, đợi tải xong rồi thử lại | Nhỏ | Có | UI – maianh183 | QA **tái hiện** trước: xóa ở đâu, bookmark loại gì, có hiện lỗi không | **Xong** · PASS trên Samsung Android 13 (25/12, người kiểm thử xác nhận) |
| A4 | Mục "Nhắc riêng" trong tab Thông báo không có tác dụng | QA | Tab chỉ hiện nhắc **đã đến giờ** (`remindAt <= now`); bấm thì có thể gặp lỗi bị bỏ qua như A3. Cần làm rõ: bấm không mở được, hay không thấy nhắc đã đặt | Nhỏ–vừa | Có | Nhắc nhở – Thịnh + UI | QA mô tả lại các bước | **Xong** · PASS trên Samsung Android 13 (25/12, người kiểm thử xác nhận) |
| A5 | Xóa bookmark nhưng thông báo đã hiện trên thanh trạng thái vẫn còn; bấm vào thì báo "Bookmark không còn tồn tại." | QA | Chỉ hủy lịch chưa đến giờ (`cancelScheduledNotificationAsync`). Thêm `dismissNotificationAsync` khi xóa | Rất nhỏ | Có | Nhắc nhở – Thịnh | Đợi thông báo hiện → xóa bookmark → thông báo mất | **Xong** · Android #14; PASS trên Samsung Android 13 (v1.0.2, xóa bookmark thì thông báo của nó mất) |
| A6 | Facebook/Instagram trả tiêu đề "Đăng nhập hoặc đăng ký để xem" / "Instagram" | Thử API production 25/12 | FB/IG bắt đăng nhập, server nhận trang đăng nhập. Nhận ra tiêu đề kiểu trang đăng nhập → trả `NO_METADATA`, app dùng tên dự phòng và gợi ý đặt alias | Nhỏ | **Không** (deploy Render) | Backend/DevOps | Gọi lại `/metadata` với link `facebook.com/share/v/…`, `instagram.com/p/…`, `instagram.com/reel/…` | **Xong** · SaveCue #27, #29; production trả 422 cho FB/IG trang đăng nhập (25/12). Trên máy: link không lấy được tiêu đề hiện tên tạm, đúng thiết kế. Phần lớn link Facebook bị chặn vì Facebook chặn IP của Render (chạy server tại máy cá nhân thì cùng link trả tiêu đề thật) |
| A7 | Nhập URL sai không ghi event `save_failed` | MON-BUG-01 | Form dừng trước khi gọi phần ghi event (`analyzeUrl` trong `AddBookmarkScreen.tsx`). Gọi `trackSaveFailure` ở nhánh báo lỗi | Rất nhỏ | Có | Monitoring – Thịnh | Kiểm trong DebugView → cập nhật M1 | **Xong** · PASS trên Samsung Android 13 (25/12, người kiểm thử xác nhận) |
| A8 | Chưa xin quyền thông báo khi mở app | Góp ý, QA | Hiện app chỉ hỏi khi đặt nhắc lần đầu. Thêm màn giới thiệu ở lần mở đầu, có nút "Bật thông báo" và "Để sau". Không bật hộp hỏi quyền ngay, vì bị từ chối 2 lần thì Android không cho hỏi lại | Vừa | Có | Nhắc nhở – Thịnh + UI | Cài mới → mở app → thấy màn giới thiệu | **Xong** · Android #14; màn giới thiệu hiện sau khi cài đè trên Samsung Android 13 |
| A9 | Bài Facebook lưu với tiêu đề là mã cuối URL (ví dụ "1Bwxg9HByr") dù server trả được tiêu đề thật | QA, ảnh chụp 25/12 | App lưu tên tạm lấy từ URL như tiêu đề thật; `applyMetadata` dùng `COALESCE(title, ?)` nên tiêu đề lấy về bị bỏ qua. Sửa: không lưu tên tạm (`title = null`), giao diện vẫn hiện tên tạm (P-31) | Rất nhỏ | Có | Core – QA | Lưu link FB có tiêu đề công khai → thẻ đổi sang tiêu đề thật. Bookmark cũ giữ tên cũ | Chờ QA máy · Android #15 |

### Nếu còn thời gian (cùng lần build)

| # | Vấn đề | Cách sửa | Người xử lý | Trạng thái |
|---|---|---|---|---|
| B1 | Filter "Tất cả" thừa | Bỏ "Tất cả", bấm để chọn/bỏ chọn; không chọn gì nghĩa là lấy tất cả | UI – maianh183 | **Xong** · PASS trên Samsung Android 13 (25/12, người kiểm thử xác nhận) |
| B2 | Xóa tag đang được dùng mà không có cảnh báo | Hiện "Tag đang dùng ở N bookmark", cho chọn gỡ hoặc hủy | UI + Core | **Xong** · PASS trên Samsung Android 13 (25/12, người kiểm thử xác nhận) |
| B3 | Phần search, filter và thẻ thống kê chiếm gần hết màn hình | Thu gọn filter thành một nút mở bảng chọn (chưa cần màn riêng) | UI – maianh183 | **Xong** · PASS trên Samsung Android 13 (25/12, người kiểm thử xác nhận) |
| B4 | Mở từ Chia sẻ phải bấm "Lấy thông tin liên kết" mới thấy tiêu đề/ảnh | Tự gọi `/metadata` khi màn Thêm mở từ Chia sẻ, hiện khung xám khi chờ; nút Lưu không chờ API | UI – maianh183 | **Xong** · PASS trên Samsung Android 13 (25/12, người kiểm thử xác nhận) |
| B5 | Ảnh thẻ dùng `Image` của React Native, không lưu đệm ra đĩa | Đổi sang `expo-image` (đã có trong `package.json`): lưu đệm, ảnh tạm, hiệu ứng hiện dần | UI – maianh183 | **Xong** · PASS trên Samsung Android 13 (25/12, người kiểm thử xác nhận) |

## C. Chưa sửa bây giờ (ghi issue, đưa vào kế hoạch bảo trì)

| # | Vấn đề / góp ý | Bằng chứng | Lý do để sau | Hướng làm | Phụ trách | Issue |
|---|---|---|---|---|---|---|
| C1 | Dark mode | UT-03 (2/7), góp ý | Phải rà toàn bộ theme | Bảng màu tối, theo cài đặt của máy | UI | # |
| C2 | Import/export dữ liệu (chuyển từ app khác, đổi máy) | Góp ý | Cần định dạng file, chọn file, xử lý trùng | Xuất/nhập JSON hoặc HTML bookmark | Core | # |
| C3 | Xóa nhiều bookmark, xóa theo nguồn | UT-08, góp ý | Cần chế độ chọn nhiều | Nhấn giữ để chọn nhiều | UI + Core | # |
| C4 | Ghi nhắc vào Google Calendar | Góp ý | Cần quyền lịch hoặc tích hợp Google | Bản nhẹ: mở app Lịch với sự kiện điền sẵn | Nhắc nhở | # |
| C5 | Tiếng Anh | Góp ý | Phải tách toàn bộ chuỗi chữ | i18n | UI | # |
| C6 | Màn search và filter riêng | UT-02, góp ý | Đổi điều hướng | Làm sau B3 nếu vẫn chật | UI | # |
| C7 | Giao diện đặt nhắc kiểu lịch + đồng hồ | Góp ý | Cần thư viện native, phải test lại phần nhắc | Bộ chọn ngày giờ của Android | Nhắc nhở + UI | # |
| C8 | Quản lý tag ngay ở bộ lọc, không phải vào Cài đặt | Góp ý | Đổi luồng UI | Nhấn giữ tag ở bộ lọc để sửa/xóa | UI | # |
| C9 | Lấy tiêu đề Facebook/Instagram thật; thêm nguồn Instagram | Thử API | Cần Meta oEmbed và app token đã duyệt; phải sửa `decisions.md` | oEmbed, hoặc lấy tiêu đề từ nội dung chia sẻ | Backend + Core | # |
| C10 | Tag có emoji/ký tự đặc biệt không hiện | UT-06 (1/7) | Chưa tái hiện được | Tái hiện, thêm test | Core | # |
| C11 | Lưu trùng link không cảnh báo | UT-07 (1/7) | Đã có trong `proposals.md`, chờ nhóm quyết | Cảnh báo "Đã lưu trước đó" | Core | # |
| C12 | Chỉ nhận thông báo khi mở app (một số máy) | UT-05 (1/7) | Do tối ưu pin của hãng máy, app không tự sửa được | Hướng dẫn tắt tối ưu pin trong Cài đặt | Nhắc nhở | # |
| C13 | Khó tìm lại nhắc khi đã lưu nhiều; sắp xếp theo trạng thái | UT-09 (1/7) | Tính năng mới | Lọc "Có nhắc", sắp xếp theo trạng thái | UI | # |
| C14 | Không lưu được file ghi âm | UT-08 (1/7) | Ngoài phạm vi MVP | Thêm loại file audio | Core | # |
| C15 | Crashlytics chưa được xác minh nhận lỗi thật | MON-VERIFY-02 | Cần bản build riêng để gây lỗi thử | Gửi lỗi non-fatal trên bản test | Monitoring | # |
| C16 | Nhập URL tay phải bấm nút mới lấy metadata; sau khi lưu app gọi `/metadata` lần nữa | QA đọc code | Cần test để không ghi đè tiêu đề người dùng đã sửa | Gọi sau khi ngừng gõ ~600 ms; bỏ lần gọi ngầm nếu đã có tiêu đề và ảnh | UI + Core | # |
| C17 | Danh sách không lazy load: `ScrollView` + `.map()` vẽ mọi thẻ và tải mọi ảnh cùng lúc | QA đọc code | Phải tách phần đầu trang thành `ListHeaderComponent`, dễ lỗi giao diện sát hạn | Đổi sang `FlatList` | UI | # |
| C18 | Vuốt ngang để xóa thông báo trong tab Thông báo (N6) | Test Samsung 25/12 | Cần cử chỉ vuốt và quyết định xóa = ẩn hay đánh dấu đã xem | `Swipeable` của react-native-gesture-handler | UI + Nhắc nhở | # |

## D. Góp ý từ test trên máy Samsung (25/12) — v1.0.2

| # | Vấn đề | Cách sửa | Trạng thái |
|---|---|---|---|
| N1 | Sửa alias/tag sau khi đặt nhắc thì thông báo vẫn hiện tên cũ (I-05) | Lên lịch lại thông báo khi sửa bookmark có `remindAt` trong tương lai | **Xong** · [SaveCue-Android #18](https://github.com/SaveCue-Team/SaveCue-Android/pull/18); PASS trên Samsung (v1.0.2) |
| N2 | Link không lấy được tiêu đề hiện mã cuối URL hoặc "Chưa có tiêu đề" | Hiện "Bookmark `nguồn` `số thứ tự trong nguồn`", tính lúc hiển thị, không lưu vào DB; thông báo dùng "Bookmark `nguồn`" | **Xong** · #18; PASS ([ảnh](test-evidence/v1.0.2-samsung/S13-02-n2-placeholder-title.webp)) |
| N3 | Mục chưa dùng được ("Về ứng dụng", chính sách, icon chuông) | Ẩn | **Xong** · #18; PASS |
| N4 | Nhãn "Nhắc riêng" trên thẻ thông báo trông như nút nhưng không làm gì | Bỏ nhãn | **Xong** · #18; PASS |
| N5 | Bấm tạo thẻ, ô nhập bị bàn phím che | Tự cuộn tới ô thẻ khi bàn phím mở, focus ô nhập | **Xong** · #18; PASS |
| N6 | Muốn vuốt ngang để xóa thông báo | Để sau, xem C18 | Để sau |

## Log phân công

| Người | Việc ngày 25/12 |
|---|---|
| maianh183 (UI) | A1, A3; cùng làm A4, A8; B1, B3, B4, B5 nếu còn thời gian |
| danghuyenvu (Core) | A2; B2 nếu còn thời gian |
| Thịnh (Nhắc nhở & Monitoring) | A4, A5, A7, A8; số liệu Firebase cho M1–M8 trong [monitoring.md](monitoring.md) |
| Backend/DevOps | A6 và deploy Render; build APK `v1.0.1` sau khi PR Android merge, tạo GitHub Release |
| QA | Tái hiện A3, làm rõ A4; test lại A1–A8 trên APK mới; ghi I-06, I-07 vào [improvements.md](improvements.md); tạo issue cho mục C |

**Thứ tự:** sửa A1–A8 → merge 1 PR Android → build `v1.0.1` → QA test lại → cập nhật `improvements.md`, `test-report.md`, đổi link APK trong README.

## Nhật ký

| Thời gian | Ai | Nội dung |
|---|---|---|
| 25/12 | QA | Tạo backlog từ user test (n = 7), góp ý thêm và đối chiếu code |
| 25/12 | QA | Thêm B4, B5, C16, C17 (lấy metadata khi thêm, lazy load ảnh) |
| 25/12 | QA | Thêm A9. A1–A9: SaveCue-Android #14, #15; A6: SaveCue #27, #29 (đã deploy) |
| 25/12 | QA | B1–B5: SaveCue-Android #16; gỡ xung đột với A9 (tên tạm không bao giờ được lưu) |
| 25/12 | QA | Build APK `v1.0.1` từ `main` @ `871abeb`; kiểm tĩnh APK và API production. Chưa test trên máy tại thời điểm build; kết quả bổ sung ở dòng sau |
| 25/12 | QA | Bổ sung kết quả Samsung Android 13 theo xác nhận người kiểm thử: cài đè giữ dữ liệu; A1, A3, A4, A7, B1–B5 PASS; nhắc đúng 15:24 nhưng không hiện alias. |
| 25/12 | QA | N1–N5: SaveCue-Android #18; build `v1.0.2` (EAS `3b326165`), kiểm tĩnh, Release v1.0.2. Samsung: N1–N5, A2, A5 PASS; ảnh trong `test-evidence/v1.0.2-samsung/` (thông báo hệ thống không chụp được do máy hỏng nút) |

# Kiểm thử web service `/metadata`

Backend: thư mục `api/` của repo `SaveCue` (Fastify). Test tự động: `tests/api/*.test.ts` (vitest), chạy trong `.github/workflows/ci.yml`.

| | |
|---|---|
| URL local | `http://localhost:3000` |
| URL deploy | `https://savecue-metadata.onrender.com` (Render free, Singapore) |
| Phiên bản / commit | `main` @ `f351b23` (PR #16) |
| Ngày test | 22/12/2026 |

Cấu hình mặc định (trong `api/src/config.ts`): rate limit **30 request / 60 giây**, timeout trang nguồn 6 giây, tối đa 3 lần redirect, cache 15 phút.

## 1. Test tự động

```bash
cd api && npm ci && npm test
```

Lần chạy 22/12/2026 ở local, commit `29658d4`: **30/30 đạt**. Log: [test-evidence/2026-12-22-api-vitest.txt](test-evidence/2026-12-22-api-vitest.txt)

| File test | Kiểm tra gì | Số test | Đạt |
|---|---|---:|---:|
| `sourceDetector.test.ts` | Nhận diện nguồn theo domain | 4 | 4 |
| `sanitize.test.ts` | Làm sạch dữ liệu trả về | 5 | 5 |
| `ipGuard.test.ts` | Chặn IP nội bộ (SSRF) | 6 | 6 |
| `safeFetch.test.ts` | Timeout, redirect, giới hạn dung lượng | 7 | 7 |
| `metadata.route.test.ts` | Mã trả về của route | 8 | 8 |

- [ ] Link lần chạy CI xanh trên GitHub Actions (sau khi PR được merge): ______

## 2. Test thủ công trên server đã deploy

Dùng Postman / Thunder Client hoặc curl:

```bash
curl -s -X POST "$API/metadata" -H "Content-Type: application/json" -d '{"url":"https://youtu.be/xxxx"}'
```

### Lần 1: chạy local, 22/12/2026

Server chạy bằng `npx tsx src/index.ts` (cấu hình mặc định), commit `29658d4`. Log đầy đủ: [test-evidence/2026-12-22-api-manual-local.txt](test-evidence/2026-12-22-api-manual-local.txt)

| Mã | Body gửi | Mong đợi | Mã thực tế | Thời gian (ms) | Kết quả |
|---|---|---|---|---:|---|
| API-01 | `GET /health` | 200 `{ "ok": true }` | 200 | — | Đạt |
| API-02 | `youtube.com/watch?v=jNQXAC9IVRw` | 200, có `title`, `thumbnailUrl`, `source=youtube` | 200, "Me at the zoo", có thumbnail | 478 | Đạt |
| API-02b | `youtu.be/...?si=abc` (dạng link khi bấm Chia sẻ) | Như API-02 | 200, đủ thông tin | 80 | Đạt |
| API-03 | Video TikTok (link đầy đủ) | 200, `source=tiktok` | 200, có title, **`thumbnailUrl: null`** | 854 | Đạt (ghi chú N1) |
| API-03b | Link TikTok rút gọn `vm.tiktok.com` | 200, `source=tiktok` (đi theo redirect) | Chưa test, cần link thật | | Chưa chạy |
| API-04 | Trang Facebook | 200 có thể thiếu title, hoặc 422 | 200, có title và thumbnail | 914 | Đạt |
| API-05 | `vnexpress.net` | 200, tiêu đề đúng dấu | 200, "Báo VnExpress - Báo tiếng Việt…", URL chuẩn hóa thành `https://vnexpress.net/` | 238 | Đạt |
| API-06 | `{}` | 400 | 400 | 3 | Đạt |
| API-07 | `{ "url": "" }` | 400 | 400 "url is required" | 3 | Đạt |
| API-08 | `{ "url": "not a url" }` | 400 | 400 "Invalid URL format" | 3 | Đạt |
| API-09 | `http://127.0.0.1:3000/health` | Bị chặn | 400 "Target host IP address is not permitted" | 4 | Đạt |
| API-10 | `http://169.254.169.254/` | Bị chặn | 400 (như trên) | 2 | Đạt |
| API-11 | `file:///etc/passwd` | 400 | 400 "Only http and https URLs are supported" | 3 | Đạt |
| API-12 | `example.com` (không có ảnh) | 200 với `thumbnailUrl: null` | 200, `thumbnailUrl: null` | 230 | Đạt |
| API-13 | `httpbin.org/delay/9` (trang phản hồi sau 9 s) | 504 trong ≤ 10 s | **422** "Failed to connect to target URL" sau 5,0 s | 5042 | **Lệch contract** (N2) |
| API-14 | 47 request trong < 1 phút | Vượt 30/phút thì trả 429 | Request thứ 31 trở đi trả 429 | — | Đạt |
| API-15 | Gọi lại API-02 | Nhanh hơn rõ rệt (cache) | 200 | 2 | Đạt |
| API-16 | Lần gọi đầu sau khi server ngủ (nếu host miễn phí) | Ghi lại thời gian | Chờ có URL deploy | | Chưa chạy |

**Ghi chú**
- **N1:** TikTok không trả thumbnail. Giao diện phải có ảnh thay thế cho bookmark TikTok; kiểm tra ở TC-NET-06 / TC-UI.
- **N2:** Trang nguồn chậm trả **422** (sau khoảng 5 s, do `HEADERS_TIMEOUT_MS` = 4000), trong khi `decisions.md` mục 6 ghi 504. App vẫn coi mọi mã khác 200 là `FAILED` nên người dùng không bị ảnh hưởng, nhưng sẽ làm lệch metric `metadata_failed.code`. Cần backend chọn: sửa code trả 504, hoặc sửa contract. → tạo issue.

### Lần 2: server đã deploy, 22/12/2026

`https://savecue-metadata.onrender.com`, commit `f351b23`. Gọi từ máy test ở Việt Nam. Log: [test-evidence/2026-12-22-api-manual-production.txt](test-evidence/2026-12-22-api-manual-production.txt)

| Mã | Body gửi | Mã thực tế | Thời gian (ms) | Kết quả |
|---|---|---|---:|---|
| API-01 | `GET /health` | 200 `{"ok":true}` | 409 | Đạt |
| API-02 | `youtube.com/watch?v=jNQXAC9IVRw` | 200, đủ title + thumbnail | 1897 | Đạt |
| API-02b | `youtu.be/...?si=abc` | 200, đủ thông tin | 368 | Đạt |
| API-03 | Video TikTok | 200, `thumbnailUrl: null` | 770 | Đạt (N1) |
| API-04 | Trang Facebook | 200, có title + thumbnail | 1131 | Đạt |
| API-05 | `vnexpress.net` | **422** "Target page returned HTTP 404" | 462 | **Khác local** (N3) |
| API-05b | 6 báo/trang VN khác: tuoitre, dantri, thanhnien, kenh14, znews, 24h | 200, tiêu đề đúng dấu | — | Đạt |
| API-05c | `spiderum.com` | **422** "HTTP 403" | — | Ghi nhận (N3) |
| API-06 → API-08 | Body sai | 400 | 215–440 | Đạt |
| API-09, API-10 | IP nội bộ | 400 "not permitted" | 255–659 | Đạt |
| API-11 | `file://` | 400 | 646 | Đạt |
| API-12 | `example.com` | 200, `thumbnailUrl: null` | 402 | Đạt |
| API-13 | Trang chậm 9 s | 422 sau 4,8 s | 4834 | Lệch contract (N2) |
| API-14 | 33 request, cùng IP (header `X-Forwarded-For` cố định) | Request thứ 31 trả 429 | — | Đạt |
| API-14b | 33 request, header `X-Forwarded-For` khác nhau mỗi lần | **33/33 trả 200, không bị chặn** | — | **Lỗi bảo mật** (N4) |
| API-15 | Gọi lại API-02 | 200 (cache) | 317 | Đạt |
| API-16 | Gọi `/health` sau 21 phút máy test không gửi request (17:49) | 200, **0,52 s**: server vẫn thức, không thấy độ trễ khởi động | 521 | Không tái hiện được (N5) |

Thời gian ở server thật gồm khoảng 200–400 ms đường truyền Việt Nam ↔ Singapore.

**Ghi chú thêm**
- **N3:** VnExpress và Spiderum chặn request từ IP máy chủ (Render), nhưng cho phép từ IP người dùng (local trả 200). Người dùng vẫn lưu được nhưng không có tiêu đề tự động cho các trang này. Ghi vào giới hạn đã biết; người dùng tự đặt alias. Nên dùng link báo khác (tuoitre, dantri…) trong kịch bản user test để không gây nhầm là app lỗi.
- **N4:** `api/src/app.ts` đặt `trustProxy: true` nên Fastify lấy IP người gọi từ giá trị **đầu tiên** của `X-Forwarded-For`, giá trị mà client tự đặt được. Ai cũng có thể vượt rate limit bằng cách đổi header này. Hướng sửa: đặt `trustProxy` bằng số proxy thật phía trước (Render), rồi chạy lại API-14b. Mức độ: trung bình (giới hạn 15 request đồng thời vẫn còn bảo vệ server). → tạo issue.
- **N5:** Render free ghi là ngủ sau 15 phút không có request, nhưng sau 21 phút máy test không gọi, server vẫn trả lời trong 0,5 s. Có thể có request khác trong khoảng đó (thành viên khác, trình duyệt, bot). Chưa đo được thời gian khởi động lạnh; vẫn giữ workflow `keepalive.yml` để phòng trường hợp server ngủ trong buổi user test.
- Máy test ra Internet qua 2 IP luân phiên, nên lần test API-14 đầu tiên (không đặt header) không thấy 429. Đây không phải lỗi của server.

### Lần 3: kiểm lại sau khi sửa, 22/12/2026

Server thật sau khi merge PR #18 (sửa N2, N4, thay `cheerio` bằng `htmlparser2`), `main` @ `16e52ab`. Log: [test-evidence/2026-12-22-api-fix-verification.txt](test-evidence/2026-12-22-api-fix-verification.txt)

| Mã | Kiểm tra | Kỳ vọng | Thực tế | Kết quả |
|---|---|---|---|---|
| API-01 | `/health` | 200 | 200 | Đạt |
| API-02 | YouTube | 200, đủ thông tin | 200, "Me at the zoo" + thumbnail | Đạt |
| API-05b | `tuoitre.vn` (đọc HTML bằng parser mới) | 200, tiêu đề đúng dấu | 200, "Báo Tuổi Trẻ - Tin tức mới nhất…" + ảnh | Đạt |
| API-06 | Body rỗng | 400 | 400 | Đạt |
| API-09 | IP nội bộ | 400 | 400 | Đạt |
| API-13 | Trang chậm 9 s | **504** | **504** "Upstream source timed out" sau 4,7 s | **Đạt: N2 đã sửa** |
| API-14c | 40 request không header (máy test có 2 IP thật) | Không có 429 (mỗi IP ~20, dưới 30): người dùng khác nhau không bị tính chung | 40/40 trả 200 | Đạt |
| API-14b | Tiếp 40 request, `X-Forwarded-For` giả khác nhau | Bị đếm theo IP thật, có 429 khi IP vượt 30 | 15/40 trả 429 | **Đạt: N4 đã sửa** |
| Đối chiếu parser | 13 trang thật: bản `htmlparser2` (local) so với bản `cheerio` (server cũ) | Giống hệt | 13/13 giống tiêu đề và ảnh | Đạt |

Kết luận: `TRUST_PROXY_HOPS=1` đúng với hạ tầng Render. Hai kết quả API-14c và API-14b loại trừ cả hai kiểu sai: tin quá nhiều proxy (header giả vượt được, như N4) và tin quá ít proxy (mọi người dùng chung một IP proxy, sẽ bị chặn sau 30 request/phút).

## 3. Kết nối app ↔ backend

| Mã | Kiểm tra | Kết quả |
|---|---|---|
| API-APP-01 | APK phát hành gọi đúng URL deploy (không phải localhost / mock) | |
| API-APP-02 | Tắt server → app vẫn lưu được (xem TC-NET-05) | |
| API-APP-03 | Không có API key / bí mật nào trong repo hoặc trong APK | |

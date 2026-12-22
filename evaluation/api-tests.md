# Kiểm thử web service `/metadata`

Backend: nhánh `feature/metadata-api-ci` (Fastify). Test tự động: `tests/api/*.test.ts` (vitest), chạy trong `.github/workflows/ci.yml`.

| | |
|---|---|
| URL local | `http://localhost:3000` |
| URL deploy | ______ |
| Phiên bản / commit | ______ |
| Ngày test | ______ |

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

### Lần 2: server đã deploy

Chạy lại toàn bộ bảng trên với URL deploy, điền vào đây.

## 3. Kết nối app ↔ backend

| Mã | Kiểm tra | Kết quả |
|---|---|---|
| API-APP-01 | APK phát hành gọi đúng URL deploy (không phải localhost / mock) | |
| API-APP-02 | Tắt server → app vẫn lưu được (xem TC-NET-05) | |
| API-APP-03 | Không có API key / bí mật nào trong repo hoặc trong APK | |

# Pickleball Draw App

Ứng dụng bốc thăm ghép ngẫu nhiên 1 VĐV Trình A với 1 VĐV Trình B theo từng khu vực/hạng mục.

## Tính năng

- Tạo riêng từng đợt bốc thăm theo khu vực và hạng mục.
- Upload Excel danh sách VĐV.
- Tự sắp xếp điểm trình giảm dần và chia đều thành nhóm A/B.
- Hai vòng quay trình chiếu lần lượt A và B.
- Chỉ tạo cặp có tổng trình không vượt quá giới hạn, mặc định 5.3.
- Thuật toán kiểm tra phần còn lại để tránh chọn một cặp khiến các VĐV sau không thể ghép hợp lệ.
- Lưu toàn bộ kết quả vào PostgreSQL.
- Không có đăng nhập.

## Cấu trúc Excel

Dòng đầu tiên là tiêu đề. Các cột được hỗ trợ:

| Mã VĐV | Họ tên | Số điện thoại | Điểm trình |
|---|---|---|---|
| VDV001 | Nguyễn Văn A | 090... | 2.75 |

Tên cột không dấu `Ma VDV`, `Ho ten`, `So dien thoai`, `Diem trinh` cũng được hỗ trợ.

## Chạy local

```bash
cp apps/backend/.env.example apps/backend/.env
docker compose up -d
npm install
npm run dev
```

- Giao diện: http://localhost:5173
- API: http://localhost:3000/api

## API chính

- `POST /api/events`
- `GET /api/events`
- `POST /api/events/:eventId/participants/upload`
- `GET /api/events/:eventId/participants`
- `POST /api/events/:eventId/draws/next`
- `POST /api/events/:eventId/draws/reset`
- `GET /api/events/:eventId/draws`

## Lưu ý production

Hiện backend bật `synchronize: true` để repo trống có thể chạy ngay. Khi triển khai production, chuyển sang migration và tắt synchronize.

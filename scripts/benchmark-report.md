# Báo cáo Benchmark & Đánh giá Metrics Hệ thống VietTravel

- **Thời gian đo:** 01:32:25 18/12/2026
- **Môi trường API:** `http://127.0.0.1:5099`
- **Database Provider:** `Sqlite`

## 1. Benchmark Hiệu năng API (Yêu cầu PI 3.4: < 2.000 ms)

| Endpoint / Kịch bản | Số mẫu | Tỷ lệ thành công | Min (ms) | Avg (ms) | P50 (ms) | P95 (ms) | P99 (ms) | Throughput (req/s) | Đạt < 2s |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| GET /api/tours (Tìm kiếm & lọc) | 30 | 100.0% | 7.0 | 14.4 | 15.0 | 22.6 | 23.1 | 68.8 | **PASS** |
| GET /api/tours/{slug} (Chi tiết tour) | 30 | 100.0% | 4.0 | 9.8 | 8.4 | 17.9 | 20.3 | 101.3 | **PASS** |
| GET /api/destinations (Điểm đến) | 30 | 100.0% | 3.1 | 10.5 | 9.2 | 19.9 | 21.0 | 94.8 | **PASS** |
| POST /api/chatbot/message (Chatbot DB) | 30 | 100.0% | 10.5 | 18.6 | 17.9 | 38.8 | 39.6 | 53.6 | **PASS** |
| GET /api/bookings/my (Lịch sử KH) | 30 | 100.0% | 4.5 | 13.1 | 14.1 | 21.1 | 21.3 | 76.3 | **PASS** |
| GET /api/reports/dashboard (Thống kê) | 30 | 100.0% | 6.1 | 15.4 | 13.1 | 26.2 | 49.8 | 64.7 | **PASS** |
| BURST 20x song song GET /api/tours | 20 | 100.0% | 49.4 | 57.8 | 58.2 | 63.4 | 64.0 | 297.2 | **PASS** |

## 2. Benchmark Chống Đặt Vượt Số Chỗ Đồng Thời (Concurrency – PI 3.4)

| Chỉ số kiểm thử | Giá trị đo được | Yêu cầu chuẩn | Kết luận |
| :--- | :---: | :---: | :---: |
| Tổng số request đặt tour gửi song song | 20 request (×2 chỗ = 40 chỗ) | ≥ 10 request đồng thời | Đạt |
| Số chỗ trống ban đầu của lịch khởi hành | 5 chỗ | 5 chỗ | Đạt |
| Số đơn đặt thành công (HTTP 200) | 2 đơn (4 chỗ) | Đúng 2 đơn (4 chỗ) | **PASS** |
| Số đơn bị chặn đúng quy tắc (HTTP 409 Conflict) | 18 đơn | Đúng 18 đơn | **PASS** |
| Tỷ lệ đặt vượt số chỗ (Overbooking Rate) | 0 chỗ (0%) | 0% | **PASS** |
| Số chỗ còn lại sau giao dịch | 1 / 5 chỗ | 1 / 5 chỗ | **PASS** |
| Tổng thời gian xử lý 20 giao dịch song song | 54.3 ms | < 2.000 ms | **PASS** |

## 3. Đánh giá Độ chính xác & Hiệu năng Chatbot Tư vấn (35 câu hỏi mẫu – PI 4.2)

| Metric đánh giá | Kết quả | Ngưỡng mục tiêu | Kết luận |
| :--- | :---: | :---: | :---: |
| Tổng số câu hỏi kiểm thử | 35 câu | ≥ 30 câu (PI 4.2) | **PASS** |
| Độ chính xác nhận diện ý định (Intent Accuracy) | 35/35 (100.0%) | ≥ 90% | **PASS** |
| Tỷ lệ truy vấn trả về đúng tour thật (Tour Match Rate) | 35/35 (100.0%) | ≥ 90% | **PASS** |
| Thời gian phản hồi trung bình (Avg Latency) | 21.4 ms | < 2.000 ms | **PASS** |
| Thời gian phản hồi phân vị 95 (P95 Latency) | 30.8 ms | < 2.000 ms | **PASS** |
| Tỷ lệ đạt tổng thể (Overall Pass Rate) | 35/35 (100.0%) | 100% | **PASS** |

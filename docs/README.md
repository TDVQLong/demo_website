# Tài liệu Phân tích, Thiết kế & Ôn tập Bảo vệ Đồ án

Thư mục `docs/` tổng hợp đầy đủ khung tài liệu kỹ thuật khớp 100% với **12 tiêu chí PI (CLO 1 → CLO 4)** trong đề cương và mã nguồn thực tế của hệ thống **VietTravel**.

## Danh mục tài liệu

| File | Ánh xạ Quyển báo cáo & Chuẩn năng lực | Nội dung chính |
| :--- | :--- | :--- |
| [01-phan-tich-yeu-cau.md](./01-phan-tich-yeu-cau.md) | **Chương 2** · CLO 1 (PI 1.1, 1.2, 1.3 – 20%) | Khảo sát nghiệp vụ lữ hành, biểu mẫu, sơ đồ **BPMN**, bảng **FR/NFR**, sơ đồ **Use Case tổng quát** và **8 bản đặc tả Use Case** chi tiết. |
| [02-thiet-ke-he-thong.md](./02-thiet-ke-he-thong.md) | **Chương 3** · CLO 2 (PI 2.1, 2.2, 2.3 – 30%) | **Sơ đồ Lớp thực thể**, **ERD MySQL 12 bảng** (chuẩn 3NF), **Kiến trúc SOA UML**, **3 Sequence Diagrams** (Đặt tour+VNPay, Hủy+Hoàn tiền, Chatbot) và đặc tả 6 màn hình Figma. |
| [03-bo-20-cau-hoi-bao-ve.md](./03-bo-20-cau-hoi-bao-ve.md) | **Ôn tập phản biện hội đồng** | **20 câu hỏi – đáp trọng tâm** chia 5 nhóm (Kiến trúc, DB/ERD, Concurrency & VNPay, Chatbot & Metrics, Bảo mật IIS/Vercel) kèm đường dẫn thẳng tới file code tương ứng. |
| [../scripts/benchmark-report.md](../scripts/benchmark-report.md) | **Chương 4** · CLO 3 & 4 (PI 3.4, 4.2) | Số liệu **Benchmark thực tế**: Avg/P95/P99 API Latency (< 2s), Concurrency 20x (0% overbooking), Chatbot Accuracy trên 35 câu hỏi mẫu. |
| [../deploy/DEPLOYMENT_GUIDE.md](../deploy/DEPLOYMENT_GUIDE.md) | **Chương 4** · CLO 4 (PI 4.1 – 5%) | Hướng dẫn triển khai MySQL 8.0, Backend trên **IIS** (HTTPS, ẩn `Server`/`X-Powered-By`, phân quyền) và Frontend lên **Vercel**. |

> **Lưu ý chống đạo văn (Mục 8 đề cương):** Các sơ đồ Mermaid trong `docs/` có thể mở trực tiếp trên GitHub hoặc dán vào [mermaid.live](https://mermaid.live) để xuất ảnh sắc nét. Phần chữ thuyết minh nên được sinh viên tự đọc hiểu và diễn đạt lại bằng văn phong cá nhân khi ghép vào file Word báo cáo.

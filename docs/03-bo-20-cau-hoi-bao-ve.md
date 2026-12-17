# Bộ 20 Câu Hỏi – Đáp Phản Biện Bảo Vệ Đồ Án (Bám sát Code Thực Tế)

> **Cách ôn hiệu quả cho em Khải:** Đọc từng câu hỏi, tự trả lời bằng lời của mình, sau đó mở đúng file code được dẫn chiếu ở cuối mỗi câu để nhìn tận mắt đoạn code đó hoạt động ra sao.

---

## Nhóm 1: Kiến trúc hệ thống & Quy trình nghiệp vụ (4 câu)

### Câu 1: Vì sao em chọn kiến trúc Server – Client theo mô hình SOA thay vì viết web nguyên khối (Monolithic MVC)?
- **Trả lời chuẩn:** Tách Client (React) và Server (ASP.NET Core Web API) giúp giao diện phản hồi nhanh (SPA), dễ mở rộng thêm ứng dụng di động sau này mà không viết lại nghiệp vụ. Bên trong Web API, các dịch vụ nghiệp vụ được tách độc lập theo hướng dịch vụ SOA (`TourService`, `BookingService`, `PaymentService`, `NotificationService`, `ChatbotService`, `ReportService`) nên dễ bảo trì, dễ kiểm thử từng module và đúng yêu cầu PI 2.2.
- **Đối chiếu code:** `backend/TourBooking.Api/Program.cs` (phần đăng ký DI các Service) & `docs/02-thiet-ke-he-thong.md`.

### Câu 2: Hệ thống có mấy nhóm người dùng? Khách chưa đăng nhập làm được gì và không làm được gì?
- **Trả lời chuẩn:** Có 2 vai trò chính lưu trong cột `users.role`: `CUSTOMER` (khách hàng) và `ADMIN` (quản trị viên). Khách vãng lai chưa đăng nhập vẫn xem được trang chủ, tìm kiếm/lọc tour, xem chi tiết, tải PDF lịch trình và trò chuyện với Chatbot; nhưng để **đặt tour, thanh toán, hủy đơn hoặc đánh giá** bắt buộc phải đăng nhập lấy JWT. Trang `/admin` yêu cầu đúng quyền `ADMIN`.
- **Đối chiếu code:** `backend/TourBooking.Api/Controllers/CatalogControllers.cs`, `TransactionControllers.cs` (các attribute `[Authorize]` và `[Authorize(Roles = "ADMIN")]`).

### Câu 3: Khi khách đặt tour nhưng bỏ ngang không thanh toán trên VNPay thì chỗ trống có bị kẹt vĩnh viễn không?
- **Trả lời chuẩn:** Không. Khi tạo đơn `PENDING`, hệ thống gán `expires_at = hiện tại + 15 phút`. Một tác vụ nền `BookingMaintenanceWorker` (kế thừa `BackgroundService`) chạy định kỳ mỗi 5 phút sẽ quét các đơn `PENDING` quá hạn `expires_at`, tự động hủy đơn và cộng trả `available_seats` về lại lịch khởi hành.
- **Đối chiếu code:** `backend/TourBooking.Api/BackgroundServices/BookingMaintenanceWorker.cs` & `BookingService.ReleaseExpiredPendingBookingsAsync()`.

### Câu 4: Chức năng gửi email nhắc lịch khởi hành hoạt động thế nào?
- **Trả lời chuẩn:** `BookingMaintenanceWorker` định kỳ quét các đơn có `booking_status = 'CONFIRMED'`, `reminder_sent = false` và ngày khởi hành nằm trong 48 giờ tới (`today` đến `today + 2 ngày`), sau đó gọi `NotificationService.SendDepartureReminderEmailAsync()` gửi email qua SMTP và đánh dấu `reminder_sent = true` để không gửi trùng.
- **Đối chiếu code:** `backend/TourBooking.Api/BackgroundServices/BookingMaintenanceWorker.cs` & `Services/NotificationService.cs`.

---

## Nhóm 2: Cơ sở dữ liệu & Thiết kế ERD (4 câu)

### Câu 5: Cơ sở dữ liệu của em có bao nhiêu bảng? Kể tên các bảng chính và quan hệ.
- **Trả lời chuẩn:** Gồm **12 bảng** trên MySQL 8.0 (`InnoDB`):
  - **8 bảng nghiệp vụ lõi** khớp 8 thực thể PI 2.1: `users`, `destinations`, `tours`, `departures`, `promotions`, `bookings`, `payments`, `reviews`.
  - **4 bảng mở rộng:** `tour_images` (nhiều ảnh/tour), `tour_itineraries` (lịch trình theo ngày), `chat_sessions` & `chat_messages` (lưu ngữ cảnh và nhật ký Chatbot).
- **Đối chiếu code:** `database/schema.sql` & `backend/TourBooking.Api/Models/Entities.cs`.

### Câu 6: Tại sao phải tách bảng `tours` và bảng `departures` (Lịch khởi hành)?
- **Trả lời chuẩn:** Vì một tour cố định (VD: *Đà Nẵng 3N2Đ*) có nhiều ngày khởi hành khác nhau trong năm; mỗi đợt khởi hành có **giá bán riêng** (ngày lễ/cuối tuần giá cao hơn) và **số chỗ còn lại riêng**. Tách ra giúp đạt chuẩn hóa **3NF** (không lặp lại mô tả/lịch trình tour) và cho phép khóa riêng từng dòng lịch khởi hành khi chống đặt vượt chỗ.
- **Đối chiếu code:** `database/schema.sql` (bảng `tours` và `departures` liên kết 1-N).

### Câu 7: Tại sao tách `bookings` và `payments` thành 2 bảng (1-N) thay vì để chung cột thanh toán trong `bookings`?
- **Trả lời chuẩn:** Vì một đơn đặt tour có thể thanh toán nhiều lần (lần đầu khách bấm hủy hoặc thẻ không đủ số dư → `FAILED`, lần sau thanh toán lại thành công → `PAID`). Tách bảng giúp lưu đầy đủ lịch sử từng mã giao dịch `vnp_txn_ref`, mã ngân hàng `vnp_bank_code`, mã lỗi `vnp_response_code` và chuỗi callback gốc để đối soát.
- **Đối chiếu code:** `backend/TourBooking.Api/Models/Entities.cs` (`Booking` & `Payment`).

### Câu 8: Nếu Quản trị viên xóa một Tour đã có khách đặt thì hệ thống xử lý thế nào để không lỗi khóa ngoại?
- **Trả lời chuẩn:** Trong `TourService.DeleteTourAsync()`, hệ thống kiểm tra xem tour có lịch khởi hành nào phát sinh đơn đặt chưa. Nếu đã có đơn đặt, hệ thống thực hiện **xóa mềm** (chuyển `status = 'INACTIVE'`) thay vì xóa vật lý, giúp bảo toàn toàn bộ lịch sử đơn hàng và doanh thu thống kê.
- **Đối chiếu code:** `backend/TourBooking.Api/Services/TourService.cs` (`DeleteTourAsync`).

---

## Nhóm 3: Chống đặt vượt chỗ & Thanh toán VNPay / Hoàn tiền (4 câu)

### Câu 9: Nếu 10–20 khách bấm đặt cùng 1 giây vào lịch khởi hành chỉ còn 5 chỗ, hệ thống chống vượt chỗ (Overbooking) bằng cách nào?
- **Trả lời chuẩn:** Nếu chỉ đọc `availableSeats` lên C# rồi dùng `if` kiểm tra và trừ thì sẽ dính lỗi **Race Condition** (nhiều thread cùng đọc thấy 5 chỗ và đều cho đặt). Hệ thống của em mở **MySQL Transaction** và thực thi câu lệnh **Atomic Conditional Update** trực tiếp ở tầng CSDL:
  ```sql
  UPDATE departures
  SET available_seats = available_seats - @numGuests,
      status = CASE WHEN available_seats - @numGuests = 0 THEN 'FULL' ELSE 'OPEN' END
  WHERE id = @departureId AND status = 'OPEN' AND available_seats >= @numGuests;
  ```
  Trong MySQL InnoDB, lệnh `UPDATE` theo khóa chính tự động giữ **khóa dòng độc quyền (Exclusive Row Lock)** nên các request đồng thời phải xếp hàng tuần tự. Khi hết chỗ, `affectedRows == 0` → Rollback và trả lỗi **HTTP 409 Conflict**. Kết hợp thêm ràng buộc `CHECK (available_seats >= 0)` ở MySQL. Em đã chứng minh bằng script bắn 20 request song song (×2 chỗ): đúng 2 đơn thành công, 18 đơn nhận HTTP 409, còn 1 chỗ, 0% overbooking.
- **Đối chiếu code:** `backend/TourBooking.Api/Services/BookingService.cs` (`CreateBookingAsync`) & `scripts/run-benchmark.mjs`.

### Câu 10: Mã khuyến mãi có bị dùng vượt `usage_limit` khi nhiều người nhập cùng lúc không?
- **Trả lời chuẩn:** Không. Hệ thống dùng cơ chế tương tự trong cùng Transaction đặt tour:
  ```sql
  UPDATE promotions SET used_count = used_count + 1
  WHERE id = @id AND used_count < usage_limit AND is_active = 1;
  ```
  Nếu `affectedRows == 0`, toàn bộ Transaction (bao gồm cả phần trừ chỗ vừa làm) sẽ **Rollback** sạch sẽ.
- **Đối chiếu code:** `backend/TourBooking.Api/Services/BookingService.cs`.

### Câu 11: Hệ thống đảm bảo kết quả thanh toán VNPay trả về không bị khách hàng sửa URL giả mạo như thế nào?
- **Trả lời chuẩn:** Khi tạo URL thanh toán, Backend sắp xếp toàn bộ tham số `vnp_*` theo thứ tự bảng chữ cái rồi băm **HMAC-SHA512** với khóa bí mật `HashSecret` (chỉ Backend và VNPay biết) để tạo `vnp_SecureHash`. Khi VNPay gọi về `ReturnURL` hoặc `IPN`, `PaymentService` tính lại chữ ký `HMAC-SHA512` trên dữ liệu nhận được và so khớp với `vnp_SecureHash`, đồng thời kiểm tra `vnp_Amount / 100` phải khớp đúng `payment.Amount`. Nếu khách tự sửa `vnp_ResponseCode=00` trên URL thì chữ ký sai lệch và bị chặn ngay (mã lỗi `97`).
- **Đối chiếu code:** `backend/TourBooking.Api/Services/PaymentService.cs` (`CreateVnPayUrlAsync` & `ProcessVnPayCallbackAsync`).

### Câu 12: Luồng hủy đơn và hoàn tiền hoạt động như thế nào? Vì sao không gọi API hoàn tiền tự động?
- **Trả lời chuẩn:** Khi hủy đơn (do khách hoặc Admin), hệ thống mở Transaction cộng trả `num_guests` về `departures.available_seats` và mở lại trạng thái `OPEN`. Nếu đơn đã có giao dịch `PAID`, `refund_status` tự chuyển sang `PENDING_REFUND` (*Chờ hoàn tiền*); nếu chưa thanh toán thì `NONE`. Sau khi kế toán hoàn tiền ngoài hệ thống, Admin bấm chuyển sang `REFUNDED` (*Đã hoàn tiền*). Việc hoàn tiền thật qua cổng ngân hàng nằm ngoài phạm vi đề cương (đã ghi rõ trong mục 7a & PI 3.3).
- **Đối chiếu code:** `backend/TourBooking.Api/Services/BookingService.cs` (`CancelBookingAsync`, `UpdateRefundStatusAsync`).

---

## Nhóm 4: Chatbot Rule-based & Benchmark Metrics (4 câu)

### Câu 13: Chatbot của em không dùng AI bên ngoài (ChatGPT/Gemini) thì hoạt động bằng thuật toán gì?
- **Trả lời chuẩn:** Chatbot nằm trực tiếp trong Web API (`ChatbotService.cs`) theo mô hình **Rule-based NLP + Slot Filling + Live DB Query** gồm 5 bước:
  1. **Chuẩn hóa văn bản:** Chuyển chữ thường, bỏ dấu tiếng Việt (`TextHelper.RemoveDiacritics`) để gõ `"Đà Nẵng"` hay `"da nang"` đều khớp.
  2. **Trích xuất thực thể (Entity Extraction):** So khớp động với bảng `destinations` trong MySQL (kèm từ đồng nghĩa/viết tắt như `dn`, `pq`, `sapa`, `mien bac`) và dùng **Regex** bắt ngân sách (`duoi 5 trieu`, `3tr - 5tr`, `4000k`), tháng (`thang 1`, `thang sau`), thời lượng (`3n2d`, `3 ngay`) và số khách (`4 nguoi`, `cap doi`).
  3. **Nhận diện ý định (Intent):** Phân loại 9 nhóm ý định (`GREETING`, `SEARCH_TOUR`, `CHECK_SEATS`, `CHECK_PRICE`, `PROMOTION`, `POLICY_CANCEL_REFUND`, `POLICY_PAYMENT`, `RECOMMEND_FEATURED`, `RESET`).
  4. **Quản lý ngữ cảnh đa lượt (Slot Filling):** Lưu các tiêu chí vào bảng `chat_sessions` theo `sessionId` để câu hỏi tiếp theo tự động kế thừa điều kiện câu trước.
  5. **Truy vấn MySQL thật & Trả Rich Card:** Lọc trực tiếp các `departures` còn mở bán, trả về giá, ngày đi gần nhất và số chỗ trống thực tế.
- **Đối chiếu code:** `backend/TourBooking.Api/Services/ChatbotService.cs`.

### Câu 14: Nếu khách hỏi một yêu cầu không có tour nào khớp 100% (VD: Đà Nẵng dưới 1 triệu) thì Chatbot làm gì?
- **Trả lời chuẩn:** Thay vì trả lời cụt lủn *"Không tìm thấy"*, `ChatbotService` có cơ chế **nới lỏng điều kiện (Fallback Relaxation)**: nếu điểm đến có tour nhưng vượt ngân sách/sai tháng, bot thông báo rõ lý do rồi gợi ý các tour gần nhất của điểm đến đó hoặc các tour trong tầm ngân sách đó đang còn chỗ.
- **Đối chiếu code:** `backend/TourBooking.Api/Services/ChatbotService.cs` (đoạn `relaxedNote`).

### Câu 15: Em đánh giá chất lượng Chatbot và hiệu năng toàn hệ thống bằng những chỉ số (Metrics) nào?
- **Trả lời chuẩn:** Em đo bằng 3 nhóm metrics thực tế (tự động xuất tại `scripts/benchmark-report.md`):
  1. **Hiệu năng API (PI 3.4 < 2.000 ms):** Đo **Min, Avg, P50, P95, P99 latency** và **Throughput (req/s)** trên 30 mẫu/endpoint + burst 20 request song song. Tất cả đều đạt P99 < 65 ms (nhanh gấp >30 lần ngưỡng 2 giây).
  2. **Độ tin cậy giao dịch đồng thời:** Đo **Overbooking Rate = 0%** khi bắn 20 request đặt tour cùng lúc vào lịch còn 5 chỗ.
  3. **Độ chính xác Chatbot (trên 35 câu hỏi mẫu – PI 4.2):** Đo **Intent Accuracy (100%)**, **Tour Match Rate (100%)**, **Avg Latency (~21 ms)** và **P95 Latency (~31 ms)**.
- **Đối chiếu code:** `scripts/run-benchmark.mjs` & `scripts/benchmark-report.md`.

### Câu 16: Tại sao lại cần đo P95 / P99 Latency mà không chỉ đo thời gian trung bình (Avg)?
- **Trả lời chuẩn:** Giá trị trung bình (Avg) có thể che giấu các request bị chậm bất thường (outliers). **P95** cho biết 95% người dùng có trải nghiệm nhanh hơn mức đó, còn **P99** phản ánh trường hợp xấu nhất gần như toàn bộ người dùng gặp phải — đây là chuẩn đánh giá hiệu năng hệ thống web thực tế.

---

## Nhóm 5: Bảo mật, Dữ liệu thử nghiệm & Triển khai (4 câu)

### Câu 17: Hệ thống bảo mật mật khẩu và xác thực người dùng như thế nào?
- **Trả lời chuẩn:** Mật khẩu không bao giờ lưu dạng plain-text mà được băm một chiều bằng **BCrypt** (tự sinh salt ngẫu nhiên chống tấn công Rainbow Table). Khi đăng nhập thành công, server cấp **JWT ký bằng HMAC-SHA256** chứa `UserId`, `Email`, `Role` và thời hạn hết hiệu lực (`Expires`). Mọi API quản trị đều kiểm tra chữ ký JWT và quyền `ADMIN` trước khi thực thi.
- **Đối chiếu code:** `backend/TourBooking.Api/Services/AuthService.cs` & `Program.cs`.

### Câu 18: Khi triển khai Backend lên IIS (PI 4.1), em đã cấu hình bảo mật cơ bản gì?
- **Trả lời chuẩn:** Cấu hình đầy đủ 3 nhóm trong `web.config` và `Program.cs`:
  1. **HTTPS:** Gắn chứng chỉ SSL trên IIS và bật rule `Force HTTPS` (chuyển toàn bộ HTTP sang HTTPS) kèm header `Strict-Transport-Security`.
  2. **Ẩn thông tin máy chủ:** Tắt `AddServerHeader = false` trong Kestrel, đặt `removeServerHeader="true"` và `<remove name="X-Powered-By" />` trong `web.config` để kẻ tấn công không dò được phiên bản IIS/.NET.
  3. **Giới hạn quyền:** Tắt duyệt thư mục (`directoryBrowse enabled="false"`), giới hạn kích thước & đuôi file upload (chỉ nhận ảnh và `.pdf`), chỉ cấp quyền ghi cho thư mục `uploads/` và `logs/`, giới hạn `CORS` chỉ mở cho domain Frontend trên Vercel, và dùng tài khoản MySQL phân quyền tối thiểu thay vì `root`.
- **Đối chiếu code:** `backend/TourBooking.Api/web.config`, `deploy/iis-web.config`, `deploy/DEPLOYMENT_GUIDE.md`.

### Câu 19: Vì sao em tách Frontend lên Vercel mà không đẩy luôn Backend lên Vercel?
- **Trả lời chuẩn:** Theo đúng PI 4.1, Frontend là ứng dụng SPA tĩnh sau khi build (`npm run build`) nên deploy lên **Vercel** rất nhanh, có sẵn HTTPS/CDN. Còn Backend Web API theo yêu cầu PI 4.1 phải triển khai trên **IIS hoặc Apache** để cấu hình bảo mật máy chủ web, đồng thời cần kết nối MySQL bền vững, lưu file upload ảnh/PDF và chạy Background Worker nhắc lịch khởi hành (những thứ Serverless miễn phí trên Vercel không phù hợp).

### Câu 20: Dữ liệu thử nghiệm (PI 4.2) của em gồm những gì và tạo ra như thế nào?
- **Trả lời chuẩn:** Được khởi tạo tự động, có thể tái lập bằng `DbSeeder.cs`:
  - **50 tài khoản khách hàng thử nghiệm** (`khachhang01@test.vn` .. `khachhang50@test.vn`) + 1 tài khoản `admin@viettravel.vn`.
  - **50 file dữ liệu thử nghiệm thật trên đĩa** gồm 34 ảnh tour (`uploads/images/`) và 16 file lịch trình PDF hợp lệ chuẩn PDF 1.4 (`uploads/itineraries/`), tất cả tải được trực tiếp qua HTTP.
  - **35 câu hỏi mẫu Chatbot** (vượt mức ≥ 30 câu) phủ đủ 4 nhóm tiêu chí điểm đến, ngân sách, thời gian, số chỗ còn lại + chính sách/khuyến mãi/đa lượt.
- **Đối chiếu code:** `backend/TourBooking.Api/Data/DbSeeder.cs` & `scripts/test-chatbot-30.mjs`.

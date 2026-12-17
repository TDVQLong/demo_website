# Chương 3: Thiết kế Hệ thống (CLO 2 – PI 2.1, 2.2, 2.3)

---

## 1. Thiết kế Lớp thực thể & Cơ sở dữ liệu MySQL (PI 2.1)

### 1.1. Sơ đồ Lớp thực thể (Entity Class Diagram)
Bám sát 8 lớp thực thể chính trong đề cương (`User`, `Destination`, `Tour`, `Departure`, `Booking`, `Payment`, `Promotion`, `Review`) và 4 lớp mở rộng (`TourImage`, `TourItinerary`, `ChatSession`, `ChatMessage`) khớp 1-1 với `backend/TourBooking.Api/Models/Entities.cs`.

```mermaid
classDiagram
    class User {
        +int Id
        +string FullName
        +string Email
        +string PasswordHash
        +string Phone
        +string Address
        +string Role
        +bool IsActive
        +DateTime CreatedAt
    }

    class Destination {
        +int Id
        +string Name
        +string Slug
        +string Region
        +string Description
        +string ImageUrl
        +bool IsActive
    }

    class Tour {
        +int Id
        +int DestinationId
        +string Code
        +string Title
        +string Slug
        +int DurationDays
        +int DurationNights
        +decimal BasePrice
        +string ItineraryPdfUrl
        +decimal AverageRating
        +int ReviewCount
        +bool IsFeatured
        +string Status
    }

    class TourImage {
        +int Id
        +int TourId
        +string ImageUrl
        +bool IsPrimary
        +int SortOrder
    }

    class TourItinerary {
        +int Id
        +int TourId
        +int DayNumber
        +string Title
        +string Description
    }

    class Departure {
        +int Id
        +int TourId
        +DateTime DepartureDate
        +DateTime ReturnDate
        +decimal Price
        +int MaxSeats
        +int AvailableSeats
        +string Status
    }

    class Promotion {
        +int Id
        +string Code
        +string Name
        +string DiscountType
        +decimal DiscountValue
        +decimal MaxDiscountAmount
        +decimal MinOrderAmount
        +DateTime StartDate
        +DateTime EndDate
        +int UsageLimit
        +int UsedCount
        +bool IsActive
    }

    class Booking {
        +int Id
        +string BookingCode
        +int UserId
        +int DepartureId
        +int PromotionId
        +int NumGuests
        +decimal TotalAmount
        +decimal DiscountAmount
        +decimal FinalAmount
        +string BookingStatus
        +string RefundStatus
        +bool ReminderSent
        +DateTime ExpiresAt
    }

    class Payment {
        +int Id
        +int BookingId
        +string PaymentMethod
        +decimal Amount
        +string VnpTxnRef
        +string VnpTransactionNo
        +string VnpResponseCode
        +string PaymentStatus
        +DateTime PaidAt
    }

    class Review {
        +int Id
        +int TourId
        +int UserId
        +int BookingId
        +int Rating
        +string Comment
        +DateTime CreatedAt
    }

    class ChatSession {
        +string Id
        +int UserId
        +string DestinationSlot
        +decimal MinBudgetSlot
        +decimal MaxBudgetSlot
        +int MonthSlot
        +int DurationDaysSlot
        +int GuestsSlot
        +string LastIntent
    }

    class ChatMessage {
        +int Id
        +string SessionId
        +string Sender
        +string Message
        +string DetectedIntent
        +string ExtractedEntitiesJson
        +string RecommendedTourIdsJson
    }

    Destination "1" --> "0..*" Tour
    Tour "1" *-- "0..*" TourImage
    Tour "1" *-- "0..*" TourItinerary
    Tour "1" --> "0..*" Departure
    Tour "1" --> "0..*" Review
    User "1" --> "0..*" Booking
    User "1" --> "0..*" Review
    Departure "1" --> "0..*" Booking
    Promotion "0..1" --> "0..*" Booking
    Booking "1" --> "0..*" Payment
    Booking "0..1" --> "0..1" Review
    ChatSession "1" *-- "0..*" ChatMessage
```

---

### 1.2. Sơ đồ Cơ sở dữ liệu Quan hệ (ERD – MySQL 8.0 InnoDB)

```mermaid
erDiagram
    users ||--o{ bookings : "dat"
    users ||--o{ reviews : "danh gia"
    users ||--o{ chat_sessions : "tro chuyen"
    destinations ||--o{ tours : "co"
    tours ||--o{ tour_images : "so huu"
    tours ||--o{ tour_itineraries : "gom"
    tours ||--o{ departures : "co lich"
    tours ||--o{ reviews : "duoc danh gia"
    departures ||--o{ bookings : "duoc dat"
    promotions ||--o{ bookings : "ap dung"
    bookings ||--o{ payments : "thanh toan"
    bookings ||--o| reviews : "kem danh gia"
    chat_sessions ||--o{ chat_messages : "luu tin nhan"

    users {
        int id PK
        varchar full_name
        varchar email UK
        varchar password_hash
        varchar phone
        varchar role
        tinyint is_active
    }
    destinations {
        int id PK
        varchar name
        varchar slug UK
        varchar region
        tinyint is_active
    }
    tours {
        int id PK
        int destination_id FK
        varchar code UK
        varchar title
        varchar slug UK
        int duration_days
        decimal base_price
        varchar itinerary_pdf_url
        varchar status
    }
    departures {
        int id PK
        int tour_id FK
        date departure_date
        date return_date
        decimal price
        int max_seats
        int available_seats
        varchar status
    }
    promotions {
        int id PK
        varchar code UK
        varchar discount_type
        decimal discount_value
        int usage_limit
        int used_count
    }
    bookings {
        int id PK
        varchar booking_code UK
        int user_id FK
        int departure_id FK
        int promotion_id FK
        int num_guests
        decimal final_amount
        varchar booking_status
        varchar refund_status
        datetime expires_at
    }
    payments {
        int id PK
        int booking_id FK
        varchar vnp_txn_ref UK
        decimal amount
        varchar payment_status
        datetime paid_at
    }
    reviews {
        int id PK
        int tour_id FK
        int user_id FK
        int booking_id FK
        int rating
    }
    chat_sessions {
        varchar id PK
        int user_id FK
        varchar destination_slot
        decimal max_budget_slot
        int month_slot
        int guests_slot
    }
    chat_messages {
        int id PK
        varchar session_id FK
        varchar sender
        text message
        varchar detected_intent
    }
```

### 1.3. Lý do thiết kế & chuẩn hóa 3NF (trọng tâm khi bảo vệ)
- **Tách riêng `tours` và `departures`:** Một tour mẫu (VD: *Đà Nẵng – Bà Nà Hills 3N2Đ*) có nhiều đợt khởi hành theo tuần/tháng với mức giá và `available_seats` khác nhau. Tách bảng giúp đạt chuẩn 3NF, tránh lặp dữ liệu mô tả tour và cho phép khóa riêng từng dòng lịch khởi hành khi chống overbooking.
- **Tách `bookings` và `payments` (quan hệ 1-N):** Một đơn đặt tour có thể phát sinh nhiều lần thử thanh toán VNPay (lần 1 thất bại mã `51`/`24`, lần 2 thành công mã `00`), cần lưu lịch sử giao dịch đầy đủ để đối soát.
- **Tách `booking_status` và `refund_status` trong `bookings`:** Cho phép biểu diễn rõ ràng trạng thái hủy đơn đã thanh toán (`CANCELLED` + `PENDING_REFUND` → Admin cập nhật `REFUNDED`) so với hủy đơn chưa thanh toán (`CANCELLED` + `NONE`).
- **Ràng buộc & Chỉ mục (Index) trong MySQL (`database/schema.sql`):**
  - `ENGINE=InnoDB` hỗ trợ ACID Transaction và Row-level Lock.
  - `CONSTRAINT chk_departures_seats CHECK (available_seats >= 0 AND available_seats <= max_seats)` bảo vệ tầng DB không bao giờ âm chỗ.
  - Index `idx_departures_tour_date (tour_id, departure_date)` và `idx_bookings_status_expires (booking_status, expires_at)` giúp truy vấn lọc tour, Chatbot và Cron Job nhả chỗ chạy nhanh < 20ms.

---

## 2. Thiết kế Kiến trúc Phần mềm theo Mô hình SOA (PI 2.2)

### 2.1. Sơ đồ Kiến trúc Thành phần & Triển khai (UML Component / Deployment)

```mermaid
flowchart LR
    subgraph ClientTier["Tầng Client (Build & Deploy trên Vercel - HTTPS)"]
        WebCustomer["Website Khách hàng\n(React + Vite + Tailwind)"]
        WebAdmin["Website Quản trị (/admin)\n(React + Recharts)"]
        ChatUI["ChatbotWidget\n(Rich Tour Cards + Quick Replies)"]
    end

    subgraph WebServerTier["Tầng Máy chủ Ứng dụng (IIS - HTTPS, ẩn Server/X-Powered-By)"]
        IIS["IIS Web Server\n(web.config bảo mật PI 4.1)"]
        API["ASP.NET Core 9 Web API\n(JWT Auth + RBAC + Swagger)"]

        subgraph Services["Các dịch vụ nghiệp vụ theo mô hình SOA"]
            AuthSvc["AuthService\n(JWT + BCrypt)"]
            TourSvc["TourService\n(Tour, Điểm đến, Ảnh, PDF)"]
            BookSvc["BookingService\n(Transaction Lock + Hoàn tiền)"]
            PaySvc["PaymentService\n(VNPay HMAC-SHA512)"]
            NotiSvc["NotificationService\n(SMTP + Cron nhắc lịch)"]
            ChatSvc["ChatbotService\n(Rule-based NLP + Slot Filling)"]
            RepSvc["ReportService\n(Dashboard + CSV Export)"]
        end
    end

    subgraph DataTier["Tầng Dữ liệu & Dịch vụ Ngoài"]
        MySQL[("MySQL 8.0 InnoDB\n(12 bảng chuẩn 3NF)")]
        Uploads["Thư mục uploads/\n(Ảnh tour & Lịch trình PDF)"]
        VNPay["Cổng VNPay Sandbox"]
        SMTP["SMTP Server (Gmail)"]
    end

    WebCustomer -->|"HTTPS / REST JSON"| IIS
    WebAdmin -->|"HTTPS / REST JSON + JWT"| IIS
    ChatUI -->|"POST /api/chatbot/message"| IIS
    IIS --> API

    API --> AuthSvc
    API --> TourSvc
    API --> BookSvc
    API --> PaySvc
    API --> NotiSvc
    API --> ChatSvc
    API --> RepSvc

    AuthSvc --> MySQL
    TourSvc --> MySQL
    TourSvc --> Uploads
    BookSvc --> MySQL
    PaySvc --> MySQL
    PaySvc --> VNPay
    NotiSvc --> MySQL
    NotiSvc --> SMTP
    ChatSvc --> MySQL
    RepSvc --> MySQL
```

### 2.2. Sơ đồ Tuần tự (Sequence Diagrams) cho 3 luồng cốt lõi

#### Luồng 1: Đặt tour chống vượt chỗ đồng thời & Thanh toán VNPay Sandbox
```mermaid
sequenceDiagram
    actor KH as Khách hàng
    participant FE as React Client
    participant Book as BookingService
    participant DB as MySQL InnoDB
    participant Pay as PaymentService
    participant VNP as VNPay Sandbox
    participant Mail as NotificationService

    KH->>FE: Chọn lịch khởi hành, số khách, mã giảm giá & bấm Đặt tour
    FE->>Book: POST /api/bookings (JWT)
    Book->>DB: BEGIN TRANSACTION
    Book->>DB: UPDATE departures SET available_seats = available_seats - N WHERE id=? AND available_seats >= N
    alt Đủ chỗ (affectedRows = 1)
        Book->>DB: UPDATE promotions (nếu có mã) + INSERT bookings (PENDING, expires +15p)
        Book->>DB: COMMIT
        Book-->>FE: 200 OK (BookingDto)
        FE->>Pay: POST /api/payments/vnpay/create/{bookingId}
        Pay->>DB: INSERT payments (PENDING, vnp_TxnRef)
        Pay-->>FE: URL thanh toán có vnp_SecureHash (HMAC-SHA512)
        FE->>VNP: Chuyển hướng khách sang VNPay Sandbox
        KH->>VNP: Xác nhận thanh toán thẻ test (NCB)
        VNP-->>FE: Redirect /payment/vnpay-return?vnp_ResponseCode=00&vnp_SecureHash=...
        FE->>Pay: GET /api/payments/vnpay/return
        Pay->>Pay: Kiểm tra chữ ký HMAC-SHA512 & đối chiếu số tiền
        Pay->>DB: UPDATE payments=PAID, bookings=CONFIRMED
        Pay->>Mail: Gửi Email xác nhận đặt tour
        Pay-->>FE: Kết quả thành công
    else Không đủ chỗ (affectedRows = 0)
        Book->>DB: ROLLBACK
        Book-->>FE: 409 Conflict ("Số chỗ còn lại không đủ")
    end
```

#### Luồng 2: Hủy đơn, giải phóng chỗ & cập nhật trạng thái hoàn tiền
```mermaid
sequenceDiagram
    actor KH as Khách hàng
    actor AD as Quản trị viên
    participant Book as BookingService
    participant DB as MySQL InnoDB
    participant Mail as NotificationService

    KH->>Book: POST /api/bookings/{id}/cancel (lý do hủy)
    Book->>DB: BEGIN TRANSACTION
    Book->>DB: UPDATE departures SET available_seats = available_seats + N, status = 'OPEN'
    Book->>DB: UPDATE bookings SET booking_status = 'CANCELLED', refund_status = (PAID ? 'PENDING_REFUND' : 'NONE')
    Book->>DB: COMMIT
    Book->>Mail: Gửi Email thông báo hủy & hoàn tiền
    Book-->>KH: 200 OK (Đã hủy & giải phóng chỗ)

    Note over AD,DB: Quản trị viên xử lý hoàn tiền ngoài hệ thống
    AD->>Book: PUT /api/bookings/{id}/refund-status (REFUNDED)
    Book->>DB: UPDATE bookings SET refund_status = 'REFUNDED'
    Book-->>AD: 200 OK (Đã hoàn tiền)
```

#### Luồng 3: Tư vấn tour bằng Chatbot (Rule-based + Dữ liệu MySQL thật)
```mermaid
sequenceDiagram
    actor KH as Khách hàng
    participant UI as ChatbotWidget
    participant Bot as ChatbotService
    participant DB as MySQL InnoDB

    KH->>UI: Nhập "Tour Đà Nẵng dưới 5 triệu cho 2 người"
    UI->>Bot: POST /api/chatbot/message (sessionId, message)
    Bot->>DB: Tải ChatSession (ngữ cảnh trước) & danh sách Destinations
    Bot->>Bot: Chuẩn hóa bỏ dấu -> Trích xuất Entity (Regex) -> Nhận diện Intent
    Bot->>Bot: Gộp Slot mới vào ChatSession (đa lượt)
    Bot->>DB: Truy vấn Tours + Departures thật (ngày >= hôm nay, OPEN, seats >= 2, price <= 5tr)
    Bot->>DB: Lưu ChatMessage (USER + BOT) & cập nhật ChatSession
    Bot-->>UI: Reply + Thẻ Tour thật (giá, ngày đi, chỗ trống) + Quick Replies
    UI-->>KH: Hiển thị thẻ tour bấm xem/đặt trực tiếp
```

---

## 3. Đặc tả Thiết kế Giao diện Mockup / Wireframe (PI 2.3)

Để hoàn thiện file **Figma** cho mục PI 2.3 khớp 100% với sản phẩm đã thi công, bộ thiết kế gồm **6 màn hình chính**:

| STT | Màn hình | Thành phần UI cốt lõi cần thể hiện trên Figma | File React tương ứng |
| :---: | :--- | :--- | :--- |
| **1** | **Trang chủ & Chatbot** | Thanh điều hướng, Hero banner + thanh tìm kiếm nhanh (từ khóa, điểm đến, mức giá), dải thẻ mã khuyến mãi, lưới Tour nổi bật, lưới 10 Điểm đến, nút & khung **Chatbot nổi góc dưới phải**. | `HomePage.tsx`, `ChatbotWidget.tsx` |
| **2** | **Danh sách & Bộ lọc Tour** | Sidebar lọc trái (từ khóa, điểm đến, khu vực, giá min/max, tháng khởi hành, thời lượng) + thanh sắp xếp + lưới `TourCard` (ảnh, sao, ngày đi, chỗ trống, giá). | `ToursPage.tsx`, `TourCard.tsx` |
| **3** | **Chi tiết Tour** | Gallery ảnh lớn/nhỏ, nút **Tải lịch trình PDF**, timeline lịch trình theo ngày, dịch vụ bao gồm/chính sách, danh sách & form Đánh giá sao, hộp đặt tour dính bên phải chọn **Ngày khởi hành & số khách**. | `TourDetailPage.tsx` |
| **4** | **Đặt tour & Thanh toán VNPay** | Form thông tin liên hệ, ô nhập & áp dụng mã khuyến mãi (`WELCOME10`), bảng tóm tắt giá (Tổng – Giảm – Thành tiền), màn hình VNPay Sandbox & màn hình Kết quả thanh toán. | `CheckoutPage.tsx`, `PaymentPages.tsx` |
| **5** | **Lịch sử đặt tour của Khách** | Danh sách đơn kèm nhãn trạng thái (`Chờ thanh toán`, `Đã xác nhận`, `Đã hủy`, `Chờ hoàn tiền`, `Đã hoàn tiền`), nút tải PDF, nút thanh toán tiếp, nút Hủy đơn. | `MyBookingsPage.tsx` |
| **6** | **Hệ thống Quản trị (`/admin`)** | Sidebar 7 mục (Thống kê, Tour, Điểm đến, Đơn đặt, Khuyến mãi, Khách hàng, Nhật ký Chatbot), 6 thẻ KPI, biểu đồ cột doanh thu 6 tháng, bảng xử lý đơn & hoàn tiền, nút xuất CSV. | `AdminDashboardPage.tsx`, `AdminToursPage.tsx`, `AdminBookingsPage.tsx` |

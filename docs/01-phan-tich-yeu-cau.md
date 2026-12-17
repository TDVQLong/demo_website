# Chương 2: Khảo sát và Phân tích Yêu cầu Hệ thống (CLO 1 – PI 1.1, 1.2, 1.3)

> **Lưu ý khi làm báo cáo:** Đây là khung tài liệu chuẩn bám sát đề cương và mã nguồn thực tế của hệ thống VietTravel. Khi đưa vào quyển báo cáo chính thức, sinh viên cần diễn đạt lại bằng văn phong của mình và bổ sung thông tin đơn vị khảo sát thực tế để tuân thủ quy định chống đạo văn của trường.

---

## 1. Khảo sát quy trình nghiệp vụ thực tế (PI 1.1)

### 1.1. Hiện trạng & Bài toán tại công ty lữ hành vừa và nhỏ
Qua khảo sát quy trình bán tour truyền thống tại các công ty lữ hành vừa và nhỏ, 5 khâu nghiệp vụ chính thường diễn ra thủ công (qua điện thoại, Zalo, Excel):
1. **Tư vấn tour:** Nhân viên phải tra bảng giá, kiểm tra file Excel xem ngày đó còn bao nhiêu chỗ trống rồi trả lời khách; dễ trả lời chậm ngoài giờ hành chính.
2. **Đặt tour:** Khách gửi thông tin cá nhân, nhân viên ghi phiếu đăng ký và tự trừ số chỗ trong bảng tính — dễ xảy ra **đặt vượt số chỗ (overbooking)** khi 2 nhân viên chốt cùng lúc vào 1 đoàn sắp đầy.
3. **Thanh toán:** Khách chuyển khoản thủ công, gửi ảnh biên lai để kế toán đối soát.
4. **Xác nhận & nhắc lịch:** Nhân viên gửi xác nhận và gọi điện/nhắn tin nhắc lịch trước ngày khởi hành thủ công, dễ sót khách.
5. **Hủy tour & hoàn tiền:** Khi khách hủy, nhân viên phải tự cộng lại chỗ trống, ghi sổ theo dõi hoàn tiền (chờ hoàn tiền / đã hoàn tiền).

### 1.2. Các biểu mẫu dữ liệu khảo sát
- **Biểu mẫu 1 – Danh mục & Lịch trình Tour:** Mã tour, tên tour, điểm đến, thời lượng (số ngày/đêm), phương tiện, điểm khởi hành, lịch trình từng ngày (file PDF), giá cơ bản, dịch vụ bao gồm/không bao gồm, chính sách hủy.
- **Biểu mẫu 2 – Bảng Lịch khởi hành:** Mã tour, ngày đi, ngày về, giá theo đợt, tổng số chỗ, số chỗ còn lại, trạng thái (`Mở bán / Hết chỗ / Đóng`).
- **Biểu mẫu 3 – Phiếu Đăng ký Đặt tour:** Mã đơn, thông tin liên hệ (họ tên, SĐT, email), ngày khởi hành, số lượng khách, mã khuyến mãi, tổng tiền, số tiền giảm, thành tiền, ghi chú.
- **Biểu mẫu 4 – Biên nhận Thanh toán / Phiếu Hủy & Hoàn tiền:** Mã giao dịch VNPay, số tiền, ngân hàng, thời gian thanh toán, lý do hủy, trạng thái hoàn tiền (`Chờ hoàn tiền / Đã hoàn tiền`).

### 1.3. Sơ đồ Quy trình Nghiệp vụ BPMN (5 luồng cốt lõi)

```mermaid
flowchart TD
    Start(("Bắt đầu")) --> KH1["Khách hàng: Tìm kiếm tour hoặc hỏi Chatbot"]

    subgraph LaneKH["Khách hàng"]
        KH1 --> KH2["Xem chi tiết tour, tải PDF, chọn ngày đi và số khách"]
        KH2 --> KH3["Nhập thông tin liên hệ, áp dụng mã khuyến mãi và Đặt tour"]
        KH4["Thực hiện thanh toán trên cổng VNPay Sandbox"]
        KH5{"Khách muốn hủy đơn?"}
        KH6["Gửi yêu cầu hủy đơn và lý do"]
        KH7["Nhận email nhắc lịch, tham gia tour và Đánh giá"]
    end

    subgraph LaneSys["Hệ thống Website và Chatbot"]
        SYS1["Chatbot truy vấn dữ liệu tour, giá, chỗ trống thật trong MySQL"]
        SYS2["Khóa dòng lịch khởi hành và trừ chỗ trong Transaction"]
        SYS3{"Đủ chỗ trống?"}
        SYS4["Tạo đơn PENDING giữ chỗ 15 phút và sinh URL VNPay có HMAC-SHA512"]
        SYS5["Xác thực chữ ký VNPay, chuyển đơn CONFIRMED, gửi Email xác nhận"]
        SYS6["Giải phóng chỗ trống trong Transaction"]
        SYS7{"Đơn đã thanh toán?"}
        SYS8["Chuyển trạng thái Chờ hoàn tiền - PENDING_REFUND"]
        SYS9["Chuyển trạng thái Hủy không hoàn tiền - NONE"]
        SYS10["Cron Job tự hủy đơn quá hạn 15 phút và gửi Email nhắc lịch trước 1-2 ngày"]
    end

    subgraph LaneVNP["Cổng VNPay Sandbox"]
        VNP1["Xử lý giao dịch thẻ test và trả kết quả kèm vnp_SecureHash"]
    end

    subgraph LaneAdmin["Quản trị viên Lữ hành"]
        ADM1["Kiểm tra đơn hủy, xử lý hoàn tiền ngoài hệ thống"]
        ADM2["Cập nhật trạng thái Đã hoàn tiền - REFUNDED"]
    end

    KH1 -.->|"Hỏi tư vấn"| SYS1
    SYS1 -.->|"Trả thẻ tour thật"| KH2
    KH3 --> SYS2
    SYS2 --> SYS3
    SYS3 -->|"Không đủ chỗ (HTTP 409)"| KH2
    SYS3 -->|"Đủ chỗ"| SYS4
    SYS4 --> KH4
    KH4 --> VNP1
    VNP1 -->|"Mã 00 - Thành công"| SYS5
    VNP1 -->|"Thất bại / Hủy GD"| SYS10
    SYS5 --> KH5
    KH5 -->|"Không hủy"| SYS10
    SYS10 --> KH7
    KH7 --> EndOK(("Kết thúc"))

    KH5 -->|"Có hủy"| KH6
    KH6 --> SYS6
    SYS6 --> SYS7
    SYS7 -->|"Đã PAID"| SYS8
    SYS7 -->|"Chưa thanh toán"| SYS9
    SYS8 --> ADM1
    ADM1 --> ADM2
    ADM2 --> EndCancel(("Kết thúc hủy"))
    SYS9 --> EndCancel
```

---

## 2. Bảng Yêu cầu Chức năng và Phi chức năng (PI 1.2)

### 2.1. Bảng Yêu cầu Chức năng (Functional Requirements)

| Mã FR | Nhóm | Tên chức năng | Mô tả chi tiết |
| :---: | :--- | :--- | :--- |
| **FR01** | Khách hàng | Tìm kiếm & Lọc tour | Tìm theo từ khóa, điểm đến, miền (Bắc/Trung/Nam), khoảng giá, tháng khởi hành, số ngày, sắp xếp theo giá/đánh giá/ngày gần nhất. |
| **FR02** | Khách hàng | Xem chi tiết tour & Lịch trình | Xem bộ ảnh, lịch trình từng ngày, tải file lịch trình PDF, xem danh sách ngày khởi hành kèm giá và số chỗ còn lại, xem đánh giá. |
| **FR03** | Khách hàng | Đặt tour & Áp dụng khuyến mãi | Chọn lịch khởi hành, số lượng khách, nhập mã khuyến mãi (kiểm tra hiệu lực, đơn tối thiểu, lượt dùng), tạo đơn và khóa chỗ chống vượt chỗ. |
| **FR04** | Khách hàng | Thanh toán trực tuyến VNPay Sandbox | Tạo URL thanh toán có chữ ký `HMAC-SHA512`, xử lý thanh toán thử nghiệm (không dùng tiền thật), xác thực chữ ký trả về và xác nhận đơn. |
| **FR05** | Khách hàng | Lịch sử đặt tour, Hủy đơn & Đánh giá | Xem các đơn đã đặt, trạng thái thanh toán/hoàn tiền, hủy đơn (giải phóng chỗ), viết đánh giá 1–5 sao. |
| **FR06** | Khách hàng | Tư vấn tour bằng Chatbot | Chat tiếng Việt (có dấu/không dấu) theo điểm đến, ngân sách, thời gian, số chỗ; nhận diện ý định + trích xuất thông số, nhớ ngữ cảnh nhiều lượt, truy vấn dữ liệu tour thật từ MySQL. |
| **FR07** | Hệ thống | Gửi Email & Tác vụ nền | Tự động gửi email xác nhận đặt tour, email thông báo hủy đơn, email nhắc lịch khởi hành trước 1–2 ngày; tự hủy đơn quá hạn thanh toán 15 phút và trả chỗ. |
| **FR08** | Quản trị | Quản lý Tour, Điểm đến, Lịch khởi hành & File | Thêm/sửa/xóa điểm đến, tour, lịch khởi hành; upload và quản lý ảnh tour và file lịch trình PDF. |
| **FR09** | Quản trị | Quản lý Đơn đặt tour & Hoàn tiền | Tìm kiếm/lọc đơn, xác nhận đơn, cập nhật trạng thái thanh toán, hủy đơn, cập nhật trạng thái hoàn tiền (`Chờ hoàn tiền` → `Đã hoàn tiền`). |
| **FR10** | Quản trị | Quản lý Khuyến mãi & Khách hàng | Thêm/sửa/xóa mã khuyến mãi; quản lý danh sách khách hàng, phân quyền `CUSTOMER`/`ADMIN`, khóa/mở khóa tài khoản. |
| **FR11** | Quản trị | Thống kê Báo cáo & Nhật ký Chatbot | Xem KPI tổng quan, biểu đồ doanh thu 6 tháng, Top tour doanh thu cao, xuất báo cáo CSV (Excel), xem nhật ký và thống kê ý định Chatbot. |

### 2.2. Bảng Yêu cầu Phi chức năng (Non-Functional Requirements)

| Mã NFR | Hạng mục | Yêu cầu cụ thể | Cách hệ thống đáp ứng |
| :---: | :--- | :--- | :--- |
| **NFR01** | Hiệu năng | Thời gian phản hồi các thao tác chính **< 2 giây** (PI 3.4). | Sử dụng `.AsNoTracking()`, `.AsSplitQuery()`, đánh index MySQL; đo Benchmark thực tế đạt Avg ~10–21 ms, P99 < 65 ms. |
| **NFR02** | Tính đúng đắn đồng thời | **Chống đặt vượt số chỗ** khi nhiều khách đặt cùng lúc (PI 3.4). | Transaction + Atomic Conditional `UPDATE departures SET available_seats = available_seats - ? WHERE id = ? AND available_seats >= ?` (InnoDB row lock). |
| **NFR03** | Bảo mật ứng dụng | Xác thực & phân quyền chặt chẽ, mã hóa mật khẩu (PI 3.4). | JWT (`HMAC-SHA256`) + Role-based Authorization (`ADMIN`/`CUSTOMER`); băm mật khẩu bằng `BCrypt`; xác thực chữ ký VNPay `HMAC-SHA512`. |
| **NFR04** | Bảo mật triển khai | Triển khai trên IIS/Apache có HTTPS, ẩn server info, giới hạn quyền (PI 4.1). | `web.config` tắt `Server`/`X-Powered-By`, tắt Directory Browsing, bật HTTPS Redirect, giới hạn dung lượng & định dạng file upload, CORS theo domain Vercel. |
| **NFR05** | Tính khả dụng & Tương thích | Giao diện trực quan, tương thích Chrome, Edge, Firefox, Mobile. | Thiết kế responsive bằng Tailwind CSS, kiểm thử trên các trình duyệt phổ biến. |

---

## 3. Sơ đồ Use Case Tổng quát & Đặc tả 8 Use Case Chính (PI 1.3)

### 3.1. Sơ đồ Use Case Tổng quát

```mermaid
flowchart LR
    KH(["Khách hàng"])
    QT(["Quản trị viên"])
    VNP(["Cổng VNPay Sandbox"])

    subgraph System["Hệ thống Đặt Tour Du Lịch & Chatbot Tư Vấn"]
        UC01["UC01: Quản lý tour và lịch khởi hành"]
        UC02["UC02: Tìm kiếm và đặt tour"]
        UC03["UC03: Quản lý đơn đặt tour"]
        UC04["UC04: Quản lý khách hàng và tài khoản"]
        UC05["UC05: Thanh toán trực tuyến"]
        UC06["UC06: Quản lý khuyến mãi"]
        UC07["UC07: Thống kê báo cáo"]
        UC08["UC08: Tư vấn tour bằng Chatbot"]
    end

    KH --> UC02
    KH --> UC04
    KH --> UC05
    KH --> UC08

    QT --> UC01
    QT --> UC03
    QT --> UC04
    QT --> UC06
    QT --> UC07

    UC02 -.->|include| UC05
    UC05 --> VNP
```

---

### 3.2. Bản Đặc tả Chi tiết 8 Use Case Chính

#### UC01: Quản lý tour và lịch khởi hành
- **Tác nhân chính:** Quản trị viên (`ADMIN`).
- **Tiền điều kiện:** Quản trị viên đã đăng nhập với JWT hợp lệ và có quyền `ADMIN`.
- **Hậu điều kiện:** Dữ liệu điểm đến, tour, ảnh, file PDF lịch trình hoặc lịch khởi hành được lưu/cập nhật vào MySQL.
- **Luồng sự kiện chính:**
  1. Quản trị viên truy cập `/admin/tours` hoặc `/admin/destinations`.
  2. Chọn thao tác Thêm mới / Chỉnh sửa / Xóa tour, điểm đến hoặc mở danh sách lịch khởi hành của tour.
  3. Nhập thông tin (mã tour, tên, điểm đến, thời lượng, giá, mô tả, ngày đi/về, tổng chỗ) và/hoặc tải lên ảnh tour (`.jpg/.png/.webp/.svg`) và file lịch trình (`.pdf`).
  4. Hệ thống kiểm tra hợp lệ dữ liệu, định dạng & dung lượng file, lưu vào MySQL và thư mục `uploads/`.
  5. Hệ thống thông báo thành công và cập nhật bảng danh sách.
- **Luồng ngoại lệ:**
  - *E1:* Trùng mã tour hoặc ngày về < ngày khởi hành → trả lỗi HTTP `400/409` và yêu cầu nhập lại.
  - *E2:* File tải lên sai định dạng hoặc vượt quá dung lượng (5MB ảnh / 10MB PDF) → từ chối lưu và báo lỗi.
  - *E3:* Xóa tour đã có đơn đặt → hệ thống chuyển trạng thái tour sang `INACTIVE` để bảo toàn lịch sử giao dịch.

#### UC02: Tìm kiếm và đặt tour (Khách hàng)
- **Tác nhân chính:** Khách hàng (`CUSTOMER`).
- **Tiền điều kiện:** Để đặt tour, khách hàng phải đăng nhập (xem & tìm kiếm không cần đăng nhập).
- **Hậu điều kiện:** Đơn đặt tour trạng thái `PENDING` được tạo, số chỗ trống của lịch khởi hành giảm tương ứng và giữ chỗ 15 phút.
- **Luồng sự kiện chính:**
  1. Khách hàng tìm kiếm/lọc tour theo điểm đến, khu vực, khoảng giá, tháng khởi hành, thời lượng.
  2. Chọn một tour để xem chi tiết, tải PDF lịch trình, chọn ngày khởi hành còn chỗ và nhập số khách.
  3. Chuyển sang trang Đặt tour (`/checkout`), nhập thông tin liên hệ và (tùy chọn) nhập mã khuyến mãi.
  4. Hệ thống kiểm tra mã khuyến mãi, tính tổng tiền/giảm giá/thành tiền.
  5. Khách hàng bấm **Đặt tour & Thanh toán VNPay**.
  6. Hệ thống mở Transaction MySQL, thực hiện trừ chỗ nguyên tử (`available_seats >= num_guests`), tăng `used_count` mã khuyến mãi, tạo bản ghi `bookings` trạng thái `PENDING` (`expires_at = +15 phút`), rồi chuyển sang **UC05**.
- **Luồng ngoại lệ:**
  - *E1:* Nhiều người đặt đồng thời khiến lịch khởi hành không đủ chỗ → Rollback Transaction, trả HTTP `409 Conflict` và thông báo số chỗ còn lại thực tế.
  - *E2:* Mã khuyến mãi hết hạn, hết lượt hoặc chưa đạt giá trị đơn tối thiểu → báo lỗi và không áp dụng mã.

#### UC03: Quản lý đơn đặt tour (Quản trị viên)
- **Tác nhân chính:** Quản trị viên (`ADMIN`).
- **Tiền điều kiện:** Đăng nhập với quyền `ADMIN`.
- **Hậu điều kiện:** Trạng thái đơn đặt tour, trạng thái thanh toán hoặc trạng thái hoàn tiền được cập nhật chính xác; nếu hủy đơn, chỗ trống được giải phóng.
- **Luồng sự kiện chính:**
  1. Quản trị viên mở `/admin/bookings`, lọc đơn theo trạng thái (`PENDING/CONFIRMED/CANCELLED`), trạng thái hoàn tiền (`PENDING_REFUND/REFUNDED`) hoặc từ khóa.
  2. Với đơn `PENDING`: bấm **Xác nhận** hoặc **Đã thu tiền** → hệ thống chuyển `CONFIRMED` và gửi email xác nhận.
  3. Với yêu cầu hủy đơn: bấm **Hủy** và nhập lý do → hệ thống mở Transaction giải phóng `num_guests` về `departures.available_seats`; nếu đơn đã `PAID` thì gán `refund_status = PENDING_REFUND`.
  4. Sau khi xử lý hoàn tiền ngoài hệ thống, Quản trị viên bấm **Đã hoàn tiền** → cập nhật `refund_status = REFUNDED`.
- **Luồng ngoại lệ:**
  - *E1:* Cố xác nhận đơn đã hủy hoặc hủy đơn đã hoàn thành → hệ thống từ chối và báo lỗi HTTP `400`.

#### UC04: Quản lý khách hàng và tài khoản
- **Tác nhân chính:** Khách hàng, Quản trị viên.
- **Tiền điều kiện:** Chưa đăng nhập (khi Đăng ký/Đăng nhập) hoặc đã đăng nhập quyền `ADMIN` (khi quản lý người dùng).
- **Hậu điều kiện:** Tài khoản mới được tạo với mật khẩu băm `BCrypt`, hoặc trả về JWT hợp lệ, hoặc quyền/trạng thái người dùng được cập nhật.
- **Luồng sự kiện chính:**
  1. *Đăng ký:* Khách nhập họ tên, email, SĐT, mật khẩu (≥ 6 ký tự) → hệ thống kiểm tra trùng email, băm mật khẩu bằng BCrypt, lưu vai trò `CUSTOMER` và cấp JWT.
  2. *Đăng nhập:* Người dùng nhập email/mật khẩu → hệ thống xác thực hash BCrypt, kiểm tra `is_active = true`, trả JWT có claim `Role`.
  3. *Quản trị người dùng (`/admin/users`):* Quản trị viên tìm kiếm danh sách khách hàng, chuyển vai trò `CUSTOMER` ↔ `ADMIN` hoặc khóa/mở khóa tài khoản.
- **Luồng ngoại lệ:**
  - *E1:* Email đã tồn tại → trả HTTP `409`.
  - *E2:* Sai mật khẩu hoặc tài khoản bị khóa → trả HTTP `401` hoặc `403`.

#### UC05: Thanh toán trực tuyến (VNPay Sandbox)
- **Tác nhân chính:** Khách hàng; **Tác nhân phụ:** Cổng VNPay Sandbox.
- **Tiền điều kiện:** Đã có đơn đặt tour trạng thái `PENDING` chưa thanh toán.
- **Hậu điều kiện:** Bản ghi `payments` cập nhật `PAID`/`FAILED`; nếu `PAID`, đơn chuyển sang `CONFIRMED` và gửi email xác nhận.
- **Luồng sự kiện chính:**
  1. Hệ thống tạo bản ghi `payments` (`PENDING`, mã `vnp_TxnRef`), ghép bộ tham số chuẩn VNPay v2.1.0, ký `HMAC-SHA512` tạo `vnp_SecureHash` và chuyển hướng khách sang VNPay Sandbox.
  2. Khách chọn ngân hàng thử nghiệm (VD: `NCB`) và xác nhận thanh toán.
  3. VNPay Sandbox gọi lại `ReturnURL`/`IPN` kèm `vnp_ResponseCode` và `vnp_SecureHash`.
  4. `PaymentService` tính lại chữ ký `HMAC-SHA512` và đối chiếu số tiền `vnp_Amount / 100`.
  5. Nếu chữ ký hợp lệ và `vnp_ResponseCode == "00"` → cập nhật `PaymentStatus = PAID`, `BookingStatus = CONFIRMED`, xóa `ExpiresAt` và gửi email xác nhận cho khách.
- **Luồng ngoại lệ:**
  - *E1:* Chữ ký `vnp_SecureHash` sai hoặc lệch số tiền → từ chối cập nhật, trả mã lỗi `97`/`04`.
  - *E2:* Giao dịch thất bại (`51` không đủ số dư, `24` khách hủy) → đánh dấu `PaymentStatus = FAILED`, khách có thể thử thanh toán lại trong 15 phút trước khi Cron Job tự hủy đơn trả chỗ.

#### UC06: Quản lý khuyến mãi
- **Tác nhân chính:** Quản trị viên (`ADMIN`).
- **Tiền điều kiện:** Đăng nhập với quyền `ADMIN`.
- **Hậu điều kiện:** Chương trình khuyến mãi được tạo/cập nhật/xóa và áp dụng ngay ở trang Đặt tour & Chatbot.
- **Luồng sự kiện chính:**
  1. Quản trị viên mở `/admin/promotions`, nhập mã khuyến mãi, tên, loại giảm (`PERCENT`/`FIXED`), giá trị giảm, mức giảm tối đa, đơn tối thiểu, ngày bắt đầu/kết thúc, giới hạn lượt dùng.
  2. Hệ thống kiểm tra trùng mã và lưu vào bảng `promotions`.
  3. Khi khách nhập mã ở `/checkout`, hệ thống gọi `/api/promotions/validate` kiểm tra điều kiện và tự động trừ tiền.
- **Luồng ngoại lệ:**
  - *E1:* Trùng mã khuyến mãi → báo lỗi HTTP `409`.

#### UC07: Thống kê báo cáo
- **Tác nhân chính:** Quản trị viên (`ADMIN`).
- **Tiền điều kiện:** Đăng nhập với quyền `ADMIN`.
- **Hậu điều kiện:** Hiển thị biểu đồ, bảng thống kê chính xác và xuất được file `.csv`.
- **Luồng sự kiện chính:**
  1. Quản trị viên vào trang `/admin` (Dashboard).
  2. `ReportService` truy vấn MySQL tổng hợp: tổng doanh thu (các đơn `CONFIRMED`/`COMPLETED`), số đơn theo trạng thái, số đơn `PENDING_REFUND`, tổng khách hàng, tổng tour hoạt động, biểu đồ doanh thu 6 tháng và Top 6 tour doanh thu cao nhất.
  3. Quản trị viên bấm **Xuất báo cáo CSV (Excel)** → hệ thống tạo file CSV mã hóa UTF-8 BOM và tải về máy.
- **Luồng ngoại lệ:**
  - *E1:* Chưa có dữ liệu trong khoảng ngày lọc → hiển thị giá trị `0` và bảng trống hợp lệ.

#### UC08: Tư vấn tour bằng Chatbot
- **Tác nhân chính:** Khách hàng (đã đăng nhập hoặc khách vãng lai).
- **Tiền điều kiện:** Website đang kết nối với Backend Web API & MySQL.
- **Hậu điều kiện:** Phản hồi tư vấn kèm danh sách thẻ tour thật được trả về và lưu vào `chat_sessions`, `chat_messages`.
- **Luồng sự kiện chính:**
  1. Khách mở widget Chatbot góc dưới phải và nhập nhu cầu (VD: *"Tour Đà Nẵng dưới 5 triệu cho 2 người"* hoặc bấm nút gợi ý nhanh).
  2. `ChatbotService` chuẩn hóa chuỗi tiếng Việt (chuyển chữ thường, bỏ dấu, chuẩn hóa đơn vị `tr/triệu/củ/k`).
  3. Trích xuất các thực thể (`destination`, `minBudget`, `maxBudget`, `month`, `durationDays`, `guests`) bằng khớp động với bảng `destinations` + tập Regex.
  4. Nhận diện ý định (`SEARCH_TOUR`, `CHECK_SEATS`, `CHECK_PRICE`, `PROMOTION`, `POLICY_CANCEL_REFUND`, `POLICY_PAYMENT`, `GREETING`, `RECOMMEND_FEATURED`).
  5. Gộp các thực thể mới với ngữ cảnh đã lưu trong `chat_sessions` (hội thoại đa lượt).
  6. Truy vấn trực tiếp bảng `tours` và `departures` trong MySQL (chỉ lấy lịch khởi hành từ hôm nay trở đi, trạng thái `OPEN`, đủ chỗ).
  7. Trả về câu trả lời tự nhiên + danh sách **thẻ tour thật** (ảnh, ngày khởi hành gần nhất, giá, số chỗ trống, link đặt ngay) + các nút Quick Replies.
- **Luồng ngoại lệ:**
  - *E1:* Không có tour khớp chặt toàn bộ điều kiện → tự động nới lỏng tiêu chí phụ để gợi ý tour thay thế gần nhất kèm lời giải thích rõ ràng.
  - *E2:* Câu hỏi ngoài phạm vi (`FALLBACK`) → hướng dẫn khách hỏi theo mẫu kèm các nút gợi ý nhanh.

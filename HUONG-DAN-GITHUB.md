# Word Arena 1.1 — tải lên GitHub

**Bản 2D, không phải V2 3D.** Từ điển tra cứu 120 cặp từ tích hợp, thêm từ riêng và phát âm với giọng đọc cục bộ (nếu hệ điều hành có). AI đối thủ tăng tốc theo thời gian. Chưa kiểm thử native hoặc giọng đọc trên thiết bị thật.

1. Giải nén ZIP. Tạo repository GitHub tên `word-arena`, chọn Public nếu muốn dùng GitHub Pages miễn phí.
2. Tải tất cả nội dung của thư mục giải nén lên gốc repo (không tải chính ZIP). Đảm bảo `index.html` và `www/` ở gốc; để giữ đầy đủ `.github/workflows`, dùng GitHub Desktop hoặc Git CLI. Chọn Commit changes.
3. Settings → Pages → Build and deployment → Source: Deploy from a branch → main → / (root) → Save.
4. Khi Pages triển khai xong, mở URL được GitHub hiển thị. Không cần Render.
5. Build Android thử: Actions → Android test APK → Run workflow. iOS: workflow iOS simulator build chỉ tạo app simulator; ký và phát hành iPhone cần Xcode và tài khoản Apple Developer. Các workflow chưa chạy trên GitHub ở lần đóng gói này.

Giọng đọc: trình duyệt phải cung cấp giọng localService tiếng Anh/Việt; không có giọng phù hợp thì game hiển thị thông báo, không chuyển sang dịch vụ đám mây. Dữ liệu từ và lịch sử vẫn hoạt động offline sau khi đã cache game. Không có bộ 10.000 từ hay 3D.

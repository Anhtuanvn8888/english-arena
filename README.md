# WORD ARENA — Đấu trường từ vựng v1.1

Game học tiếng Anh đối kháng lấy cảm hứng từ cơ chế trong video tham chiếu, với tên và đồ họa robot nguyên bản. Không có tài nguyên sao chép từ video. Đây là bản MVP offline, chưa phải bản đã duyệt phát hành trên store.

Bản 1.1 bổ sung từ điển tra cứu 120 cặp từ, nút phát âm offline (phụ thuộc giọng đọc hệ điều hành) và tăng tốc AI theo thời gian. Đồ họa vẫn 2D. Xem HUONG-DAN-GITHUB.md.

## 1. Chơi thử ngay
- Trên máy tính: mở `CHƠI-THỬ.html` trong trình duyệt (tệp độc lập không cần mạng). Hoặc mở `www/index.html`.
- Chạy web server: cài Node.js 22+, mở Terminal tại thư mục dự án, chạy `npm start`, vào `http://localhost:8080`. Lệnh này không cần npm install.
- Điện thoại: sử dụng bản web HTTPS đã triển khai hoặc build ứng dụng native. Trình xem tệp HTML trong ứng dụng Files trên iOS không đảm bảo chạy JavaScript.
- GitHub Pages: tải toàn bộ nội dung thư mục dự án (kể cả `.github`) lên repo, nhánh main. Settings → Pages → Source → Deploy from a branch → main → / (root) → Save. Nếu repo private, Pages phụ thuộc gói GitHub. Có thể chọn Render static site với publish directory `www` và build command `true` thay thế.

## 2. Luật chơi
- 1 người đấu máy (3 mức độ), hoặc 2 người dùng chung một màn hình, thích hợp cho bảng tương tác, máy tính bảng nằm ngang.
- Mỗi bên 1.000 HP. Đúng: 100 sát thương đối phương. Mỗi câu đúng thứ ba liên tiếp: 220 sát thương. Sai: tự mất 50 HP, hiện đáp án đúng. Đấu tới khi một bên hết máu hoặc hết thời gian.
- 60/90/120/180 giây. 3 nhóm từ (120 cặp), Anh→Việt, Việt→Anh hoặc trộn. Có ôn lại câu sai và lịch sử 20 trận gần nhất.
- Trên PC: phím A S D F cho người chơi trái, J K L ; cho người chơi phải. Esc tạm dừng.
- Giáo viên có thể nhập tối đa 1.000 cặp từ riêng, tối thiểu 4 từ/nghĩa khác nhau. Một dòng `english | tiếng Việt`. Có thể mở tệp TXT UTF-8. Dữ liệu được lưu cục bộ qua localStorage; xóa dữ liệu ứng dụng sẽ mất dữ liệu. Không có máy chủ, tài khoản, online multiplayer, quảng cáo hay thanh toán.

## 3. Android — build APK thử và AAB phát hành
### Nhanh bằng GitHub Actions
1. Tạo repo GitHub, upload toàn bộ thư mục dự án. Đảm bảo `.github/workflows/android.yml` có mặt (có thể bật hiển thị file ẩn hoặc dùng Git).
2. Actions → Android test APK → Run workflow. Workflow tải dependencies, tạo project Android, đồng bộ web, build APK debug. Khi thành công, tải artifact `word-arena-test-apk`. Giải nén lấy APK cài thử trên Android. Đây không phải AAB phát hành.
3. Workflow là cấu hình build mẫu, chưa chạy xác thực trên GitHub trong lần giao này. Nếu thất bại, mở log để xem lỗi môi trường hoặc dependency.

### Build trên Windows/macOS
1. Cài Node.js 22+, Android Studio phiên bản tương thích Capacitor 8 (2025.2.1 trở lên), JDK/SDK theo tài liệu chính thức. Mở Android Studio và cài SDK đề xuất.
2. Mở terminal trong thư mục WordArena, chạy:
   ```sh
   npm install
   npm test
   npm run android
   ```
   Script tạo thư mục `android` lần đầu, tạo icon/splash, đồng bộ và mở Android Studio.
3. Chọn thiết bị hoặc emulator → Run. Để phát hành, Build → Generate Signed Bundle / APK → Android App Bundle → chọn/tạo keystore (lưu an toàn, không đưa lên GitHub) → release. Kết quả là AAB đã ký.
4. Tạo ứng dụng trong Google Play Console, upload AAB vào internal testing trước, hoàn thành Data safety, content rating, chính sách quyền riêng tư, ảnh chụp màn hình, yêu cầu đối tượng mục tiêu/kiểm thử nếu có. Sau khi đủ điều kiện, gửi xét duyệt production.

## 4. iOS — build TestFlight/App Store
1. Cần máy Mac với Xcode và Apple Developer account hoặc dịch vụ build macOS có ký ứng dụng. Windows không thể build/ký iOS trực tiếp.
2. Trên Mac, vào thư mục dự án, chạy:
   ```sh
   npm install
   npm test
   npm run ios
   ```
   Script tạo `ios` lần đầu, icon/splash, đồng bộ và mở Xcode.
3. Chọn App target → Signing & Capabilities → chọn Team Apple Developer, bật Automatically manage signing. Bundle ID mặc định `vn.thanhnam.wordarena` chỉ là gợi ý; đổi thành mã duy nhất thuộc tài khoản trước khi tạo native project hoặc điều chỉnh cả native project nếu đã tạo.
4. Chạy trên iPhone/simulator để kiểm tra. Chọn Any iOS Device → Product → Archive → Distribute App → App Store Connect → Upload. Tạo app record tương ứng trong App Store Connect; thử TestFlight, điền privacy/age rating, thông tin store, rồi gửi review.
5. GitHub Actions có workflow `iOS simulator build (unsigned)` cho bản thử trên simulator macOS; không phải IPA cài trên iPhone và không thay thế ký phát hành.

## 5. Sửa game / cập nhật phiên bản
- `www/game.js`: gameplay, sát thương, AI, giao diện.
- `www/words.js`: bộ từ có sẵn.
- `www/style.css`: thiết kế responsive.
- `assets/`: icon/splash nguyên bản. `capacitor.config.json`: tên, bundle ID.
- Sau khi sửa web, `npm run sync` để copy vào project native đã tạo. Khi phát hành lần sau, tăng version/build number trong Android Studio/Xcode.
- `npm test`: kiểm tra cú pháp JavaScript và tính hợp lệ của ngân hàng từ. `tests/browser_test.py`: kiểm thử UI tùy chọn với Python Playwright/Chromium trên máy phát triển.

## 6. Tình trạng kiểm thử
Đã chạy `npm test`, 120 cặp từ hợp lệ. Đã kiểm thử UI Chromium với HTML inline và localStorage mô phỏng (do môi trường chặn điều hướng): hai người, sát thương 100/220, tự trừ 50, tạm dừng/tiếp tục, thắng trận, lưu lịch sử, nhập bộ từ, phản hồi máy, bố cục mobile. Chưa kiểm thử lưu trữ thật sau khi đóng ứng dụng, service worker, iOS WKWebView, Android WebView, thiết bị thật, hoặc pipeline build native. Không có APK/AAB/IPA được tạo hay ký trong gói này do môi trường không có SDK/Xcode và không tải được npm. Cần kiểm tra trực tiếp hai nền tảng trước khi phát hành.

## 7. Tài liệu chính thức
- https://capacitorjs.com/docs/v8/getting-started
- https://capacitorjs.com/docs/v8/getting-started/environment-setup
- https://capacitorjs.com/docs/v8/android
- https://capacitorjs.com/docs/v8/ios
- https://play.google.com/console/
- https://appstoreconnect.apple.com/

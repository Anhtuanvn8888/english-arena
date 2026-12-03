# WORD ARENA — Đấu trường từ vựng v2.1

Game học tiếng Anh đối kháng lấy cảm hứng từ cơ chế trong video tham chiếu, với tên và đồ họa robot nguyên bản. Không có tài nguyên sao chép từ video. V2.1 dùng bốn ảnh nhân vật kết xuất 3D theo concept đã duyệt và giữ lối chơi đối kháng học từ vựng của V1.

## 1. Chơi thử ngay
- Trên máy tính: mở `CHƠI-THỬ.html` trong trình duyệt (tệp độc lập không cần mạng). Hoặc mở `www/index.html`.
- Chạy web server: cài Node.js 22+, mở Terminal tại thư mục dự án, chạy `npm start`, vào `http://localhost:8080`. Lệnh này không cần npm ci.
- Điện thoại: sử dụng bản web HTTPS đã triển khai hoặc build ứng dụng native. Trình xem tệp HTML trong ứng dụng Files trên iOS không đảm bảo chạy JavaScript.
- GitHub Pages: tải toàn bộ nội dung thư mục dự án (kể cả `.github`) lên repo, nhánh main. Settings → Pages → Source → GitHub Actions. Mở tab Actions, chạy `Deploy web demo to Pages`. Nếu repo private, Pages phụ thuộc gói GitHub. Có thể chọn Render static site với publish directory `www` và build command `true` thay thế.

## 2. Luật chơi
- 1 người đấu máy (3 mức độ), hoặc 2 người dùng chung một màn hình, thích hợp cho bảng tương tác, máy tính bảng nằm ngang.
- Mỗi bên 1.000 HP. Đúng: 100 sát thương đối phương. Mỗi câu đúng thứ ba liên tiếp: 220 sát thương. Sai: tự mất 50 HP, hiện đáp án đúng. Đấu tới khi một bên hết máu hoặc hết thời gian.
- 60/90/120/180 giây. 6 nhóm từ (180 cặp), Anh→Việt, Việt→Anh hoặc trộn. Có ôn lại câu sai và lịch sử 20 trận gần nhất.
- Trên PC: phím A S D F cho người chơi trái, J K L ; cho người chơi phải. Esc tạm dừng.
- Giáo viên có thể nhập tối đa 1.000 cặp từ riêng, tối thiểu 4 từ/nghĩa khác nhau. Một dòng `english | tiếng Việt`. Có thể mở tệp TXT UTF-8. Dữ liệu được lưu cục bộ qua localStorage; xóa dữ liệu ứng dụng sẽ mất dữ liệu. Không có máy chủ, tài khoản, online multiplayer, quảng cáo hay thanh toán.

## Từ điển và giọng đọc

- Mở **Từ điển** rồi tìm bằng tiếng Anh hoặc tiếng Việt, kể cả tìm tiếng Việt không dấu. Chạm vào từ hoặc nghĩa để nghe. Trong trận, nút ♪ ở cạnh đáp án phát âm riêng, còn nút đáp án dùng để ra đòn.
- Từ điển đóng gói toàn bộ 155.139 mục của thichhoc-dict v0.9.0 (147.192 từ gốc), giữ nghĩa tiếng Việt, từ loại, dạng biến thể, IPA và chú giải tiếng Anh khi có. Dữ liệu đã chuyển đổi định dạng, phát hành theo CC BY-SA 4.0, ghi nguồn đầy đủ ở trong game và `www/dictionary-license.txt`. Nguồn đang ở bản beta và chưa được biên tập rà soát từng nghĩa. 180 cặp từ đã chọn lọc được dùng trong trận đấu. Bộ từ riêng của giáo viên cũng hiện trong từ điển. Thêm chủ đề và các dòng `English|Tiếng Việt` vào `www/words.js`; mỗi chủ đề cần ít nhất 4 cặp có từ và nghĩa riêng biệt. Chạy `npm test` sau khi cập nhật và chỉnh số lượng mong đợi trong kiểm thử nếu thay đổi số cặp.
- Game ưu tiên giọng cục bộ của iOS/Android qua [Capacitor Text to Speech](https://github.com/capacitor-community/text-to-speech). Khi giọng native thiếu hoặc báo lỗi, game thử giọng cục bộ từ trình duyệt. Có thể chọn Anh–Mỹ hoặc Anh–Anh và tốc độ đọc ở màn từ điển. Nếu thiết bị chỉ có một giọng tiếng Anh, game dùng giọng đó. Tải giọng tiếng Anh và tiếng Việt trong cài đặt thiết bị trước khi chơi ngoại tuyến.
- Từ điển và trận đấu chạy offline. Giọng đọc cần gói giọng tương ứng của hệ điều hành hoặc trình duyệt.

Nguồn dữ liệu để cập nhật: [thichhoc-dict v0.9.0](https://github.com/thichhoc-org/thichhoc-dict/tree/v0.9.0). Chạy `python scripts/import-dictionary.py đường-dẫn-zip-nguồn`, sau đó kiểm thử và đóng gói lại. Phiên bản từ điển cần trình duyệt hỗ trợ giải nén gzip cục bộ (DecompressionStream).

## 3. Android — build APK thử và AAB phát hành
### Nhanh bằng GitHub Actions
1. Tạo repo GitHub, upload toàn bộ thư mục dự án. Đảm bảo `.github/workflows/android.yml` có mặt (có thể bật hiển thị file ẩn hoặc dùng Git).
2. Actions → Android test APK → Run workflow. Workflow tải dependencies, tạo project Android, đồng bộ web, build APK debug. Khi thành công, tải artifact `word-arena-test-apk`. Giải nén lấy APK cài thử trên Android. Đây không phải AAB phát hành.
3. Workflow là cấu hình build mẫu, chưa chạy xác thực trên GitHub trong lần giao này. Nếu thất bại, mở log để xem lỗi môi trường hoặc dependency.

### Build trên Windows/macOS
1. Cài Node.js 22+, Android Studio phiên bản tương thích Capacitor 8 (2025.2.1 trở lên), JDK/SDK theo tài liệu chính thức. Mở Android Studio và cài SDK đề xuất.
2. Mở terminal trong thư mục WordArena, chạy:
   ```sh
   npm ci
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
   npm ci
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
`npm test` kiểm tra 180 cặp từ chơi, toàn bộ 155.139 mục từ điển, tra cứu, biến thể từ và các đường phát âm mô phỏng. Trước lần làm lại tạo hình, kiểm thử Edge đã qua các bước chọn nhân vật, tìm từ cả hai ngôn ngữ, gọi phát âm mô phỏng, đấu hai người, combo, tạm dừng, lịch sử, bộ từ giáo viên với lưu trữ mô phỏng, đấu máy và bố cục màn hình nhỏ. Tạo hình v2.1 sử dụng ảnh kết xuất 3D đã tách nền, hiển thị dưới dạng sprite có chuyển động trong trận. Đã xác minh tự động vùng hiển thị, chiều lật và chuyển động của bốn sprite. Chưa chạy lại bài kiểm thử trình duyệt đầy đủ cho v2.1. Mô hình hình khối cũ dự phòng khi tệp ảnh không tải được. Chưa xác minh phát âm trên thiết bị iOS/Android thật hoặc pipeline build native. Gói này gồm mã nguồn và cấu hình build, chưa có APK, AAB hoặc IPA.

## 7. Tài liệu chính thức
- https://capacitorjs.com/docs/v8/getting-started
- https://capacitorjs.com/docs/v8/getting-started/environment-setup
- https://capacitorjs.com/docs/v8/android
- https://capacitorjs.com/docs/v8/ios
- https://play.google.com/console/
- https://appstoreconnect.apple.com/

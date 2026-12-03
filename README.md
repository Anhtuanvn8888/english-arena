# Word Arena V2.2 – Anime Battle

## Đưa game lên GitHub Pages (không cần Render)
1. Tạo repository GitHub tên `word-arena`, chọn Public (hoặc gói GitHub hỗ trợ Pages cho repo private).
2. Giải nén ZIP, vào thư mục chứa `index.html`. Trên GitHub chọn Add file → Upload files, kéo tất cả file và ba thư mục `data`, `audio`, `assets` vào repository. Không đưa nguyên ZIP lên, không tạo thêm thư mục bọc bên ngoài. Commit changes vào nhánh main.
3. Settings → Pages → Build and deployment → Source: Deploy from a branch → Branch: main → folder: /(root) → Save.
4. Khi GitHub báo deploy thành công, Settings → Pages → Visit site. URL dự kiến `https://TEN-GITHUB.github.io/word-arena/` (thay đúng tên tài khoản và repo).
5. Mở link trên điện thoại/máy tính. Đấu 2 người cần dùng chung màn hình; không hỗ trợ hai thiết bị đấu qua mạng. Không cần đăng nhập, API hay server.

## Nội dung bản này
- 30 lựa chọn: 15 nhân vật toàn thân render phong cách anime 3D, 15 skin phối màu từ các thiết kế gốc. Đồ họa sprite WebP trong suốt, hoạt cảnh tiến công, trúng đòn, chém năng lượng, combo và tia lửa. Đây là hình render sẵn 2.5D, không phải mô hình 3D có rig/xương hoặc hoạt cảnh khớp nối.
- Hai người chung máy hoặc đấu AI; 3 độ khó, 60–180 giây; 1.000 HP, đòn đúng 100 HP, combo 220 HP, sai -50 HP. Tốc độ tăng x1 đến x2.5.
- 585 mục Anh–Việt trong 15 nhóm chủ đề, phiên âm tự động bằng eSpeak, 1.169 đoạn giọng tổng hợp (585 Anh và 584 Việt), lưu thành hai MP3 với bảng thời gian. Không phải từ điển đầy đủ 10.000 từ; không có câu ví dụ toàn bộ hoặc phân loại CEFR đã xác thực. Giọng tổng hợp có thể không tự nhiên; cần giáo viên duyệt nghĩa/phát âm trước dùng chính thức.
- Chạm từ tiếng Anh/Việt trong từ điển hoặc nút ♪ trong trận để nghe; chạm đáp án chính để đánh. Chế độ nghe tiếng Anh, chọn nghĩa. Từ tự nhập dùng Web Speech API nếu thiết bị có giọng phù hợp; không có âm thanh đóng gói cho từ mới.
- Lưu lịch sử và bộ từ riêng bằng localStorage. Service worker được cấu hình cache game và âm thanh sau lần tải HTTPS thành công; chưa kiểm tra trên trang Pages thật. Nếu cập nhật, thay CACHE trong sw.js; trình duyệt có thể cần đóng mở lại tab.

## Kiểm thử
V2.2 đã kiểm tra bằng Chromium (HTML nội tuyến, sprite nhúng data URL, localStorage mô phỏng): tải đủ 30 sprite, chọn nhân vật, đánh, combo, hiệu ứng, tra từ và độ rộng 390px, không lỗi JS. Các kiểm thử phát âm, pause, kết quả, AI đã thực hiện trên bản V2 trước; mã logic và âm thanh được giữ lại, chưa kiểm thử lại phát audio trên trang thật. Kiểm tra file MP3 và các mốc thời gian bằng ffprobe. Chưa nghe duyệt toàn bộ từ, chưa thử phát trên Pages/iPhone/Android thật. Bản này là web tĩnh, không phải APK/IPA. Không có máy chủ multiplayer.

## Cấu trúc
`index.html` giao diện, `game.js` logic, `heroes.js` trình hiển thị sprite và hiệu ứng combat, `assets/heroes/` 30 hình WebP, `voice.js` Web Audio, `style.css` giao diện, `data/dictionary.json` và `dictionary.js` từ điển, `data/*-audio.js` bảng chỉ mục MP3, `audio/` dữ liệu âm thanh, `sw.js` cache. Dữ liệu từ vựng là bộ biên soạn riêng, âm thanh tạo bằng eSpeak cài cục bộ (giọng máy). Không sử dụng ảnh/nhân vật thương hiệu trong video.

## Cập nhật từ V2 cũ
Giải nén và tải đè toàn bộ nội dung ZIP lên thư mục gốc repo cũ. Nhất thiết tải `assets/heroes/`. Cache service worker đổi sang `word-arena-v2.2-art`, CSS và JS có query phiên bản. Sau deploy, đóng mở lại trang; nếu vẫn thấy robot cũ, dùng Ctrl+F5 hoặc xóa dữ liệu web cũ.

// Original curated English–Vietnamese word bank. One meaning per quiz item.
window.WORD_BANK = {};
const rawBank = {
 'Cơ bản':`apple|quả táo
banana|quả chuối
orange|quả cam
bread|bánh mì
rice|cơm
milk|sữa
water|nước
fish|cá
chicken|gà
egg|trứng
cat|mèo
dog|chó
bird|chim
rabbit|thỏ
horse|ngựa
elephant|voi
lion|sư tử
tiger|hổ
monkey|khỉ
duck|vịt
book|sách
pen|bút mực
pencil|bút chì
chair|ghế
table|bàn
door|cửa ra vào
window|cửa sổ
school|trường học
teacher|giáo viên
student|học sinh
mother|mẹ
father|bố
sister|chị hoặc em gái
brother|anh hoặc em trai
friend|bạn bè
house|ngôi nhà
garden|khu vườn
sun|mặt trời
moon|mặt trăng
star|ngôi sao`,
 'Đời sống':`always|luôn luôn
never|không bao giờ
often|thường xuyên
sometimes|đôi khi
usually|thường thường
weekday|ngày trong tuần
weekend|cuối tuần
homework|bài tập về nhà
breakfast|bữa sáng
lunch|bữa trưa
dinner|bữa tối
morning|buổi sáng
evening|buổi tối
yesterday|hôm qua
tomorrow|ngày mai
clean|sạch sẽ
dirty|bẩn
hungry|đói
thirsty|khát
tired|mệt mỏi
happy|vui vẻ
sad|buồn
angry|tức giận
quiet|yên tĩnh
noisy|ồn ào
market|chợ
hospital|bệnh viện
library|thư viện
station|nhà ga
airport|sân bay
bridge|cây cầu
street|đường phố
village|ngôi làng
city|thành phố
travel|du lịch
cook|nấu ăn
swim|bơi
sleep|ngủ
wake up|thức dậy
exercise|tập thể dục`,
 'Nâng cao':`achieve|đạt được
improve|cải thiện
challenge|thử thách
knowledge|kiến thức
opportunity|cơ hội
responsibility|trách nhiệm
confidence|sự tự tin
creative|sáng tạo
curious|tò mò
patient|kiên nhẫn
honest|trung thực
generous|hào phóng
reliable|đáng tin cậy
independent|độc lập
decision|quyết định
solution|giải pháp
experience|kinh nghiệm
education|giáo dục
environment|môi trường
pollution|ô nhiễm
resource|tài nguyên
energy|năng lượng
recycle|tái chế
protect|bảo vệ
prevent|ngăn chặn
encourage|khuyến khích
consider|cân nhắc
compare|so sánh
describe|miêu tả
explain|giải thích
identify|xác định
discover|khám phá
develop|phát triển
support|hỗ trợ
communicate|giao tiếp
cooperate|hợp tác
competition|cuộc thi
strategy|chiến lược
victory|chiến thắng
progress|tiến bộ`};
for (const [category, rows] of Object.entries(rawBank)) window.WORD_BANK[category] = rows.split('\n').map(row=>{const [en,vi]=row.split('|');return {en,vi};});

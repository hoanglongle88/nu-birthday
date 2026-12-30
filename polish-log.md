# Rà soát giao diện

- Chrome, 1440 × 990. Bản đồ chiếm phần lớn bố cục. Màu của chặng đang chọn và đường chạy vẫn đọc được trên phần sáng của nền.
- Chrome, 390 × 844. Bản đồ hiển thị trọn trong chiều rộng, playlist nằm ngay dưới, các chặng vẫn bấm được và không cuộn ngang.
- Chuyển động. Mèo đi qua các chặng trên đường cong tới điểm được chọn. Lời chúc chỉ hiện khi tới đích. Khi thiết bị bật giảm chuyển động, mèo đổi điểm ngay.
- Trạng thái playlist. Đã kiểm tra chặng trống, thêm hai ảnh, phát tự động, chuyển chặng và tải lại trang. Các ảnh kiểm tra nằm trong profile Chrome tạm.

## Mini game

- Chrome 1440 px. Bản đồ chiếm màn chơi, với màn giới thiệu ở góc để thấy cả mèo ở Mỹ Khê và hướng đi.
- Chrome 390 px. Dải dấu chân chia hai hàng, bảng ảnh nằm sát đáy và nút đi tiếp nằm trong vùng nội dung của bảng.
- Đã chơi qua cả 12 tháng, thử ba vật tương tác, mở lời chúc, tua ảnh và phát tự động. Tải lại vẫn giữ tiến độ và có thể xem lại tháng cũ. Escape đóng bảng ảnh.
- Ảnh mẫu chỉ được đưa vào bản dùng để kiểm tra trong thư mục tạm.

## Phaser 2D

- Chrome 1440 px. Kiểm tra bản đồ ngang, sprite mèo trong Phaser và phím mũi tên để đến chặng tiếp theo.
- Chrome 390 px. Kiểm tra đường cuộn dọc, ba cụm địa điểm, mốc khóa/đã mở và việc cuộn tới chặng được chọn.
- Chơi lại đủ 12 chặng với ảnh mẫu ở bản kiểm tra tạm. Kiểm tra ảnh trong màn chơi, lời chúc, tiến độ sau khi tải lại và chơi lại một tháng.

## Trở lại đồ họa 3D

- Dùng lại ảnh minh họa Đà Nẵng–Huế làm texture cho bề mặt địa hình có độ nổi. Three.js vẽ mèo, đèn mốc và đường đi trong cùng cảnh. Hiệu ứng nhìn nghiêng nhẹ theo con trỏ chỉ dùng trên máy tính.
- Chrome 1440 px và 390 px. Đã kiểm tra WebGL, phím di chuyển, chiều đường cuộn từ tháng 1 ở dưới lên tháng 12 ở trên, cả 12 mini game, lời chúc, tiến độ tải lại và chơi lại.

## Bố cục mobile mới

- Chrome 390 px. Rà nền 3D dọc, đường mốc từ dưới lên, nút đi tiếp gần mép dưới, và việc về chặng hiện tại qua nút tiến độ.
- Bản ảnh mẫu trong thư mục tạm đi hết 12 mini game, gồm vuốt cát, canh nhịp, ghép cửa, kéo ảnh, mở lời chúc, lưu tiến độ và chơi lại.
- Chrome 320 px. Toàn màn hình, không tràn ngang. Nút chạm chính và nút đóng vẫn có kích thước ít nhất 44 px. Đã kiểm tra giao diện máy tính trở về chế độ bản đồ ngang.

## Mỹ Khê runner 3D

- Chrome 390 và 320 px. Đường chạy chiếm viewport. Camera bám theo mèo ở các làn ngoài. Nút điều khiển nằm ở đáy và ảnh nổi ở góc trên trong lúc chạy.
- Thử đổi làn, nhảy, trượt bằng sự kiện cảm ứng trên Chrome. Bản kiểm tra tạm nhặt đủ ba ảnh, qua đích, lưu tháng 1 và vào được tháng 2.
- Kiểm tra luật va chạm và khởi động lại bằng test logic.

## 12 cảnh chạy và nền đường

- Tách ảnh nền khỏi mặt đường. Ảnh chỉ hiện ở phần trời; đường, bờ nước và địa vật do Three.js dựng. Dùng chung hình học của cảnh lặp để giảm số lượt vẽ.
- Chrome ở 390 và 320 px đi qua đủ 12 cảnh, ghi nhận 11 lần chuyển cảnh, thu đủ 27 món, mở lời chúc, tải lại tiến độ và chơi lại một chặng.
- Rà lại Sông Hàn trên bản build cuối ở 390 px. Mặt đường lát đá, bờ sông và dãy nhà dùng chung phối cảnh. Sương nối chân trời vào nền, phần đường trong ảnh cũ đã được cắt.

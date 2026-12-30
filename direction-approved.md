# Hướng thiết kế

Anh yêu cầu triển khai trực tiếp bằng React, sau đó duyệt Three.js và thêm huashu-design vào app đang dựng. Em giữ hướng bản đồ đảo đêm đã trình bày trong lúc dựng.

Bản đồ là tâm điểm. Trên máy tính, playlist nằm bên cạnh. Trên điện thoại, playlist nằm ngay dưới bản đồ. Đường chạy nối năm chặng mẫu với nhau, kết thúc ở nhà sáng đèn cùng lời chúc sinh nhật.

Ảnh nền `public/memory-island.jpg` được tạo bằng ImageGen từ mô tả “dreamy miniature island at night, seen in orthographic isometric 3D”, với đài quan sát, quán cà phê, cây cầu, căn nhà và dòng nước. Mèo là model Three.js dựng từ ảnh `black-cat.jpg`, giữ lông đen, mắt vàng và yếm vịt.

## Bản mini game

Anh duyệt hướng dẫn mèo qua 12 tháng kết hợp ba tương tác, với phản hồi “duyệt”. Màn chơi sử dụng bản đồ Đà Nẵng–Huế và mèo 3D hiện có. Người chơi thắp đèn ở Cầu Rồng, nhặt vé qua Hải Vân rồi mở hộp quà ở Đồi Vọng Cảnh. Ảnh nằm trong các thư mục tháng hiện có và chỉ hiện khi mở kỷ niệm.

## Ảnh là một phần của màn chơi

Anh duyệt hướng lấy cảm hứng từ các mini game TikTok và sau đó chốt đủ 12 màn, mỗi tháng một màn. Người chơi thao tác với ảnh trong màn. App vẫn lấy ảnh từ thư mục theo tháng.

## Phiên bản Phaser 2D

Anh duyệt cài Phaser 4 để chuyển app sang game 2D. Trên máy tính dùng bản đồ Đà Nẵng–Huế pixel art theo chiều ngang. Trên điện thoại dùng đường cuộn dọc zíc zắc chia ba cụm, với màu sắc và biểu tượng riêng. Mèo là sprite pixel tự vẽ theo ảnh tham chiếu, giữ lông đen, mắt vàng và yếm vịt.

Nền `public/danang-hue-pixel-map.webp` được tạo bằng ImageGen từ bản đồ cũ với yêu cầu “flat 2D pixel art RPG overworld at blue-hour twilight”, giữ vị trí tương đối của những địa danh.

## Làm lại bố cục điện thoại

Tham khảo cách Monument Valley 3 đưa cảnh và vật tương tác vào trung tâm, Laya's Horizon làm rõ cảm giác khám phá địa hình, và Apple Game Controls đặt thao tác chính gần ngón cái cũng như chừa vùng an toàn màn hình. Phương án chọn dùng cảnh 3D dọc phủ toàn khung, hành trình từ dưới lên, một nút đi tiếp ở đáy và màn mini game toàn khung. Máy tính vẫn dùng bố cục ngang.

Ảnh `public/mobile-journey-3d.webp` được tạo bằng ImageGen từ bản đồ Đà Nẵng–Huế với mô tả “one vertical continuous night voyage in Vietnam” và thứ tự từ dưới lên Đà Nẵng, Hải Vân, Huế.

## Mỹ Khê toàn màn hình

Theo yêu cầu “làm mỹ khê trước anh xem”, màn tháng 1 tách thành cảnh chơi riêng. Mèo di chuyển ngang trên bãi biển, chỉ đào được lúc sóng rút và ảnh xuất hiện ngay dưới lớp cát. Màn dùng tối đa ba ảnh đầu của tháng 1; có link thử riêng không ghi tiến độ hành trình.

Nền `public/beach-my-khe.webp` được tạo bằng ImageGen với hướng mô tả “portrait cozy adventure game at blue hour, My Khe Beach in Da Nang, gentle turquoise surf, warm open sand in the lower foreground, smooth stylized 3D, no characters or UI”.

## Chạy dọc Mỹ Khê

Theo yêu cầu chuyển màn 1 sang kiểu game chạy, Mỹ Khê có đường chạy 3D ba làn với mèo đen, gỗ trôi, đá, cổng thấp và vỏ sò. Người chơi đổi làn, nhảy hoặc trượt; tối đa ba ảnh tháng 1 xuất hiện trong lượt chạy. Link thử nhanh Mỹ Khê mở vào phiên bản này.

Ảnh `public/beach-run-my-khe.webp` được tạo bằng ImageGen từ mô tả “original portrait cozy 3D coastal runner in Mỹ Khê Beach at twilight, sea on the right and a pale sand corridor”, không dùng tài sản hình ảnh của game khác.

## Hành trình chạy 12 chặng

Anh yêu cầu chuyển toàn bộ trải nghiệm sang kiểu chạy 3 làn và rải 27 vật phẩm. App mở thẳng vào hành trình, quê cảnh đổi qua Đà Nẵng, Hải Vân và Huế, 12 chặng nối nhau và quà cuối ở Đồi Vọng Cảnh. Có 27 món duy nhất theo tuyến, mỗi món ở một làn. Nhặt món mở ảnh của tháng; tiến độ vật phẩm và mốc được lưu ngay trong trình duyệt.

Nền Mỹ Khê tái sử dụng ảnh runner 3D hiện có. Nền `public/runner-hai-van.webp` và `public/runner-hue.webp` được tạo bằng ImageGen với mô tả “portrait stylized roadside runner scenery at twilight in Central Vietnam”, lần lượt là đèo Hải Vân với cổng gạch giữa sương và lối đèn lồng ven sông Hương ở Huế.

## Đường chạy đơn và 12 cảnh riêng

Theo ảnh anh gửi, nền cũ có con đường vẽ sẵn phía dưới đường 3D. Bản mới chỉ dùng phần trên của ảnh để làm bầu trời. Mặt đường, bờ nước và các vật ở hai bên đều nằm trong cùng cảnh 3D. Mỗi địa danh có mặt đường và cảnh quan riêng. Qua cổng, màn hình tối nhẹ rồi mới đổi địa danh và sáng lại.

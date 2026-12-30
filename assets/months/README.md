# Ảnh cho bản đồ 2026

Bỏ ảnh vào thư mục theo tháng. Ví dụ `01/01.jpg`, `01/02.jpg` cho tháng 1 và `12/01.jpg` cho tháng 12.

Đặt ảnh trực tiếp trong thư mục tháng. App xếp ảnh theo tên file và hỗ trợ JPG, JPEG, PNG, WebP, AVIF và GIF. Nếu ảnh là HEIC, hãy đổi sang JPG trước.

Chạy `npm run dev` từ thư mục gốc để xem thử. Sau khi thêm hoặc đổi ảnh, chạy `npm run build` rồi đưa nội dung thư mục `dist` lên hosting. Người nhận mở link để xem playlist và bản đồ.

Ảnh từng thêm bằng nút **Thêm ảnh** ở phiên bản cũ nằm trong trình duyệt. Chép ảnh gốc vào các thư mục tháng để đưa chúng vào bản build.

Mỗi ảnh tạo một vật phẩm và kéo dài chặng tương ứng thêm 18 m trong game. Ví dụ, tháng có 10 ảnh sẽ dài thêm 180 m so với khi thư mục tháng trống. Nhặt vật phẩm sẽ mở chính ảnh đó. Tháng chưa có ảnh vẫn có các thử thách. Từ tháng 7, mỗi chặng có thêm một lượt né Shiba và xe máy. Khi tới đích, game dừng để anh xem lại ảnh đã nhặt rồi bấm sang chặng tiếp. Anh vẫn có thể mở album tháng từ danh sách chặng.

## Nén ảnh

Ảnh trong các thư mục tháng đã được nén sang WebP (cạnh dài tối đa 1600 px, chất lượng 80) để bản build nhẹ và ảnh hiện nhanh trên điện thoại. Khi thêm ảnh JPG/PNG mới, chạy lại:

```sh
python3 scripts/optimize-photos.py
```

Script cần Pillow, ghi ảnh WebP cùng tên vào thư mục tháng và chuyển ảnh gốc vào `legacy/photo-originals/`. Ảnh HEIC không hiển thị được trên trình duyệt nên cũng được chuyển vào thư mục lưu trữ đó; muốn dùng ảnh HEIC thì đổi sang JPG/PNG rồi chạy lại script.

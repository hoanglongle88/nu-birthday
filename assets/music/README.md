# Nhạc gameplay

Bản mặc định là **Happy Clappy Loop** của OwlishMedia, được chuyển từ WAV sang MP3 và lưu tại `assets/music/gameplay.mp3`. [Bản gốc trên OpenGameArt](https://opengameart.org/content/happy-clappy-loop) · [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)

Nhạc mặc định bật và phát lặp sau khi người chơi bấm **Bắt đầu chạy**. Nhạc tiếp tục trong màn xem ảnh cuối chặng và tạm dừng khi mở bản đồ. Nút nhạc có ở cả màn chạy và màn xem ảnh. Nếu mở lại thẳng màn xem ảnh, bấm **Phát nhạc** khi trình duyệt yêu cầu tương tác.

## Nhạc mở thiệp

`assets/music/birthday.mp3` là bản **Happy Birthday** (giai điệu truyền thống, thuộc phạm vi công cộng) phối kiểu hộp nhạc – celesta: intro hộp nhạc, hai lượt giai điệu có bè và tiếng chuông, kết bằng hợp âm ngân dài, dài khoảng 44 giây. Bản phối được tổng hợp bằng `scripts/make-birthday-music.py` (Python + numpy + ffmpeg), chạy lại bằng:

```sh
python3 scripts/make-birthday-music.py
```

Nhạc tự phát khi người chơi bấm **Mở lời chúc sinh nhật** ở chặng 12; nhạc gameplay tạm dừng nhường chỗ. Muốn đổi bản nhạc, chỉ cần ghi đè `assets/music/birthday.mp3`. Nút nhạc ở màn thiệp dùng để phát lại sau khi bản nhạc kết thúc, hoặc khi thiệp được mở thẳng từ tiến độ đã lưu mà trình duyệt chưa cho tự phát.

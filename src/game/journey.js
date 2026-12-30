const places = [
  { id: 'start', title: 'Biển Mỹ Khê', area: 'Đà Nẵng', note: 'Mở đầu câu chuyện của tụi mình ở nơi có tiếng sóng.' },
  { id: 'son-tra', title: 'Bán đảo Sơn Trà', area: 'Đà Nẵng', note: 'Một góc có biển xanh, đường lên núi và những ngày có nắng.' },
  { id: 'cau-rong', title: 'Cầu Rồng', area: 'Đà Nẵng', note: 'Có những góc thành phố đẹp nhất khi đèn vừa lên.' },
  { id: 'dates', title: 'Sông Hàn', area: 'Đà Nẵng', note: 'Những buổi hẹn, những lần đi dạo, hay chỉ đơn giản là ngồi cạnh nhau.' },
  { id: 'ngu-hanh-son', title: 'Ngũ Hành Sơn', area: 'Đà Nẵng', note: 'Có những ngày mình đi xa hơn thường lệ, dù chỉ một chút.' },
  { id: 'hai-van', title: 'Đèo Hải Vân', area: 'Hải Vân', note: 'Ở đoạn nối giữa hai thành phố, mình dừng lại thêm một chút.' },
  { id: 'trips', title: 'Vịnh Lăng Cô', area: 'Huế', note: 'Một góc nhỏ dành cho những nơi hai đứa từng ghé qua.' },
  { id: 'dai-noi', title: 'Đại Nội', area: 'Huế', note: 'Một tấm ảnh có thể giữ cả cái màu của một buổi chiều.' },
  { id: 'truong-tien', title: 'Cầu Trường Tiền', area: 'Huế', note: 'Bên kia cầu, thành phố bắt đầu lên đèn.' },
  { id: 'little', title: 'Sông Hương', area: 'Huế', note: 'Những chuyện nhỏ xíu mà sau này nhìn lại vẫn thấy vui.' },
  { id: 'thien-mu', title: 'Chùa Thiên Mụ', area: 'Huế', note: 'Có những ngày chỉ cần chậm rãi bên nhau là đủ.' },
  { id: 'birthday', title: 'Đồi Vọng Cảnh', area: 'Huế', note: 'Chặng cuối của năm có một lời nhắn dành riêng cho em.' },
];

// Keep the five original IDs so existing playlists still open at their new stops.
export const stops = places.map((place, index) => ({ ...place, month: index + 1 }));

export function nextPhoto(index, length) {
  return length > 0 ? (index + 1) % length : 0;
}

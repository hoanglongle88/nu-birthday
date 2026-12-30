const places = [
  { id: 'start', title: 'Biển Mỹ Khê', area: 'Đà Nẵng', x: 11, y: 78, icon: 'spark', note: 'Mở đầu câu chuyện của tụi mình ở nơi có tiếng sóng.' },
  { id: 'son-tra', title: 'Bán đảo Sơn Trà', area: 'Đà Nẵng', x: 12, y: 21, icon: 'mountain', note: 'Một góc có biển xanh, đường lên núi và những ngày có nắng.' },
  { id: 'cau-rong', title: 'Cầu Rồng', area: 'Đà Nẵng', x: 22, y: 38, icon: 'spark', note: 'Có những góc thành phố đẹp nhất khi đèn vừa lên.' },
  { id: 'dates', title: 'Sông Hàn', area: 'Đà Nẵng', x: 16, y: 50, icon: 'coffee', note: 'Những buổi hẹn, những lần đi dạo, hay chỉ đơn giản là ngồi cạnh nhau.' },
  { id: 'ngu-hanh-son', title: 'Ngũ Hành Sơn', area: 'Đà Nẵng', x: 29, y: 66, icon: 'mountain', note: 'Có những ngày mình đi xa hơn thường lệ, dù chỉ một chút.' },
  { id: 'hai-van', title: 'Đèo Hải Vân', area: 'Hải Vân', x: 50, y: 25, icon: 'mountain', note: 'Ở đoạn nối giữa hai thành phố, mình dừng lại thêm một chút.' },
  { id: 'trips', title: 'Vịnh Lăng Cô', area: 'Huế', x: 52, y: 70, icon: 'heart', note: 'Một góc nhỏ dành cho những nơi hai đứa từng ghé qua.' },
  { id: 'dai-noi', title: 'Đại Nội', area: 'Huế', x: 79, y: 19, icon: 'map', note: 'Một tấm ảnh có thể giữ cả cái màu của một buổi chiều.' },
  { id: 'truong-tien', title: 'Cầu Trường Tiền', area: 'Huế', x: 83, y: 41, icon: 'spark', note: 'Bên kia cầu, thành phố bắt đầu lên đèn.' },
  { id: 'little', title: 'Sông Hương', area: 'Huế', x: 69, y: 49, icon: 'heart', note: 'Những chuyện nhỏ xíu mà sau này nhìn lại vẫn thấy vui.' },
  { id: 'thien-mu', title: 'Chùa Thiên Mụ', area: 'Huế', x: 89, y: 56, icon: 'map', note: 'Có những ngày chỉ cần chậm rãi bên nhau là đủ.' },
  { id: 'birthday', title: 'Đồi Vọng Cảnh', area: 'Huế', x: 83, y: 77, icon: 'cake', note: 'Chặng cuối của năm có một lời nhắn dành riêng cho em.' },
];

// Keep the five original IDs so existing playlists still open at their new stops.
export const stops = places.map((place, index) => ({ ...place, month: index + 1 }));

// A quadratic arc keeps the cat on the same route the map draws.
export function routeControl(from, to, compact = false) {
  if (compact) return { x: from.x, y: (from.y + to.y) / 2 - 1 };
  return { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 + 9 };
}

export function routePoint(from, to, progress, compact = false) {
  const control = routeControl(from, to, compact);
  const remaining = 1 - progress;
  return {
    x: remaining ** 2 * from.x + 2 * remaining * progress * control.x + progress ** 2 * to.x,
    y: remaining ** 2 * from.y + 2 * remaining * progress * control.y + progress ** 2 * to.y,
  };
}

export function nextPhoto(index, length) {
  return length > 0 ? (index + 1) % length : 0;
}

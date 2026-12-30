import { stops } from './journey.js';

export const challenges = {
  start: {
    game: 'beach', title: 'Chạy dọc Mỹ Khê',
    hint: 'Đổi làn, né chướng ngại và nhặt vỏ sò để mở ảnh.',
  },
  'son-tra': {
    game: 'odd', title: 'Ai vừa đi qua Sơn Trà?',
    hint: 'Nhìn kỹ ba khung ảnh. Chạm vào tấm có dấu chân mèo.',
  },
  'cau-rong': {
    game: 'timing', title: 'Thắp sáng Cầu Rồng',
    hint: 'Chạm khi mảnh ảnh chạy ngang ô sáng. Đặt đủ ba mảnh để thắp đèn.',
    collected: 'Đã thắp đèn Cầu Rồng',
  },
  dates: {
    game: 'choice', title: 'Mình quay lại buổi hẹn nào?',
    hint: 'Chạm vào khung ảnh em muốn nhìn lại trước.',
  },
  'ngu-hanh-son': {
    game: 'lens', title: 'Một tia nắng trong hang',
    hint: 'Trượt gương đưa tia sáng qua vách đá để hé lộ ảnh.',
    label: 'Xoay gương', action: 'Giữ ánh sáng', target: 68,
  },
  'hai-van': {
    game: 'lens', title: 'Qua đèo, mình chụp một tấm',
    hint: 'Trượt ống kính cho hai dấu ngắm gặp nhau, rồi chụp ảnh.',
    label: 'Căn ống kính', action: 'Chụp ảnh', target: 43, collected: 'Mèo đã cất vé qua đèo',
  },
  trips: {
    game: 'trail', title: 'Thuyền giấy qua vịnh',
    hint: 'Dẫn thuyền qua ba phao theo số thứ tự. Mỗi phao nâng một phần ảnh lên khỏi mặt nước.',
    trail: 'buoy', track: [[16, 70], [48, 39], [81, 60]],
  },
  'dai-noi': {
    game: 'match', title: 'Những cánh cửa Đại Nội',
    hint: 'Mở hai cánh cửa một lượt. Tìm các nửa ảnh thuộc cùng một cặp.',
  },
  'truong-tien': {
    game: 'trail', title: 'Đèn lên trên Trường Tiền',
    hint: 'Chạm các nút theo số thứ tự để từng nhịp cầu sáng lên cùng ảnh.',
    trail: 'bridge', track: [[49, 38], [17, 58], [82, 56]],
  },
  little: {
    game: 'trail', title: 'Hoa đăng trên sông Hương',
    hint: 'Thả ba hoa đăng theo số thứ tự để chúng soi sáng tấm ảnh trên sông.',
    trail: 'river', track: [[21, 24], [75, 48], [39, 75]],
  },
  'thien-mu': {
    game: 'trail', title: 'Ba đốm sáng bên chùa',
    hint: 'Chạm ba đốm sáng theo số thứ tự để nối các mảnh ảnh lại với nhau.',
    trail: 'stars', track: [[48, 20], [78, 67], [21, 69]],
  },
  birthday: {
    game: 'hang', title: 'Tấm ảnh cuối cùng',
    hint: 'Kéo tấm ảnh lên dây đèn cùng mèo.',
  },
};

export function initialGame(saved) {
  const unlocked = Number.isInteger(saved) ? Math.min(Math.max(saved, 0), stops.length) : 0;
  return { phase: 'intro', selected: Math.max(0, unlocked - 1), unlocked };
}

function openMemory(state) {
  return { ...state, phase: 'memory', unlocked: Math.max(state.unlocked, state.selected + 1) };
}

export function gameReducer(state, action) {
  switch (action.type) {
    case 'start':
      if (state.phase !== 'intro') return state;
      return { ...state, phase: state.unlocked === 0 ? 'challenge' : 'map' };
    case 'visit': {
      const index = action.index;
      if (
        (state.phase !== 'map' && state.phase !== 'memory')
        || !Number.isInteger(index) || index < 0 || index > state.unlocked || index >= stops.length
      ) return state;
      const target = { ...state, selected: index };
      if (index < state.unlocked) return openMemory(target);
      return { ...target, phase: index === state.selected ? 'challenge' : 'travel' };
    }
    case 'walk':
      return state.phase === 'map' && action.index === state.unlocked && action.index < stops.length
        ? { ...state, selected: action.index, phase: 'challenge' }
        : state;
    case 'arrive':
      if (state.phase !== 'travel' || state.selected !== action.index) return state;
      return { ...state, phase: 'challenge' };
    case 'collect': {
      if (state.phase !== 'challenge') return state;
      const stop = stops[state.selected];
      const opened = openMemory(state);
      return stop.id !== 'birthday' ? { ...opened, phase: 'map' } : opened;
    }
    case 'replay':
      return state.phase === 'memory' && challenges[stops[state.selected].id]?.game
        ? { ...state, phase: 'challenge' }
        : state;
    case 'close':
      return state.phase === 'memory' || state.phase === 'challenge' ? { ...state, phase: 'map' } : state;
    default:
      return state;
  }
}

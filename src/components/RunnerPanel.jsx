import React, { useEffect, useRef, useState } from 'react';
import { Confetti } from './Confetti';
import { Icon } from './icons';
import { sfx } from '../audio/sfx';
import { hugGift } from '../game/gift';

export function RunnerPanel({
  phase, preview, unavailable, loaded, stage, checkpoint, finalPhotos, total, collected, trialsWon,
  onResume, onExit, onArchive,
}) {
  const [hugged, setHugged] = useState(false);
  const [burst, setBurst] = useState(0);
  const giftRef = useRef(null);
  const ready = phase === 'ready';
  const paused = phase === 'paused';
  const finished = phase === 'finished';
  const finalCard = finished && !preview;

  useEffect(() => {
    if (!hugged) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    giftRef.current?.scrollIntoView({ block: 'nearest', behavior: reduced ? 'auto' : 'smooth' });
  }, [hugged]);

  function hug() {
    setHugged(true);
    setBurst((count) => count + 1);
    sfx.party();
  }

  return (
    <section className={`runner-panel ${finalCard ? 'runner-final-panel' : ''}`}
      aria-label={ready ? 'Hướng dẫn chạy' : 'Kết quả chạy'}>
      {finalCard && finalPhotos[0] && <img className="runner-birthday-photo" src={finalPhotos[0].url} alt="Kỷ niệm tháng mười hai" />}
      <h2>{unavailable ? 'Chưa mở được cảnh 3D' : ready ? (preview ? 'Chạy dọc Mỹ Khê' : 'Mèo đi qua 12 tháng') : paused ? 'Nghỉ một chút' :
        finished ? (preview ? 'Tới cuối Mỹ Khê!' : 'Happy Birthday!') : 'Mèo vấp mất rồi'}</h2>
      {finalCard && !unavailable ? (
        <>
          <p>Lại thêm một năm mình đi qua cùng nhau, và hôm nay em bước sang tuổi mới. Anh chúc em công việc thuận lợi, luôn khỏe mạnh và có thật nhiều niềm vui bên gia đình. Còn chuyện được thương và cưng chiều nhiều hơn mỗi ngày, cứ để anh lo.</p>
          <p>Quà thì có rồi, nhưng muốn mở phải ôm anh một cái. Anh định đòi hai cái cơ, mà hôm nay sinh nhật nên giảm cho em một cái!</p>
          <p><strong>Chúc mừng sinh nhật em yêu của anh!</strong></p>
          {total > 0 && <p>Đã mở {collected}/{total} kỷ niệm.</p>}
          <div className="runner-hug-area">
            <button className="runner-hug" type="button" onClick={hug}>
              <Icon name="heart" size={18} /> {hugged ? 'Ôm thêm cái nữa' : 'Ôm anh cái'}
            </button>
          </div>
          {hugged && (
            <div ref={giftRef} className="runner-gift" role="status" aria-live="polite">
              <span className="runner-gift-sparkles" aria-hidden="true">✦ ✧ ✦</span>
              <h3><Icon name="gift" size={19} /> {hugGift.title}</h3>
              <p>{hugGift.message}</p>
              <p className="runner-gift-coupon">{hugGift.coupon}</p>
            </div>
          )}
          <Confetti burst={burst} />
        </>
      ) : (
        <p>{unavailable ? 'Anh thử tải lại trang để mở màn chạy.' : ready
          ? (checkpoint > 0 ? `Tiếp tục từ mốc đã lưu ở ${stage.title}.` : 'Vuốt ngang để né xe và Shiba. Vuốt lên để nhảy, vuốt xuống để trượt. Vạch sáng báo làn an toàn.')
          : paused ? 'Lượt chạy đang tạm dừng ở đây.'
          : finished
            ? (total ? `Đã mở ${collected} trên ${total} kỷ niệm ở Mỹ Khê.` : `Đã vượt ${trialsWon}/${stage.trials.length} thử thách ở Mỹ Khê.`)
            : 'Chạy lại từ đầu chặng này. Những món đã nhặt vẫn được giữ.'}</p>
      )}
      <button className="runner-primary" type="button" disabled={!loaded}
        onClick={finished && preview ? onExit : onResume}>
        {!loaded ? (unavailable ? 'Không tải được cảnh' : 'Đang tải đường chạy…') : paused ? 'Chạy tiếp' : ready
          ? (checkpoint > 0 ? 'Tiếp tục hành trình' : 'Bắt đầu chạy') : finished ? (preview ? 'Về hành trình' : 'Chạy lại từ đầu') : 'Thử lại chặng này'}
        <Icon name={finished && preview ? 'map' : 'arrow'} size={21} />
      </button>
      {preview
        ? !finished && <button className="runner-text-action" type="button" onClick={onExit}>Về hành trình</button>
        : <button className="runner-text-action" type="button" onClick={onArchive}>Xem các chặng</button>}
    </section>
  );
}

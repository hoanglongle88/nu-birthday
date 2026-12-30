import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';
import { nextPhoto } from './journey';

export function MemorySheet({ stop, playlist, reward, finale, next, onNext, onClose, onReplay }) {
  const dialog = useRef(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const photo = playlist[index];

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  useEffect(() => {
    if (!playing || playlist.length < 2) return;
    const timer = window.setInterval(() => setIndex((current) => nextPhoto(current, playlist.length)), 2800);
    return () => clearInterval(timer);
  }, [playing, playlist.length]);

  return (
    <dialog
      ref={dialog}
      className={`memory-sheet ${finale ? 'birthday-sheet' : ''}`}
      aria-labelledby="memory-title"
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    >
      <article className="memory-content">
        <div className="memory-top">
          <span><Icon name={finale ? 'gift' : stop.icon} size={18} /> Tháng {stop.month} · {stop.area}</span>
          <button className="game-icon-button" type="button" onClick={onClose} aria-label="Đóng kỷ niệm"><Icon name="close" /></button>
        </div>
        <div className="memory-copy">
          {finale && <span className="birthday-sparkles" aria-hidden="true">✦ ✧ ✦</span>}
          <h2 id="memory-title">{finale ? 'Happy Birthday!' : stop.title}</h2>
          <p>{finale ? 'Chúc mừng sinh nhật em. Cảm ơn em vì đã ở đây và làm cho năm 2026 của anh có thêm thật nhiều điều để nhớ.' : stop.note}</p>
          {reward && <span className="memory-reward"><Icon name="check" size={15} /> {reward}</span>}
        </div>
        {photo && (
          <div className="keepsake" aria-label="Playlist ảnh">
            <div className="keepsake-image"><img src={photo.url} alt={`Ảnh ${index + 1} · Tháng ${stop.month}`} /></div>
            {playlist.length > 1 && (
              <div className="keepsake-controls">
                <button className="game-icon-button previous-photo" type="button" aria-label="Ảnh trước" onClick={() => setIndex((current) => (current + playlist.length - 1) % playlist.length)}><Icon name="chevron" size={17} /></button>
                <span>{index + 1} / {playlist.length} ảnh</span>
                <button className="game-icon-button" type="button" aria-label={playing ? 'Tạm dừng playlist' : 'Phát playlist'} onClick={() => setPlaying(!playing)}><Icon name={playing ? 'pause' : 'play'} size={17} /></button>
                <button className="game-icon-button" type="button" aria-label="Ảnh tiếp theo" onClick={() => setIndex((current) => nextPhoto(current, playlist.length))}><Icon name="chevron" size={17} /></button>
              </div>
            )}
          </div>
        )}
        {onReplay && <button className="replay-game" type="button" onClick={onReplay}>Chơi lại màn này</button>}
        <button className="game-button memory-next" type="button" onClick={next ? onNext : onClose}>
          {next ? 'Đi chặng tiếp theo' : 'Về bản đồ'} <Icon name={next ? 'arrow' : 'map'} size={18} />
        </button>
      </article>
    </dialog>
  );
}

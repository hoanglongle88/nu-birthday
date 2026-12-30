import React, { useState } from 'react';
import { Icon } from './icons';
import { nextPhoto } from '../game/journey';

export function RunnerArchive({ run, photosByMonth, levels, total, onClose, onStart, onReset }) {
  const [album, setAlbum] = useState(null);
  const [photo, setPhoto] = useState(0);
  const [confirmReset, setConfirmReset] = useState(false);
  const photos = album ? photosByMonth.get(album.month) ?? [] : [];
  const trail = run.preview ? levels.slice(0, 1) : levels;
  const heading = album ? album.title : 'Các chặng đã mở';
  const canReset = Boolean(onReset) && !run.preview;

  return (
    <section className="runner-archive" aria-label={heading}>
      <div className="runner-archive-heading">
        <div>{total > 0 && <p>{run.collected.length}/{total} kỷ niệm</p>}<h2>{heading}</h2></div>
        <button className="runner-circle" type="button" onClick={() => album ? setAlbum(null) : onClose()} aria-label={album ? 'Về các chặng' : 'Đóng danh sách'}>
          <Icon name="close" size={20} />
        </button>
      </div>
      {album && photos[photo] ? (
        <div className="runner-archive-photo">
          <img src={photos[photo].url} alt={`Ảnh ${photo + 1} · Tháng ${album.month}`} />
          {photos.length > 1 && <div className="runner-album-controls">
            <button type="button" aria-label="Ảnh trước" onClick={() => setPhoto((index) => (index + photos.length - 1) % photos.length)}>←</button>
            <span>{photo + 1}/{photos.length}</span>
            <button type="button" aria-label="Ảnh sau" onClick={() => setPhoto((index) => nextPhoto(index, photos.length))}>→</button>
          </div>}
        </div>
      ) : (
        <ol className="runner-stage-list">
          {trail.map((chapter, index) => {
            const unlocked = index <= run.checkpoint;
            const count = chapter.loot.filter(({ id }) => run.collected.includes(id)).length;
            const hasPhotos = index < run.checkpoint && (photosByMonth.get(chapter.month)?.length ?? 0) > 0;
            return (
              <li key={chapter.id}>
                <button className="runner-stage-button" type="button" disabled={!unlocked} onClick={() => onStart(index)}>
                  <span className="runner-stage-number">{String(chapter.month).padStart(2, '0')}</span>
                  <span><strong>{chapter.title}</strong>{chapter.loot.length > 0 && <small>{count}/{chapter.loot.length} kỷ niệm</small>}</span>
                  <Icon name={unlocked ? 'play' : 'lock'} size={17} />
                </button>
                {hasPhotos && <button className="runner-album-button" type="button" aria-label={`Album tháng ${chapter.month}`}
                  onClick={() => { setPhoto(0); setAlbum(chapter); }}><Icon name="image" size={18} /></button>}
              </li>
            );
          })}
        </ol>
      )}
      {canReset && !album && (
        <footer className="runner-archive-footer">
          {confirmReset ? (
            <div className="runner-archive-confirm" role="group" aria-label="Xác nhận chơi lại từ đầu">
              <p>Xoá hết kỷ niệm và tiến độ đã lưu?</p>
              <div className="runner-archive-confirm-actions">
                <button className="runner-reset-yes" type="button"
                  onClick={() => { setConfirmReset(false); onReset(); }}>Chơi lại từ đầu</button>
                <button className="runner-reset-no" type="button" onClick={() => setConfirmReset(false)}>Huỷ</button>
              </div>
            </div>
          ) : (
            <button className="runner-reset" type="button" onClick={() => setConfirmReset(true)}>Chơi lại từ đầu</button>
          )}
        </footer>
      )}
    </section>
  );
}

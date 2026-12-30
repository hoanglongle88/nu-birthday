import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './icons';
import { itemNames } from '../game/items';

export function StageReview({ stage, collected, actionLabel, onContinue, musicControl }) {
  const dialog = useRef(null);
  const title = useRef(null);
  const [selected, setSelected] = useState(0);
  const ids = new Set(collected);
  const loot = stage.loot.filter(({ id }) => ids.has(id));
  const item = loot[selected];

  useEffect(() => {
    dialog.current.showModal();
    title.current.focus({ preventScroll: true });
  }, []);

  return (
    <dialog ref={dialog} className="runner-review" aria-labelledby="runner-review-title"
      onCancel={(event) => event.preventDefault()}>
      <div className="runner-review-body">
        <header className="runner-review-heading">
          <div className="runner-review-heading-top">
            <span>Qua chặng tháng {stage.month}</span>
            {musicControl}
          </div>
          <h2 ref={title} id="runner-review-title" tabIndex={-1}>{stage.title}</h2>
          {stage.note && <p className="runner-review-note">{stage.note}</p>}
          {stage.loot.length > 0 && <p>Đã nhặt {loot.length}/{stage.loot.length} vật phẩm</p>}
        </header>
        {item ? (
          <>
            <figure className="runner-review-card">
              <img src={item.photo.url} alt={`Ảnh kỷ niệm ${selected + 1} ở ${stage.title}`} />
              <figcaption aria-live="polite">
                <Icon name={item.kind} size={18} /> {itemNames[item.kind]}
                <span>{selected + 1}/{loot.length}</span>
              </figcaption>
            </figure>
            {loot.length > 1 && <div className="runner-review-strip" role="group" aria-label="Chọn vật phẩm">
              {loot.map(({ id, photo, kind }, index) => (
                <button type="button" key={id} aria-pressed={selected === index}
                  aria-label={`${itemNames[kind]} ${index + 1}`} onClick={() => setSelected(index)}>
                  <img src={photo.url} alt="" loading="lazy" />
                </button>
              ))}
            </div>}
          </>
        ) : (
          <div className="runner-review-empty">
            <Icon name={stage.loot.length ? 'shell' : 'paw'} size={30} />
            <p>{stage.loot.length ? 'Chưa nhặt được vật phẩm nào. Em có thể quay lại chặng này từ bản đồ.' : 'Chặng này chưa có vật phẩm kỷ niệm.'}</p>
          </div>
        )}
      </div>
      <footer className="runner-review-footer">
        <button className="runner-primary" type="button" onClick={onContinue}>
          {actionLabel}<Icon name="arrow" size={19} />
        </button>
      </footer>
    </dialog>
  );
}

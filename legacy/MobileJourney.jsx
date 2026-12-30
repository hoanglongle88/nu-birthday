import React from 'react';
import { Icon } from './icons';

export function MobileJourney({ phase, stop, next, unlocked, total, actionRef, onStart, onNext, onFinale }) {
  if (phase === 'challenge' || phase === 'memory') return null;

  const intro = phase === 'intro';
  const travel = phase === 'travel';
  const complete = unlocked === total;
  const target = intro && unlocked === 0 ? stop : next ?? stop;

  return (
    <aside className={`mobile-journey ${intro ? 'mobile-welcome' : ''}`} aria-label={intro ? 'Bắt đầu hành trình' : 'Điều khiển hành trình'}>
      {(intro || travel || complete) && (
        <div className="mobile-journey-copy" role={travel ? 'status' : undefined}>
          <span className="mobile-location">{travel ? `Tháng ${stop.month}` : intro ? 'Đà Nẵng → Huế' : '12 / 12 kỷ niệm'}</span>
          <h2>{travel ? 'Mèo đang trên đường' : intro && unlocked === 0 ? 'Đi cùng mèo.' : complete ? 'Một năm có em.' : 'Mình đi tiếp nhé.'}</h2>
        </div>
      )}
      {!travel && (
        <button
          ref={actionRef} className="mobile-go" type="button"
          onClick={intro ? onStart : complete ? onFinale : onNext}
        >
          <span className="mobile-go-icon"><Icon name={complete ? 'heart' : target.icon} size={21} /></span>
          <span className="mobile-go-copy">
            <small>{complete ? 'Chặng cuối' : `Tháng ${target.month}`}</small>
            <strong>{complete ? 'Về Đồi Vọng Cảnh' : intro && unlocked > 0 ? `Tiếp tục đến ${target.title}` : target.title}</strong>
          </span>
          <Icon name={complete ? 'map' : 'arrow'} size={22} />
        </button>
      )}
    </aside>
  );
}

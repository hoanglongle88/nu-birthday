import React, { useRef } from 'react';
import { Icon } from './icons';

const controls = [
  { action: 'left', label: 'Làn trái' },
  { action: 'jump', label: 'Nhảy' },
  { action: 'slide', label: 'Trượt' },
  { action: 'right', label: 'Làn phải' },
];

export function RunnerControls({ onAction }) {
  const gesture = useRef(null);

  function swipe(event) {
    const start = gesture.current;
    if (!start || start.id !== event.pointerId || start.sent) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 25) return;
    start.sent = true;
    onAction(Math.abs(dx) > Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'jump' : 'slide'));
  }

  return (
    <>
      <div className="runner-gestures" aria-hidden="true"
        onPointerDown={(event) => {
          if (gesture.current || event.button !== 0) return;
          gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, sent: false };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={swipe}
        onPointerUp={(event) => {
          if (gesture.current?.id !== event.pointerId) return;
          swipe(event);
          if (!gesture.current.sent) onAction('jump');
          gesture.current = null;
        }}
        onLostPointerCapture={() => { gesture.current = null; }}
      />
      <div className="runner-controls" aria-label="Điều khiển mèo">
        {controls.map(({ action, label }) => (
          <button type="button" className={`runner-control control-${action}`}
            key={action} aria-label={label} onClick={() => onAction(action)}>
            <Icon name="chevron" size={21} /><span>{label}</span>
          </button>
        ))}
      </div>
    </>
  );
}

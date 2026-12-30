import React from 'react';

export function MusicButton({ className, muted, needsPlay = false, onClick }) {
  return (
    <button className={`runner-music ${className}`} type="button"
      aria-label={needsPlay ? undefined : 'Nhạc nền'} aria-pressed={needsPlay ? undefined : !muted} onClick={onClick}>
      {needsPlay ? 'Phát nhạc' : muted ? 'Nhạc tắt' : 'Nhạc bật'}
    </button>
  );
}
